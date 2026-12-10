const fs=require('fs');const s=fs.readFileSync('/tmp/v3d/v23/v23_original.html','utf8');
function grab(name){const i=s.indexOf('const '+name+' =');if(i<0)throw name;let j=s.indexOf('=',i)+1;let depth=0,k=j,started=false,inS=null;
 for(;k<s.length;k++){const c=s[k];if(inS){if(c==='\\'){k++;continue;}if(c===inS)inS=null;continue;}
  if(c==='"'||c==="'"||c==='`'){inS=c;continue;}if(c==='{'||c==='['){depth++;started=true;}else if(c==='}'||c===']'){depth--;if(started&&depth===0){k++;break;}}}
 return eval('('+s.slice(j,k)+')');}
const out={};for(const n of ['REFS','NET_EVID','networks','networkNames','ccSegmentClinical','ccSegmentNames','CLASSIC','FIXED','UI2','LVL']) out[n]=grab(n);
out.TR=grab('TR');
fs.writeFileSync('/tmp/v3d/v23/v23x.json',JSON.stringify(out));
console.log(Object.keys(out).map(k=>k+':'+(Array.isArray(out[k])?out[k].length:Object.keys(out[k]).length)).join(' '));
console.log(Object.keys(out.UI2.es).join(','));
