// R1418: 보스가 죽는 순간 몸 키 = 살아 있을 때 마지막 몸 키인지(발록 R1229 크기 고정). SW_URL ZONE NAME.
import {open} from './common.mjs';const {b,p,A,skip,waitGame,ok}=await open(process.env.SW_URL,process.env.ZONE,process.env.NAME);if(!ok){console.log('no target');process.exit(1);}
await A(()=>{window.__DD={};window.__ph='alive';const H=q=>Math.round(Math.hypot(q.points[3][0]-q.points[0][0],q.points[3][1]-q.points[0][1]));
 const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx.commands,n0=C.length;const r=bd.call(this,e,...a);if(e===__T)window.__last=C.slice(n0);return r;};
 const bb=drawBurnDeath3;const w=function(fx,...a){const C=ctx.commands,n0=C.length;try{return bb.apply(this,[fx,...a]);}finally{if(fx&&fx.sourceId===__T.id)for(let i=n0;i<C.length;i++){const q=C[i];if(q?.kind==='image'&&q.points){const s=String(q.sourcePath||'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'');if(/r13(77|9\d)\//.test(s)){(__DD[s]=__DD[s]||[]).push(H(q));}}}}};
 for(const k of Object.keys(bb))try{w[k]=bb[k];}catch(_){}w.__r462=true;drawBurnDeath3=w;window.__H=H;});
await waitGame(2.5);await skip();
const alive=await A(()=>{const q=(window.__last||[]).filter(q=>q.kind==='image'&&q.points&&q.r1377);return q.map(q=>__H(q));});
await A(()=>{const e=__T;try{e.invulnerable=0;hitEnemy(e,(e.maxHp||1)*50+1e5,{type:'test'});}catch(_){}if(e.hp>0){e.hp=0;spawnBurnDeath3(e);}});
for(let i=0;i<8;i++){await skip();await waitGame(.2);}
const dead=await A(()=>__DD);const dh=Object.values(dead).flat();const ah=alive[alive.length-1]||0;
console.log(JSON.stringify({name:process.env.NAME,aliveBody:ah,deathBody:dh.slice(0,5),ratio:dh.length&&ah?+(Math.max(...dh)/ah).toFixed(3):null}));await b.close();
