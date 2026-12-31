// R3910 사몽 각성 찍기: 같은 씨앗의 같은 싸움에서 켜는 순간부터 끝까지. CSS 연출도 게임 시간에 맞춰 멈춰 찍는다.
//  OUT=폴더 HERO=hwando SCN=samong:sz115-P-2 STEP=6(장면 간격) PRE=6 FIRST=120(처음 촘촘한 장면 수) LEAVE=1(끝나는 순간까지, LEFT=남길 초 TAIL=찍을 장면 수) FORM=ego|persona. 헤드리스 소프트웨어 렌더링.
import fs from 'node:fs';import {open} from '../r1700/lib.mjs';
const E=process.env,OUT=E.OUT||'/tmp/film',STEP=+(E.STEP||6),FIRST=+(E.FIRST||132);fs.mkdirSync(OUT,{recursive:true});
const S=await open({MOB3D:'on',NULLGL:'1',LIVE:E.LIVE||'0'}),{A}=S;
await S.go(E.SCN||'samong:sz115-P-2');await S.pilot();
if(E.FORM)await A(f=>{window.__form=f;if(f==='persona')player.personaHeroR1113=true;const E=window.__STORYWORLD_EGO_SOVEREIGN_R1046__,P=window.__STORYWORLD_PERSONA_HERO_R1113__;if(f==='ego')E.unlock('silent');if(f==='persona')P.unlock('silent');E.setForm(f==='ego');P.setForm(f==='persona');},E.FORM);
await A(async PRE=>{player.samongCD=1;player.pending=false;await __vt.run(+PRE,null,null,4);player.samong=0;player.samongCD=0;},E.PRE||420);
const anim=ms=>A(ms=>{for(const a of document.getAnimations()){if(a.__at==null){a.__at=0;a.pause();}else a.__at+=ms;try{a.currentTime=a.__at;}catch(_){}}},ms);
let n=0;const shot=async t=>{await S.shot(`${OUT}/f-${String(n).padStart(3,'0')}.jpg`,88);n++;};
const gl=v=>A(v=>{window.__pfCfg.nullgl=!v;},v);
const adv=async k=>{/* 찍지 않는 장면은 그리기를 건너뛴다(마지막 두 장면만 진짜로) */await gl(false);if(k>2)await A(k=>__vt.run(k,null,null,4),k-2);await gl(true);await A(()=>__vt.run(2));await anim(k*1000/60);};
for(let i=0;i<2;i++){await shot();await adv(STEP);}
const on=await A(()=>{const f=window.__form;/* 형상은 기다리는 동안 풀리므로 켜기 바로 앞에서 다시 */if(f){document.getElementById('r1046Cutin')?.remove();(f==='ego'?__STORYWORLD_EGO_SOVEREIGN_R1046__:__STORYWORLD_PERSONA_HERO_R1113__).setForm(true);document.getElementById('r1046Cutin')?.remove();}const r=layer==='DREAM'?awaken('seven'):awaken('story');return [r,player.samong,player.samongCD,room.enemies.filter(e=>e.hp>0).length,player.hero];});await anim(0);
const T=[];for(let i=0;i<FIRST;i+=STEP){await shot();T.push(i);await adv(STEP);}
if(E.MID)for(let i=0;i<+E.MID;i++){await adv(30);await shot();}
if(E.LEAVE){await A(L=>{player.samong=L;},+(E.LEFT||.7));for(let i=0;i<+(E.TAIL||96);i+=STEP){await adv(STEP);await shot();}}
console.log(JSON.stringify(on),n,(await S.errs()).slice(0,3));await S.b.close();
