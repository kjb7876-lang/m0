// R3910 형상별 모습: 켠 뒤 임팩트 직후·물결 꼭대기·유지, 세 장만. HERO= FORM= OUT= VIEW= SCN=
import {open} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:'on',NULLGL:'1',LIVE:'0'}),{A}=S,name=E.FORM||E.HERO||'hwando';
await S.go(E.SCN||'samong:sz115-P-2');await S.pilot();
if(E.FORM)await A(f=>{if(f==='persona')player.personaHeroR1113=true;const E=window.__STORYWORLD_EGO_SOVEREIGN_R1046__,P=window.__STORYWORLD_PERSONA_HERO_R1113__;if(f==='ego')E.unlock('silent');if(f==='persona')P.unlock('silent');E.setForm(f==='ego');P.setForm(f==='persona');},E.FORM);
const adv=async k=>{await A(async k=>{__pfCfg.nullgl=true;await __vt.run(k-2,null,null,4);__pfCfg.nullgl=false;await __vt.run(2);},k);await A(ms=>{for(const a of document.getAnimations()){if(a.__at==null){a.__at=0;a.pause();}else a.__at+=ms;try{a.currentTime=a.__at;}catch(_){}}},k*1000/60);};
await A(async([n,f])=>{__pfCfg.nullgl=true;player.samongCD=1;player.pending=false;await __vt.run(n,null,null,4);for(const a of document.getAnimations())try{a.finish();}catch(_){}if(f){const b=f==='ego'?__STORYWORLD_EGO_SOVEREIGN_R1046__:__STORYWORLD_PERSONA_HERO_R1113__;b.setForm(true);}player.samong=0;player.samongCD=0;layer==='DREAM'?awaken('seven'):awaken('story');},[+(E.PRE||300),E.FORM]);
await A(()=>{document.getElementById('r1046Cutin')?.remove();/* EGO 로 바뀔 때 한 번 뜨는 소개 그림(각성과 무관) */for(const a of document.getAnimations()){a.__at=0;a.pause();a.currentTime=0;}});
let i=0;for(const k of (E.AT||'60,12,100').split(',')){await adv(+k);await S.shot(`${E.OUT||'/tmp/f'}/form-${name}-${i++}.jpg`,90);}
console.log(name,JSON.stringify(await A(()=>{const I=__STORYWORLD_SAMONG_AWAKE_R3910__.inspect();return[__STORYWORLD_SAMONG_AWAKE_R3910__.form(),I.stats,I.lastError,player.samong];})),(await S.errs()).slice(0,3));await S.b.close();
