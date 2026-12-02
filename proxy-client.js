(async()=>{
  const message=document.querySelector('#message');
  const parentOrigin=new URL(location.href).searchParams.get('parent')||location.origin;
  try{
    const target=new URL(new URL(location.href).searchParams.get('url'));
    if(!['https:','http:'].includes(target.protocol)||target.username||target.password)throw Error('Enter a website address.');
    const {ScramjetController}=$scramjetLoadController();
    const proxy=new ScramjetController({prefix:'/service/',files:{wasm:'/scram/scramjet.wasm.wasm',all:'/scram/scramjet.all.js',sync:'/scram/scramjet.sync.js'}});
    await proxy.init();
    await navigator.serviceWorker.register('/proxy-sw.js',{scope:'/'});
    await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
    const mux=new BareMux.BareMuxConnection('/baremux/worker.js');
    await mux.setTransport('/libcurl/index.mjs',[{websocket:(location.protocol==='https:'?'wss://':'ws://')+location.host+'/wisp/'}]);
    const page=proxy.createFrame();
    document.body.append(page.frame);
    page.frame.setAttribute('allow','autoplay; fullscreen; encrypted-media; gamepad');
    page.go(target.href);
    message.remove();
    parent.postMessage({type:'orbit-browser-ready',url:target.href},parentOrigin);
  }catch(error){message.textContent='Browser connection failed: '+error.message;parent.postMessage({type:'orbit-browser-error',message:error.message},parentOrigin);}
})();
