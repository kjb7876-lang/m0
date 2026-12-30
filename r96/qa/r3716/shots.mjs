// R3716 전후 사진: 같은 순간을 넓은 시야(1배)와 기본(0.85배 + 가장자리 표시)으로. SW_URL, VIEW, OUT=폴더, WARMS=장면 수들
import {open} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:'on',TOUCH:'1',VIEW:E.VIEW||'844x390'}),{A}=S;await S.go(E.SCN||'survival:12');await S.pilot();
await A(()=>{setInterval(()=>{for(const e of room?.enemies||[])if(e.hp>0&&!e.boss)e.hp=e.maxHp=1e9;},16);});let k=0;
for(const w of (E.WARMS||'500,500,500').split(',').map(Number)){k++;await A(async w=>{__pfCfg.nullgl=true;await __vt.run(w,null,[],1);__pfCfg.nullgl=false;},w);
 for(const m of ['after','before']){const r=await A(async m=>{const V=__STORYWORLD_VIEW_R217__;m==='before'?V.set(1):V.reset();await __vt.run(8,null,[],1);const el=document.getElementById('r3716Edge');if(el)el.style.visibility=m==='before'?'hidden':'';const D=[...document.querySelectorAll('*')].find(e=>e.children.length&&/HUD/.test(e.id));return{f:V.factor(),marks:V.marks(),en:room.enemies.filter(e=>e.hp>0).length,err:V.inspect().stats.errors};},m);
  await S.shot((E.OUT||'/tmp/l37/sh')+'/'+m+k+'.png');console.log(m,k,JSON.stringify(r).slice(0,500));}}
console.log((await S.errs()).slice(0,3));await S.b.close();
