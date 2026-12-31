// R4230 화면: 직접 싸우다 EGO 를 켠 뒤 기세가 차오르고 빠지는 모습. OUT=폴더 HERO= SCN= VIEW=
import {open} from '../r1700/lib.mjs';import fs from 'node:fs';
const E=process.env,S=await open({MOB3D:'on',NULLGL:'0',VIEW:E.VIEW||'1280x720'}),{A}=S,out=E.OUT||'/tmp/shots',tag=(E.HERO||'hwando')+(E.TAG||'');fs.mkdirSync(out,{recursive:true});
await S.go(E.SCN||'story:dist02');await S.pilot();await A(()=>{__pfCfg.nullgl=true;});await A(async()=>{await __vt.run(200);await ensureImages(['aura-'+(player.hero)].map(k=>'assets/r3910/'+k+'.webp'));for(let i=0;i<8;i++){await __vt.run(30);if(room.enemies.some(e=>e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<3))break;}auto=false;guide=false;player.ego=0;player.resonance=0;player.samong=0;player.samongCD=999;for(const e of room.enemies)if(Math.hypot(e.x-player.x,e.y-player.y)<9){e.maxHp*=50;e.hp=e.maxHp;}});
const snap=async n=>{await A(async()=>{__pfCfg.nullgl=false;await __vt.run(2);});const f=`${out}/${tag}-${n}.png`;await S.shot(f);await A(()=>{__pfCfg.nullgl=true;});console.log(f,JSON.stringify(await A(()=>({x:__STORYWORLD_POWER_FLOW_R4230__.inspect(),txt:document.getElementById('r4230Ego')?.innerText,ego:player.ego,t:time}))));};
const to=async s=>A(async s=>{const t=time+s;for(let i=0;i<400&&time<t;i++){player.resonance=0;await __vt.run(1);}},s);
await to(.3);await snap('0전');await A(()=>{player.resonance=30;player.egoCD=0;ego();});await to(.4);await snap('1켠순간');await to(2.6);await snap('2차오름');await to(3);await snap('3가득');await to(5);await snap('4빠짐');
console.log((await S.errs()).slice(0,3));await S.b.close();
