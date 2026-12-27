// R3281 영물 다듬기(#1954 심사 권고 셋) — 계산 검사(Node, 그래픽 없음). node r96/qa/r3281/r3281-cpu-check.cjs
//  ① 소환 카드에 영물 얼굴이 다 들어온다  ② 매머드·붉은 새가 고유 스킬 때 보스를 덜 가린다  ③ 새 영물은 날개를 편 채 나타난다
'use strict';const fs=require('fs'),vm=require('vm'),path=require('path'),R=path.resolve(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0,bad=0;const T=(m,f)=>{let r=false,x;try{[r,x]=f();}catch(e){x=String(e.message||e).slice(0,160);}n++;if(!r)bad++;console.log((r?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,360)));};
const w={console,setInterval:()=>0,setTimeout:()=>0,performance:{now:()=>0},location:{search:''},addEventListener(){},localStorage:{getItem:()=>null,setItem(){}}};w.window=w;vm.createContext(w);
for(const f of ['spirit-beast-passive.js','spirit-beast-render.js','spirit-beast-3d-r2860.js','tower-beast-r3280.js'])try{vm.runInContext(rd('client-source/'+f),w);}catch(e){console.log('  '+f+' '+e.message);}
const P=w.SpiritBeastPassive,B=w.SpiritBeastRender,K=w.__STORYWORLD_BEAST3D_R2860__,M=w.__STORYWORLD_TOWER_BEAST_R3280__,IDS=Object.values(P.catalog).map(c=>c.id);

// ── ① 카드 ── 첫 칸(256×256)에서 눈·입끝·머리 꼭대기의 자리(그림을 열어 잰 값)
const HEAD={goshawk:[[206,126],[227,133],[196,112]],tiger:[[213,158],[221,176],[207,142]],lamb:[[187,115],[209,128],[182,90]],mammoth:[[182,134],[228,146],[176,93]],'clock-rabbit':[[192,148],[210,156],[152,105]],thunderbird:[[188,135],[204,140],[180,125]],drone:[[221,151],[226,140],[196,120]],chameleon:[[199,159],[217,172],[166,113]],phoenix:[[210,128],[227,130],[200,118]],'dart-frog':[[177,150],[189,150],[173,134]]};
for(const id of IDS)T('① 카드·'+id+': 눈·입끝·머리 꼭대기가 잘리지 않고, 칸 밖으로 나가지 않으며 찌그러지지 않음',()=>{const [x,y,W,H]=B.crop(id),m=4;return[x>=0&&y>=0&&x+W<=256&&y+H<=256&&Math.abs(W/H-1.5)<.02&&HEAD[id].every(([a,b])=>a>=x+m&&a<=x+W-m&&b>=y+m&&b<=y+H-m),[x,y,W,H]];});
T('① 카드: 얼굴이 작아지지 않게 예전(192칸)보다 가까이 잡는다',()=>{const L=IDS.map(id=>B.crop(id)[2]);return[L.every(v=>v>=110&&v<=165),L];});
T('① 카드: 모르는 영물이면 예전 자리',()=>[B.crop('none').join()==='59,37,192,128',B.crop('none')]);

