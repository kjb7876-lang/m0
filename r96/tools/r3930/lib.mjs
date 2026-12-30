// R3930 전환 그림 뽑기 — 게임을 띄워 지금 맵을 그대로 찍는 데 쓰는 것들
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);export const {chromium}=req('playwright');
export const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
export const TOP=44;/* 숨긴 머리띠 자리. 찍을 때 잘라 낸다 */
export const skip=p=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
export async function boot(b,w,h){const ctx=await b.newContext({viewport:{width:w,height:h+TOP},deviceScaleFactor:1}),p=await ctx.newPage();p.setDefaultTimeout(240000);
 await p.goto(URL,{timeout:300000});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading);await skip(p);
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading);await skip(p);
 await p.addStyleTag({content:'body>*:not(#stage):not(main):not(#app),header,footer,#modal,#stage>*:not(#game):not(#phase1-webgl):not(#cinemaR114):not(#darkR123):not(#passiveEnvironmentR62),[id^=r][id$=Note],#r1141Narr,#r1244Cine,#r1033Cutin{visibility:hidden!important}#phase1-webgl{transform:none!important}'});
 await p.evaluate(()=>{const Q=window.__Q={at:null};const base=cameraTick;cameraTick=function(...a){if(Q.at){cam.x=Q.at[0];cam.y=Q.at[1];zoom=Q.at[2];return;}return base.apply(this,a);};
  Q.frames=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f);};requestAnimationFrame(f);});
  /* 적·영웅·탄은 그림에 넣지 않는다: 맵만. 영웅은 사진 밖 바닥으로 옮긴다 */
  Q.clean=(x,y)=>{for(const e of room.enemies||[]){e.spawnState='hidden';e.visible=false;e.homeX=e.x=-60;e.homeY=e.y=-60;}if(Q.bare&&room.enemies?.length)room.enemies=[];projectiles=[];effects=[];hazards=[];guide=false;const c=room.exploration?.floorCells||[];let b=null,d=-1;for(const q of c){const k=Math.hypot(q[0]-x,q[1]-y);if(k>d){d=k;b=q;}}if(b&&d>10){player.x=b[0]+.5;player.y=b[1]+.5;}};});
 return p;}
export async function enter(p,id){await p.evaluate(id=>{for(const r of [room])if(r)r.engaged=false;if(/^sz\d/.test(id))window.__STORYWORLD_SAMONG_R103__.goZone(id);else enterRegion(id,null,{layer:'STORY',restore:true,noStory:true});},id);
 await p.waitForFunction(id=>!loading&&(/^sz\d/.test(id)?room?.samongR103?.zone===id:room?.id===id&&!room.samongR103),id,{timeout:150000});await skip(p);}
/** 한 장: [x,y,zoom(화면 너비 1600 기준)] */
export async function shot(p,[x,y,z],file,n=5,q=92){const s=p.viewportSize();await skip(p);await p.evaluate(async([x,y,z,n])=>{const Q=window.__Q;Q.bare=n>1;Q.clean(x,y);Q.at=[x,y,z];await Q.frames(n);Q.clean(x,y);await Q.frames(n>2?2:1);},[x,y,z*s.width/1600,n]);
 await p.screenshot({path:file,clip:{x:0,y:TOP,width:s.width,height:s.height-TOP},...(file.endsWith('.png')?{type:'png'}:{type:'jpeg',quality:q})});}
export const ids=p=>p.evaluate(()=>[...regions.map(r=>r.id),...Object.values(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters).flatMap(c=>c.map(z=>z.id))]);
