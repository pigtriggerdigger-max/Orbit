import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, sep, extname} from 'node:path';
import {scramjetPath} from '@mercuryworkshop/scramjet/path';
import {libcurlPath} from '@mercuryworkshop/libcurl-transport';
import {baremuxPath} from '@mercuryworkshop/bare-mux/node';
import {server as wisp, logging} from '@mercuryworkshop/wisp-js/server';

logging.set_level(logging.NONE);
Object.assign(wisp.options, {allow_private_ips:false,allow_loopback_ips:false,allow_udp_streams:false,port_whitelist:[80,443],stream_limit_total:96});
const root=resolve('.');
const publicOrigin=process.env.ORBIT_PUBLIC_ORIGIN || '';
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.ogg':'audio/ogg','.mp3':'audio/mpeg','.woff':'font/woff','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  if(!['127.0.0.1:4182','localhost:4182'].includes(req.headers.host)){res.writeHead(403).end();return;}
  res.setHeader('Cross-Origin-Opener-Policy','same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy','require-corp');
  res.setHeader('Cross-Origin-Resource-Policy','cross-origin');
  res.setHeader('Cache-Control','no-store');
  try{
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1:4182').pathname);
    let folder,relative;
    for(const [prefix,base] of [['/scram/',scramjetPath],['/libcurl/',libcurlPath],['/baremux/',baremuxPath]]){
      if(path.startsWith(prefix)){folder=resolve(base);relative=path.slice(prefix.length);break;}
    }
    if(!folder && path.startsWith('/games/aetherbound/')){
      folder=resolve(root,'games/aetherbound');relative=path.slice('/games/aetherbound/'.length);
      if(!['.html','.js','.css','.jpg','.png','.webp','.json','.ogg','.mp3','.woff','.woff2'].includes(extname(relative))){res.writeHead(404).end('Not found');return;}
    }
    if(!folder){
      if(!['/','/index.html','/orbit.svg','/styles.css','/app.js','/browser.js','/game-bundles.js','/browser-view.html','/proxy-client.js','/proxy-sw.js'].includes(path)){res.writeHead(404).end('Not found');return;}
      folder=root;relative=path==='/'?'index.html':path.slice(1);
    }
    const file=resolve(folder,relative);
    if(!file.startsWith(folder+sep)){res.writeHead(403).end();return;}
    const data=await readFile(file);
    if(path==='/proxy-sw.js')res.setHeader('Service-Worker-Allowed','/');
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end('Not found');}
});
server.on('upgrade',(req,socket,head)=>{
  const origins=['http://127.0.0.1:4182','http://localhost:4182',publicOrigin].filter(Boolean);
  if(req.url!='/wisp/'||!origins.includes(req.headers.origin)){socket.destroy();return;}
  wisp.routeRequest(req,socket,head);
});
server.listen(4182,'127.0.0.1',()=>console.log('Orbit browser service: http://127.0.0.1:4182'));
