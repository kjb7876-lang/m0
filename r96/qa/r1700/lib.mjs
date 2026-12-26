// R1700 렉 재기 공통 부분(헤드리스 전용, 게임에는 안 실림).
//  가상 시계(vclock.js)와 같은 씨앗으로 처음부터 끝까지 같은 장면을 똑같이 되풀이한다 → 고치기 전·후를 같은 싸움으로 견준다.
//  장면 이름(SCN): story:<지역> | samong:<구역, 예 S-04-1·RD-1> | survival:<단계 차례> | tower:<층> | tower3d:<층>(QUERY=?tower3d87=1) | cinema:<지역> | title
//  환경: SW_URL(기본 http://127.0.0.1:4410/m0/), VIEW=1280x720, SEED, MOB3D=on|off(여기 기본은 off. 게임 기본값은 R2920부터 on 이니 실제 기본 화면은 MOB3D=on 으로 잰다), HERO, TOUCH=1,
//        SWAP=이름.js=경로(오버레이 바꿔 끼우기, 여러 개는 쉼표. 경로 자리에 empty 면 빈 파일), LS='{"키":"값"}', QUERY, NULLGL=0(그리기도 진짜로), LIVE=1(그림을 기다리는 동안 타이머가 진짜로 흐름)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {launch} from './cdp.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));
export async function open(o={}){
 const E={...process.env,...o},URL0=E.SW_URL||'http://127.0.0.1:4410/m0/',[VW,VH]=(E.VIEW||'1280x720').split('x').map(Number),SEED=+(E.SEED||1700);
 const b=await launch(['--enable-precise-memory-info','--disable-gpu-vsync','--disable-frame-rate-limit']),p=await b.page({width:VW,height:VH,touch:E.TOUCH==='1'}),{A,init}=p;
 // 검사용 브라우저로 보이게(시작 영상·사양 재기·자동 화질 낮추기를 끄는 게임 규칙). REAL=1 이면 실제 사용자처럼
 await init(q=>{window.__pfCfg=q;window.__errs=[];addEventListener('error',e=>__errs.push(String(e.error?.stack||e.message).slice(0,300)));addEventListener('unhandledrejection',e=>__errs.push('약속 '+String(e.reason?.stack||e.reason).slice(0,300)));
  Object.defineProperty(Navigator.prototype,'webdriver',{configurable:true,get:()=>!q.real});},{nullgl:E.NULLGL!=='0',src:E.SRC==='1',real:E.REAL==='1'});
 for(const f of ['vclock.js','probe.js'])await init(fs.readFileSync(path.join(HERE,f),'utf8'));
 await init(([o,seed,live])=>{try{for(const[k,v]of Object.entries(o))if(localStorage.getItem(k)==null)localStorage.setItem(k,v);}catch(_){}
  const V=window.__vt;V.enter(seed,true);V.live=live;
  // n 장면 진행(한 장면마다 불러오기가 잠잠해질 때까지 기다림). cond 가 참이 되면 멈춘다. rec 를 주면 장면마다 [타이머·화면·쉬는 틈·본편 ms, 새로 쓴 메모리, 청소 여부]
  V.run=async(n,cond=null,rec=null,quiet=25)=>{for(let i=0;i<n;i++){const h0=performance.memory?.usedJSHeapSize||0,s=V.step(),h1=performance.memory?.usedJSHeapSize||0;if(rec)rec.push([...s,Math.max(0,h1-h0),h1<h0?1:0]);await V.settle(8000,rec?1:quiet);if(cond){let ok=false;try{ok=(0,eval)(cond);}catch(_){}if(ok)return i+1;}}return cond?-1:n;};
 },[{'storyworld.r1396.mob3d':E.MOB3D||'off',...JSON.parse(E.LS||'{}')},SEED,E.LIVE==='1']);
 if(E.RUNTIME==='1')await p.send('Runtime.enable');// 비교용: 개발자 도구를 연 것과 같은 상태
 const map={};for(const s of (E.SWAP||'').split(',').filter(Boolean)){const i=s.indexOf('=');map[s.slice(0,i)]=s.slice(i+1)==='empty'?'/* empty */':fs.readFileSync(s.slice(i+1),'utf8');}await p.swap(map);
 const until=async(cond,max=6000)=>{for(let k=0;k<max;k+=20){const r=await A(c=>window.__vt.run(20,c),cond);if(r>0)return;}throw Error('기다리다 못 봄: '+cond+' / '+JSON.stringify(await A(()=>({errs:__errs.slice(-3),vt:__vt.stats.errors.slice(-3)}))));};
 const skip=()=>A(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__?.state?.().active)closePanel(true);});
 const shown=s=>"(()=>{const e=document.querySelector('"+s+"');return !!e&&!e.disabled&&e.offsetParent!==null;})()";
 await p.goto(URL0+(E.QUERY||''));await until("typeof booted!=='undefined'&&booted&&"+shown('#campaignNew54'));
 let booted=false;
 const boot=async(cinema=false)=>{if(booted)return;booted=true;const btn=cinema?'#cinemaStartR461':'#campaignNew54';await A(s=>document.querySelector(s).click(),btn);await until('started||'+shown('#slotConfirmR73'));if(!await A(()=>started))await A(()=>document.querySelector('#slotConfirmR73').click());await until('started&&!loading');await skip();
  await A(h=>{window.__c777=0;window.__STORYWORLD_CHEAT777__.activate('777').then(async()=>{if(h&&player.hero!==h){if(typeof ensureImages==='function'&&typeof heroPaths==='function')await ensureImages(heroPaths(h));player.hero=h;try{refreshIcons();}catch(_){}}window.__c777=1;});},E.HERO||'');await until('window.__c777&&!loading');await skip();};
 // 자동 진행: 이야기·창 닫기, 체력 유지(재는 동안 죽어서 장면이 바뀌지 않게)
 const pilot=()=>A(()=>{if(!window.__ap){window.__ap={closed:0,skipped:0};setInterval(()=>{const A=window.__ap;try{if(storyScene){A.skipped++;for(let i=0;i<200&&storyScene;i++)advanceScene();}else if(modal&&!loading&&!window.__STORYWORLD_TOWER_FULL3D_R1487__?.state?.().active){A.closed++;const k=document.getElementById('r600Pick0');if(k){k.click();return;}closePanel(true);}player.hp=maxHP();player.invincible=1e9;}catch(e){A.err=String(e);}},120);}guide=true;auto=true;player.hp=maxHP();player.invincible=1e9;});
 const go=async scn=>{const S=scn.split(':'),kind=S[0];
  if(kind==='title')return;
  if(kind==='survival'){if(!booted){booted=true;await A(()=>{window.__s600=0;window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal').then(()=>{window.__s600=1;});});await until('window.__s600&&!loading');await A(()=>{setInterval(()=>{try{const Z=window.__STORYWORLD_SURVIVAL_R600__;Z.skipNarration?.();Z.qaCoreHp?.(1e9);}catch(_){}},500);});}
   if(+S[1]>0)await A(i=>{window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},+S[1]);}
  else{await boot(kind==='cinema');
   if(kind==='story'||kind==='cinema')await A(z=>{enterRegion(z,null,{layer:'STORY',restore:true});},S[1]);
   else if(kind==='samong')await A(z=>{const all=Object.values(__STORYWORLD_SAMONG_ZONES_R115__.chapters).flatMap(l=>l.map(x=>x.id));if(!all.includes(z))throw Error('사몽 구역 없음 '+z+' / '+all.join(' '));__STORYWORLD_SAMONG_R103__.goZone(z);},S[1]);
   else if(kind==='tower'||kind==='tower3d')await A(f=>{window.__STORYWORLD_TOWER_R1431__.enter({floor:f});},+(S[1]||1));
   else throw Error('모르는 장면 '+scn);}
  await A(()=>window.__vt.run(3));await until('!loading');await skip();};
 return {b,p,cdp:{send:p.send},A,until,skip,go,pilot,boot,shot:p.shot,errs:()=>A(()=>__errs.concat(__vt.stats.errors)),view:[VW,VH]};}
export const quant=(a,q)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return +s[Math.floor((s.length-1)*q)].toFixed(2);};
export const mean=a=>a.length?+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2):0;
