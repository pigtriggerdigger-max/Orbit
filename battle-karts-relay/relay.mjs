import {DurableObject} from "cloudflare:workers";
const ROOM=/^[a-f0-9]{24}$/, KEY=/^[a-f0-9]{48}$/, PEER=/^[a-f0-9]{16}$/;
const HOST_TYPES=new Set(["state","joined","error","profileSaved","profileError"]);
const GUEST_TYPES=new Set(["join","input","profile","leave"]);
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
const parse=s=>{try{const p=JSON.parse(s);return p&&typeof p==="object"&&!Array.isArray(p)?p:null;}catch{return null;}};
const fail=(code,message)=>new Response(message,{status:code,headers:{"cache-control":"no-store"}});
const emit=(socket,packet)=>{try{socket.send(JSON.stringify(packet));}catch{}};
const close=(socket,code=1000,message="Room closed")=>{try{socket.close(code,message);}catch{}};

export default {
 async fetch(request,env){
  const u=new URL(request.url);
  if(u.pathname==="/health")return new Response("Battle Karts relay", {headers:{"cache-control":"no-store"}});
  const origin=request.headers.get("Origin");
  if(!(env.GAME_ORIGINS??"").split(",").map(x=>x.trim()).includes(origin))return fail(403,"Origin not allowed");
  if(request.method!=="GET"||request.headers.get("Upgrade")?.toLowerCase()!=="websocket")return fail(426,"WebSocket required");
  const [,id]=u.pathname.match(/^\/room\/([a-f0-9]{24})$/)??[];
  const role=u.searchParams.get("role");
  if(!ROOM.test(id??"")||!["host","guest"].includes(role))return fail(404,"Room not found");
  if(role==="host"){
   const protocol=request.headers.get("Sec-WebSocket-Protocol")??"", key=protocol.startsWith("bkr1.")?protocol.slice(5):"";
   if(!KEY.test(key)||hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key))).slice(0,24)!==id)return fail(403,"Invalid host key");
  }else if(request.headers.get("Sec-WebSocket-Protocol")!=="bkr1")return fail(400,"Invalid protocol");
  const headers=new Headers(request.headers);
  headers.set("X-BK-Role",role);
  return env.ROOMS.get(env.ROOMS.idFromName(id)).fetch(new Request(request,{headers}));
 }
};

export class RoomRelay extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.windows=new WeakMap();}
 async fetch(req){
  const role=req.headers.get("X-BK-Role"),hosts=this.ctx.getWebSockets("host").filter(x=>x.readyState===1);
  if(role==="host"&&hosts.length)return fail(409,"The host is already connected");
  if(role!=="host"&&role!=="guest")return fail(403,"Invalid role");
  if(role==="guest"&&!hosts.length)return fail(404,"Host is not connected");
  if(role==="guest"&&this.ctx.getWebSockets("guest").filter(x=>x.readyState===1).length>=7)return fail(409,"Room is full");
  const [client,server]=Object.values(new WebSocketPair());
  const id=role==="host"?"host":hex(crypto.getRandomValues(new Uint8Array(8)));
  this.ctx.acceptWebSocket(server,[role,id===role?"owner":id]);
  server.serializeAttachment({role,id,joined:false});
  emit(server,{op:"ready"});
  return new Response(null,{status:101,webSocket:client,headers:{"Sec-WebSocket-Protocol":req.headers.get("Sec-WebSocket-Protocol")}});
 }
 webSocketMessage(ws,data){
  const meta=ws.deserializeAttachment();if(!meta)return;
  const isHost=meta.role==="host",limit=isHost?28000:950;
  if(typeof data!=="string"||data.length>limit){close(ws,1008,"Invalid message");return;}
  const now=Date.now();
  let window=this.windows.get(ws);
  if(!window||now-window.since>=1000){window={since:now,count:0};this.windows.set(ws,window);}
  if(++window.count>(isHost?75:55)){close(ws,1008,"Too many messages");return;}
  const packet=parse(data);if(!packet)return;
  if(!isHost){
   if(packet.op!=="game"||typeof packet.data!=="string"||packet.data.length>768||!GUEST_TYPES.has(parse(packet.data)?.type))return;
   const host=this.ctx.getWebSockets("host").find(x=>x.readyState===1);
   if(host)emit(host,{op:"guest",id:meta.id,data:packet.data});
   else close(ws,1001,"Host left");
   return;
  }
  if(packet.op==="kick"&&PEER.test(packet.id??"")){
   for(const guest of this.ctx.getWebSockets(packet.id))close(guest,1000,"Left room");
   return;
  }
  if(packet.op!=="game"||typeof packet.data!=="string")return;
  const type=parse(packet.data)?.type;if(!HOST_TYPES.has(type))return;
  const targets=packet.all===true&&type==="state"?this.ctx.getWebSockets("guest"):PEER.test(packet.id??"")?this.ctx.getWebSockets(packet.id):[];
  for(const guest of targets){
   const g=guest.deserializeAttachment();
   if(guest.readyState!==1||!g)continue;
   if(type==="joined"&&!g.joined){g.joined=true;guest.serializeAttachment(g);}
   if(type!=="state"||g.joined)emit(guest,{op:"game",data:packet.data});
  }
 }
 webSocketClose(ws){
  const meta=ws.deserializeAttachment();
  if(meta?.role==="host")for(const player of this.ctx.getWebSockets("guest"))close(player,1001,"Host left");
  else if(meta?.role==="guest")for(const host of this.ctx.getWebSockets("host"))if(host.readyState===1)emit(host,{op:"left",id:meta.id});
 }
 webSocketError(ws){close(ws,1011,"Connection interrupted");}
}

