// R3910 속도: 각성 중인 싸움을 멈춰 놓고(같은 장면) 새 연출과 옛 연출로 번갈아 그려 견준다. 싸움이 흘러 생기는 흔들림이 없다. STATES=장면 수 REP=되풀이 HERO= NULLGL=1(계산만)
import {open} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:'on',NULLGL:'1',VIEW:E.VIEW||'960x540'}),{A}=S;
await S.go(E.SCN||'samong:sz115-P-2');await S.pilot();
await A(async()=>{player.samongCD=999;player.pending=false;await __vt.run(150,null,null,4);player.samong=0;player.samongCD=0;awaken('seven');await __vt.run(110,null,null,4);});
const out=await A(async([N,R,gl])=>{const info=()=>{const r=__STORYWORLD_PHASE1__.controller.state.three.renderer;return r?.info?.render?.calls||0;};const Z=__STORYWORLD_SAMONG_AWAKE_R3910__,now=()=>__vt.R.pn(),med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],T=__STORYWORLD_PHASE1__.controller.state.three,own=Object.getOwnPropertyDescriptor(T,'render'),base=T.render;let cmds=0,tri=0;
 T.render=function(f,...q){cmds=f?.commands?.length||0;return base.call(this,f,...q);};const rows=[];
 for(let s=0;s<N;s++){player.samong=9;await __vt.run(9,null,null,4);__pfCfg.nullgl=!gl;const t={old:[],new:[],none:[]},c={},g={};const keep=player.samong;
  for(let r=0;r<R+1;r++)for(const m of r%2?['none','new','old']:['old','new','none']){Z.set({show:m==='new'});player.samong=m==='none'?0:keep;draw();const a=now();draw();const d=now()-a;c[m]=cmds;g[m]=info();if(r)t[m].push(d);}
  player.samong=keep;Z.set({show:true});__pfCfg.nullgl=true;rows.push({t:{old:med(t.old),new:med(t.new),none:med(t.none)},c,g});}
 if(own)Object.defineProperty(T,'render',own);else delete T.render;const col=(k,m)=>+med(rows.map(r=>r[k][m])).toFixed(1);
 return{ms:{각성아님:col('t','none'),옛:col('t','old'),새:col('t','new')},명령:{각성아님:col('c','none'),옛:col('c','old'),새:col("c","new")},드로우콜:{각성아님:col("g","none"),옛:col("g","old"),새:col("g","new")},짝차이:rows.map(r=>+(r.t.new-r.t.old).toFixed(1))};},[+(E.STATES||10),+(E.REP||6),E.NULLGL!=='1']);
console.log(E.HERO||'hwando',JSON.stringify(out),(await S.errs()).slice(0,2));await S.b.close();