// ── ② 보스 가림 ── 영웅 (0,4), 보스 (0,0)
function world(id){const H={x:0,z:4,yaw:0,dead:false},bo={x:0,z:0,r:1.15,dead:false},log=[];let k=0;const S=M.sim({hero:()=>H,boss:()=>bo,heroId:()=>id,eligible:()=>true,ready:()=>true,want(){},rnd:()=>0,base:()=>.01,ray:(x,z,a,l)=>l,hurt:v=>log.push(v),slow(){},heal(){},cue(){}});return{S,H,bo,log};}
T('② 매머드: 어느 쪽에서 와도 보스 겉에서 .55 넘게 떨어져 멈추고, 보스 앞뒤로 숨지 않고 그 옆에서 끝난다',()=>{const out=[];for(let i=0;i<2;i++){const q=world('lauren');for(let j=0;j<=i;j++){q.S.hit(j+1);let at=null,end=null;for(let f=0;f<60*7.6;f++){q.S.step(1/60);const b=q.S.body();if(b?.finish?.stage==='strike'){at??=Math.hypot(b.finish.sx,b.finish.sy)-1.15;end=[b.x,b.y];}}if(j===i)out.push([+at.toFixed(2),...end.map(v=>+v.toFixed(2))]);}}return[out.every(o=>o[0]>.55&&o[0]<.8&&Math.abs(o[1])>1.15&&o[2]<.3&&o[2]>-1.2)&&out[0][1]*out[1][1]<0,out];});
T('② 멈추는 자리가 바뀌어도 피해 합과 맞는 횟수는 그대로',()=>{const q=world('lauren');q.S.hit(1);for(let f=0;f<480;f++)q.S.step(1/60);const c=P.catalog.lauren,s=q.log.reduce((a,v)=>a+v,0),z=.01*c.power*c.core;return[q.log.length===4&&Math.abs(s-z)<z*.001,[q.log.length,s/z]];});
T('② 다른 영물의 멈추는 자리는 그대로(.22)',()=>{const L=[];for(const h of ['hwando','slayer','neon']){const q=world(h);q.S.hit(1);let at=null;for(let f=0;f<480&&at===null;f++){q.S.step(1/60);const b=q.S.body();if(b?.finish?.stage==='strike')at=Math.hypot(b.finish.sx,b.finish.sy)-1.15;}L.push(+at.toFixed(2));}return[L.every(v=>Math.abs(v-.22)<.03),L];});
T('② 붉은 새의 번개는 15~20% 작고, 매머드의 수정도 작아지며, 나머지는 그대로',()=>{const g=(id,f)=>M.pure.glow({id,finisher:f,spec:Object.values(P.catalog).find(c=>c.id===id),reach:f?P.finishers[id].reach:1}),old=(id,f)=>{const c=Object.values(P.catalog).find(c=>c.id===id);return Math.max(2,Math.min(3,c.radius*1.25))*(f?1.25*P.finishers[id].reach:.85);},r=IDS.map(id=>[id,+(g(id,true)/old(id,true)).toFixed(3),+(g(id,false)/old(id,false)).toFixed(3)]);return[r.every(([id,a,b])=>b===1&&(id==='thunderbird'?a>=.8&&a<=.85:id==='mammoth'?a>=.8&&a<=.9:a===1)),r];});

T('② 잔상은 몸(2)보다 뒤, 적중 그림(4)보다 먼저 그려 몸을 잘라 내지 않는다',()=>{const v=+(/if\(ghost&&o\.isMesh\)o\.renderOrder=([\d.]+)/.exec(rd('client-source/tower-beast-r3280.js'))||[])[1];return[v>2&&v<4,v];});

// ── ③ 나타나는 날갯짓 ── 0 = 날개를 다 편 때, .1초까지 펴 있음(모델 동작에서 잼)
T('③ 새 셋은 나타나는 .45초 동안 날개를 펴고 있다',()=>{const L=['goshawk','phoenix','thunderbird'].map(id=>[0,.1,.2,.3,.44].map(t=>K.kit.beat(id,t)));return[L.every(r=>r.every(v=>v>=0&&v<=.1)),L];});
T('③ 그 뒤로는 제 빠르기로 치고, 이어지는 순간에 튀지 않는다',()=>{let m=0,p=0;for(let t=0;t<7;t+=.01){const v=K.kit.beat('goshawk',t);m=Math.max(m,v-p);if(v<p)return[false,t];p=v;}return[m<=.0101&&Math.abs(K.kit.beat('goshawk',2)-K.kit.beat('goshawk',1)-1)<1e-9,m];});
T('③ 걷는 영물과 드론은 그대로',()=>[['tiger','drone','lamb'].every(id=>K.kit.beat(id,.3)===.3)]);
T('③ CI 에 들어감',()=>[rd('../.github/workflows/pages.yml').includes('r3281-cpu-check')]);
console.log(JSON.stringify({total:n,failed:bad}));process.exit(bad?1:0);
