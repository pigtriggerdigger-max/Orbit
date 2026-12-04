export const CHARACTERS=['Captain Gull','French Fry','Dockside Crab'];
export const NAME_ERROR='Please pick a username without slurs.';

// Match group-directed slurs, not swearwords. The exact-only set avoids catching
// common innocent substrings. Normalization changes the matching key, not the name.
const strong=/nigg(?:er|a)|fagg(?:ot|it)|trann(?:y|ie)|beaner|wetback|raghead|towelhead|sandnigg/i;
const exact=/^(?:(?:spic|kike|chink|gook|dyke|coon|paki|fag|dago|jap)s?|retard(?:ed|s)?)$/i;
const letters={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a','$':'s','!':'i',
 '\u0430':'a','\u0435':'e','\u043e':'o','\u0456':'i','\u0441':'c','\u0440':'p','\u0443':'y','\u043a':'k','\u0442':'t',
 '\u03b1':'a','\u03bf':'o','\u03b9':'i','\u03b5':'e'};
const lookalikes=name=>name.normalize('NFKD').toLowerCase().replace(/\p{M}|\p{Cf}/gu,'').replace(/[013457@$!\u0400-\u04ff\u0370-\u03ff]/g,c=>letters[c]??c);
const permit=/^(?:van ?dyke|scunthorpe|rac?coon|basement|shit|fuck|damn|hell)$/i;

export function profileName(value){
 const clean=typeof value==='string'?value.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim():'';
 const display=Array.from(clean).slice(0,18).join('');
 const folded=lookalikes(clean),tokens=folded.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
 const check=/(?:nigg(?:er|a)|fagg(?:ot|it)|trann(?:y|ie)|wetback|beaner|raghead|towelhead)/i;
 const keys=tokens.map(s=>s.replace(/[0-9]+$/,''));
 const compact=folded.replace(/[^\p{L}\p{N}]/gu,'');
 if(!permit.test(folded)&&(keys.some(t=>!permit.test(t)&&(strong.test(t)||exact.test(t)))||check.test(compact)||/^(?:fag|spic|kike|chink|gook)\d*$/i.test(compact))){
  return {name:'',error:NAME_ERROR};
 }
 return {name:display,error:''};
}
export const validCharacter=(value,fallback=0)=>Number.isInteger(value)&&value>=0&&value<CHARACTERS.length?value:fallback;
