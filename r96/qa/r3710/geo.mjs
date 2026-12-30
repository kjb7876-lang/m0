// R3710: 각성 중 도형(geometry) 만들기 시간을 종류별로 센다. 진짜 시계 = __vt.R.pn()
import {open} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:'on'}),{A}=S;await S.go(E.SCN||'samong:sz115-P-2');await S.pilot();
await A(async()=>{player.samongCD=999;player.pending=false;await __vt.run(120,null,[],1);});
for(const k of ['전','각성']){if(k==='각성')await A(async()=>{player.samongCD=0;player.pending=false;layer==='DREAM'?awaken('seven'):awaken('story');await __vt.run(40,null,[],1);});
 const r=await A(async n=>{const C=__STORYWORLD_PHASE1__.controller.state.three.commands,own=Object.getOwnPropertyDescriptor(C,'geometry'),b=C.geometry,pn=__vt.R.pn,m={};
  C.geometry=function(c){const t=pn();try{return b.call(this,c);}finally{const d=pn()-t,q=(c.owner?.kind||'-')+'|'+String(c.owner?.id||'').replace(/[0-9]+/g,'#').slice(0,30)+'|'+c.kind+'|clip'+c.clips.length,r=m[q]||(m[q]={n:0,ms:0,pt:0,cp:0});r.n++;r.ms+=d;r.pt+=(c.paths||[]).reduce((a,p)=>a+p.points.length,0);r.cp+=c.clips.reduce((a,x)=>a+x.paths.reduce((s,p)=>s+p.points.length,0),0);}};
  try{await __vt.run(n,null,[],1);}finally{if(own)Object.defineProperty(C,'geometry',own);else delete C.geometry;}
  return Object.entries(m).sort((a,b)=>b[1].ms-a[1].ms).slice(0,12).map(([k,v])=>[k,+(v.n/n).toFixed(1),+(v.ms/n).toFixed(2)+'ms',Math.round(v.pt/v.n),Math.round(v.cp/v.n)].join('  '));},60);
 console.log('##',k);console.log(r.join('\n'));}
await S.b.close();
