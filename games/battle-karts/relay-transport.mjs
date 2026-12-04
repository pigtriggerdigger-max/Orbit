import {RELAY_URL} from './relay-config.mjs';
const idPattern=/^[a-f0-9]{24}$/;
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
const packet=s=>{try{return JSON.parse(s);}catch{return null;}};
export function relayCode(value){
 const raw=value.trim();
 if(idPattern.test(raw))return raw;
 try{const url=new URL(raw),id=new URLSearchParams(url.hash.slice(1)).get('relay');return idPattern.test(id??'')?id:'';}catch{return '';}
}
function relayTarget(id,role){
 if(!RELAY_URL||!idPattern.test(id))return null;
 const u=new URL(RELAY_URL);
 if(u.protocol!=='wss:'&&!(location.hostname==='127.0.0.1'&&u.protocol==='ws:'&&u.hostname==='127.0.0.1'))return null;
 u.pathname='/room/'+id;u.search='?role='+role;u.hash='';
 return u;
}
function inviteUrl(code){
 let href=location.href;
 if(window.parent!==window){try{href=window.parent.location.href;}catch{}}
 const u=new URL(href);u.search='';u.hash='relay='+code;
 return u.href;
}
export function attachRelayHost(local){
 if(!RELAY_URL)return;
 let wire=null,enabled=false,lastState,lastLobbyAt=-Infinity,lastStatus;
 const guests=new Set();
 const send=data=>{
  if(wire?.readyState===1&&wire.bufferedAmount<110000)wire.send(JSON.stringify(data));
 };
 local.relayOutput=(id,data)=>{
  if(!enabled||!guests.has(id))return;
  const out=packet(data);
  if(out?.type==='state'){if(out.stamp===lastState)return;lastState=out.stamp;const going=out.status==='round';if(!going&&out.status===lastStatus&&out.stamp-lastLobbyAt<400)return;lastStatus=out.status;if(!going)lastLobbyAt=out.stamp;send({op:'game',all:true,data});}
  else send({op:'game',id,data});
 };
 local.addEventListener('close',()=>wire?.close());
 local.relayInvite=(async()=>{
  try{
   const key=hex(crypto.getRandomValues(new Uint8Array(24)));
   const id=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))).slice(0,24);
   const target=relayTarget(id,'host');if(!target||local.readyState===3)return '';
   wire=new WebSocket(target,'bkr1.'+key);
   return await new Promise(resolve=>{
    const done=v=>{clearTimeout(timer);resolve(v);};
    const timer=setTimeout(()=>{wire.close();done('');},5500);
    wire.addEventListener('close',()=>{
     enabled=false;local.relayLink='';for(const guest of guests)local.relayInput(guest,null);guests.clear();done('');
    });
    wire.addEventListener('message',({data})=>{
     const item=packet(data);if(!item)return;
     if(item.op==='ready'){enabled=true;local.relayLink=inviteUrl(id);done(local.relayLink);return;}
     if(item.op==='left'){guests.delete(item.id);local.relayInput(item.id,null);return;}
     if(item.op!=='guest'||typeof item.id!=='string'||typeof item.data!=='string')return;
     const guest=packet(item.data);if(!guest)return;
     if(guest.type==='join'){
      if(!local.roomCode||guests.has(item.id))return;
      guests.add(item.id);guest.code=local.roomCode;
     }
     if(!guests.has(item.id))return;
     local.relayInput(item.id,JSON.stringify(guest));
     if(guest.type==='leave'){guests.delete(item.id);local.relayInput(item.id,null);send({op:'kick',id:item.id});}
    });
   });
  }catch{return '';}
 })();
}
export function relayGuestSocket(id){
 const target=relayTarget(id,'guest');if(!target)throw Error('The encrypted relay is not available.');
 const wire=new WebSocket(target,'bkr1'),sock=new EventTarget();sock.readyState=0;
 const timer=setTimeout(()=>sock.close(),9500);
 const dead=()=>{if(sock.readyState===3)return;clearTimeout(timer);sock.readyState=3;sock.dispatchEvent(new Event('close'));};
 sock.close=()=>{wire.close();dead();};
 sock.send=data=>{if(wire.readyState===1&&wire.bufferedAmount<12000)wire.send(JSON.stringify({op:'game',data}));};
 wire.addEventListener('close',dead);
 wire.addEventListener('message',({data})=>{
  const item=packet(data);if(!item)return;
  if(item.op==='ready'&&sock.readyState===0){clearTimeout(timer);sock.readyState=1;sock.dispatchEvent(new Event('open'));}
  if(item.op==='game'&&typeof item.data==='string')sock.dispatchEvent(new MessageEvent('message',{data:item.data}));
 });
 return sock;
}

