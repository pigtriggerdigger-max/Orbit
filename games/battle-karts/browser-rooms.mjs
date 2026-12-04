import {attachRelayHost,relayCode,relayGuestSocket} from './relay-transport.mjs?v=cdn1';
import {RELAY_URL} from './relay-config.mjs';
// A host's browser runs the same simulation as Practice. Only game packets cross WebRTC.
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const MAX_CODE=30000;
function pack(kind,code,sdp){return 'BK1.'+btoa(unescape(encodeURIComponent(JSON.stringify({kind,code,sdp}))));}
function unpack(raw,kind){
 let data;
 try{
  const value=raw.trim();
  if(value.length>MAX_CODE||!value.startsWith('BK1.'))throw Error();
  data=JSON.parse(decodeURIComponent(escape(atob(value.slice(4)))));
  if(data.kind!==kind||!(/^[A-F0-9]{6}$/).test(data.code)||typeof data.sdp!=='string'||!data.sdp.startsWith('v=0')||data.sdp.length>18000)throw Error();
 }catch{throw Error('Paste the whole Battle Karts '+kind+' code.');}
 return data;
}
async function gather(pc){
 if(pc.iceGatheringState==='complete')return;
 await new Promise(resolve=>{
  const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);resolve();};
  const check=()=>{if(pc.iceGatheringState==='complete')done();};
  const timer=setTimeout(done,6500);
  pc.addEventListener('icegatheringstatechange',check);check();
 });
}
function localTransport(){
 const worker=new Worker(new URL('./practice-worker.mjs',import.meta.url),{type:'module'});
 const socket=new EventTarget(), guests=new Map();
 socket.readyState=0;
 socket.send=data=>worker.postMessage({peer:'local',data});
 socket.relayInput=(peer,data)=>worker.postMessage(data===null?{peer,close:true}:{peer,data});
 socket.attach=(id,pc,channel)=>{
  const link={pc,channel};guests.set(id,link);
  const drop=()=>{if(guests.get(id)!==link)return;guests.delete(id);worker.postMessage({peer:id,close:true});pc.close();};
  channel.addEventListener('message',e=>{
   if(typeof e.data!=='string'||e.data.length>768||channel.readyState!=='open')return;
   const now=performance.now();
   if(now-(link.since||0)>1000){link.since=now;link.count=0;}
   if((link.count=(link.count||0)+1)>100){drop();return;}
   worker.postMessage({peer:id,data:e.data});
  });
  channel.addEventListener('close',drop);
  pc.addEventListener('connectionstatechange',()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')drop();});
 };
 socket.guestCount=()=>guests.size;
 socket.close=()=>{
  if(socket.readyState===3)return;
  socket.readyState=3;
  for(const {pc} of guests.values())pc.close();guests.clear();
  worker.terminate();socket.dispatchEvent(new Event('close'));
 };
 worker.addEventListener('error',socket.close);
 worker.addEventListener('message',({data})=>{
  if(data.ready){socket.readyState=1;socket.dispatchEvent(new Event('open'));return;}
  if(data.peer==='local'){
   const inner=JSON.parse(data.data);if(inner.type==='joined')socket.roomCode=inner.code;
   socket.dispatchEvent(new MessageEvent('message',{data:data.data}));
  }
  else {
   socket.relayOutput?.(data.peer,data.data);
   const channel=guests.get(data.peer)?.channel;
   if(channel?.readyState==='open'&&channel.bufferedAmount<100000)channel.send(data.data);
  }
 });
 return socket;
}
export function browserRoomSocket(type,exchange){
 if(type==='join')return exchange.takeGuest();
 const socket=localTransport();
 if(type==='create')exchange.setHost(socket);
 return socket;
}
export function installRoomExchange(){
 const dialog=document.createElement('dialog');
 dialog.id='exchange';dialog.className='arcade-dialog';
 dialog.innerHTML='<div class="exchange-card"><button type="button" id="exchangeClose" aria-label="Close invite panel">×</button><h2 id="exchangeTitle"></h2><p id="exchangeIntro"></p><button type="button" id="exchangeGenerate">Make a new invite</button><button type="button" id="exchangeRelay" hidden>Use relay if direct connection fails</button><label id="exchangeResultLabel">Code to send<textarea id="exchangeResult" readonly rows="3" spellcheck="false"></textarea></label><button type="button" id="exchangeCopy">Copy code</button><label id="exchangePasteLabel"><span id="exchangePasteText"></span><textarea id="exchangePaste" rows="3" spellcheck="false"></textarea></label><button type="button" class="primary" id="exchangeConfirm"></button><p id="exchangeStatus" role="status" aria-live="polite"></p><small>Peer-to-peer rooms share connection details with the invited player. Some networks don’t allow direct connections.</small></div>';
 dialog.setAttribute('aria-labelledby','exchangeTitle');
 document.body.append(dialog);
 const $=id=>dialog.querySelector('#exchange'+id);
 let mode='',hostSocket=null,hostCode='',hostPending=null,onJoin=null,guest=null,serial=0,code='';
 const status=text=>{$('Status').textContent=text;};
 const show=()=>{if(!dialog.open)dialog.showModal();};
 const reveal=value=>{$('Result').value=value;$('ResultLabel').hidden=$('Copy').hidden=!value;};
 const reset=(title,intro,field,confirm)=>{
  $('Title').textContent=title;$('Intro').textContent=intro;$('PasteText').textContent=field;$('Confirm').textContent=confirm;
  $('Paste').value='';$('Confirm').disabled=false;reveal('');status('');
 };
 $('Close').onclick=()=>dialog.close();
 $('Copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('Result').value);status('Code copied. Send it to the other player.');}
  catch{$('Result').focus();$('Result').select();status('Copy the selected code and send it to the other player.');}
 };
 function directInvite(){
  reset('Invite a friend','Make one direct invite per friend. They paste it into Join Room and give you a reply.','Paste your friend’s reply','Accept reply');
  $('PasteLabel').hidden=$('Confirm').hidden=false;
  $('Copy').textContent='Copy code';$('Relay').hidden=!RELAY_URL;
  $('Generate').textContent='Make a new invite';$('Generate').onclick=newOffer;$('Generate').hidden=false;show();void newOffer();
 }
 async function newOffer(){
  if(!hostSocket||hostSocket.readyState!==1)return;
  if(hostSocket.guestCount()>=7){status('Your room is full.');return;}
  if(hostPending){hostPending.pc.close();hostPending=null;}
  let pending;
  $('Generate').disabled=true;$('Confirm').disabled=true;reveal('');status('Making an invite…');
  try{
   const pc=new RTCPeerConnection(ICE);
   const channel=pc.createDataChannel('battle-karts',{ordered:true});
   pending={pc,channel,id:'guest-'+(++serial)};hostPending=pending;
   await pc.setLocalDescription(await pc.createOffer());await gather(pc);
   if(hostPending!==pending)return;
   reveal(pack('invite',hostCode,pc.localDescription.sdp));
   $('Confirm').disabled=false;status('Send this invite to one friend.');
  }catch{pending?.pc.close();if(hostPending===pending){hostPending=null;status('Couldn’t make an invite. Try again.');}}
  finally{$('Generate').disabled=false;}
 }
 $('Generate').onclick=newOffer;
 $('Relay').onclick=async()=>{
  const socket=hostSocket;if(!socket||!RELAY_URL)return;
  if(hostPending){const old=hostPending;hostPending=null;old.pc.close();}
  reset('Invite via relay','Use one link for your friends.','Paste your friend’s reply','Accept reply');
  $('PasteLabel').hidden=$('Confirm').hidden=true;$('Relay').hidden=true;
  $('Generate').textContent='Use direct invite instead';$('Generate').hidden=false;$('Generate').onclick=directInvite;
  status('Opening a relay link…');
  const title=$('Title').textContent;
  if(!socket.relayInvite)attachRelayHost(socket);
  await socket.relayInvite;
  if(!dialog.open||hostSocket!==socket||mode!=='host'||$('Title').textContent!==title)return;
  if(!socket.relayLink){status('Relay unavailable. You can still try a direct invite.');return;}
  $('Copy').textContent='Copy link';reveal(socket.relayLink);
  status('Send the link to your friends. They can join without sending back a reply.');
 };
 async function accept(){
  if(!hostPending)throw Error('Make a new invite first.');
  const reply=unpack($('Paste').value,'reply'),pending=hostPending,host=hostSocket;
  if(reply.code!==hostCode)throw Error('That reply belongs to another room.');
  $('Confirm').disabled=true;status('Connecting to your friend…');
  try{await pending.pc.setRemoteDescription({type:'answer',sdp:reply.sdp});}
  catch{throw Error('That reply doesn’t match this invite. Try a fresh invite.');}
  if(hostPending!==pending||host.readyState!==1){pending.pc.close();return;}
  host.attach(pending.id,pending.pc,pending.channel);
  hostPending=null;reveal('');$('Paste').value='';
  const opened=()=>{clearTimeout(timer);if(mode==='host')status('Friend connected. Close this panel to see the lobby, or invite another.');};
  const timer=setTimeout(()=>{if(pending.channel.readyState!=='open'){pending.pc.close();if(mode==='host')status('Couldn’t connect directly. Try a different network or a fresh invite.');}},18000);
  if(pending.channel.readyState==='open')opened();else pending.channel.addEventListener('open',opened,{once:true});
 }
 async function answer(){
  const relay=relayCode($('Paste').value);
  if(relay){if(guest)guest.close();guest=relayGuestSocket(relay);code='';$('Confirm').disabled=true;status('Connecting through the encrypted relay…');guest.addEventListener('close',()=>{if(mode==='join'&&dialog.open){$('Confirm').disabled=false;status('Couldn’t reach the host. Check their tab is open and try again.');}});onJoin();return;}
  const offer=unpack($('Paste').value,'invite');code=offer.code;
  if(guest)guest.close();
  const pc=new RTCPeerConnection(ICE),sock=new EventTarget();
  let link=null;
  sock.readyState=0;
  sock.send=data=>{if(link?.readyState==='open')link.send(data);};
  sock.close=()=>{
   if(sock.readyState===3)return;
   sock.readyState=3;pc.close();sock.dispatchEvent(new Event('close'));
  };
  guest=sock;
  pc.addEventListener('datachannel',({channel})=>{
   if(channel.label!=='battle-karts'||link){channel.close();return;}
   link=channel;
   const opened=()=>{if(sock.readyState!==0)return;sock.readyState=1;sock.dispatchEvent(new Event('open'));};
   channel.addEventListener('open',opened);if(channel.readyState==='open')opened();
   channel.addEventListener('message',({data})=>{if(typeof data==='string'&&data.length<180000)sock.dispatchEvent(new MessageEvent('message',{data}));});
   channel.addEventListener('close',sock.close);
  });
  pc.addEventListener('connectionstatechange',()=>{
   if(pc.connectionState==='failed'){sock.close();if(mode==='join')status('Direct connection failed. Try a different network or a fresh invite.');}
  });
  $('Confirm').disabled=true;status('Making your reply…');
  try{
   await pc.setRemoteDescription({type:'offer',sdp:offer.sdp});
   await pc.setLocalDescription(await pc.createAnswer());await gather(pc);
   if(guest!==sock||sock.readyState===3)return;
   onJoin();
   reveal(pack('reply',code,pc.localDescription.sdp));
   status('Send this reply to the host, then wait for them to accept it.');
  }catch{sock.close();throw Error('Couldn’t use that invite. Ask for a fresh one.');}
 }
 $('Confirm').onclick=async()=>{try{await (mode==='host'?accept():answer());}catch(e){$('Confirm').disabled=false;status(e.message);}};
 dialog.addEventListener('close',()=>{if(mode==='join'&&guest?.readyState===0){guest.close();guest=null;}});
 return {
  setHost(socket){hostSocket=socket;socket.addEventListener('close',()=>{if(hostPending){hostPending.pc.close();hostPending=null;}if(hostSocket===socket)hostSocket=null;});},
  host(number){mode='host';hostCode=number;directInvite();},
  join(callback,initial=''){mode='join';onJoin=callback;reset('Join a friend','Paste the host’s invite or encrypted room link.', 'Paste your invite','Join room');$('PasteLabel').hidden=$('Confirm').hidden=false;$('Generate').hidden=$('Relay').hidden=true;$('Copy').textContent='Copy code';$('Paste').value=initial;show();$('Paste').focus();},
  connected(){if(dialog.open)dialog.close();},
  takeGuest(){return guest;},
  get code(){return code;}
 };
}
