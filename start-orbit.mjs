import {spawn} from 'node:child_process';
const children=[];
const python=spawn('python',['privacy_proxy.py'],{stdio:'inherit',windowsHide:true});
const browser=spawn(process.execPath,['orbit-server.mjs'],{stdio:'inherit',windowsHide:true});
children.push(python,browser);
let closing=false;
function stop(){if(closing)return;closing=true;for(const child of children)child.kill();}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
for(const child of children){child.on('error',error=>{console.error(error.message);stop();process.exitCode=1;});child.on('exit',code=>{if(!closing){stop();process.exitCode=code||0;}});}
console.log('Open Orbit at http://127.0.0.1:4180/');
