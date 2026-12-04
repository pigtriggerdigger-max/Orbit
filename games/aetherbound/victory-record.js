import {recordWin} from './capital-ledger.js';
export function installVictoryRecord(Scene,save){
 const create=Scene.prototype.create,update=Scene.prototype.update;
 Scene.prototype.create=function(...args){create.apply(this,args);this.journalWon=false;this.journalReplay=save.finished.includes(this.index);};
 Scene.prototype.update=function(...args){const result=update.apply(this,args);if(this.playing&&!this.journalWon&&this.combat?.boss?.fight?.state==='dead'){this.journalWon=true;recordWin(this.index,this.journalReplay);}return result;};
}
