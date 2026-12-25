// R1588 환도 본편에서 쓰러지기 — 완료 조건 검사(Node, GPU 없음). 실제 GLB·실제 덧씌우기를 게임 순서로 돌리고(qa/r1580/stage.cjs) 그려지는 뼈·칼·밑창으로 잰다(qa/r1585/eye.cjs).
//  쓰러짐: 무엇을 하다 쓰러지든 상처를 누르며 칼을 짚고 무릎을 꿇었다가, 칼은 꽂힌 채 남고 몸만 앞으로 무너져 눕는다. 되살아나면 칼을 다시 쥐고 선다.
//  쓰기: HWANDO_BODY=r1583 node r96/qa/r1588/r1588-cpu-check.cjs [마디 글자] [몇 번째/몇으로 나눔(마디 B)]    고치기 전과 견주기: SW_OLD=<예전 hwando-motion-r1581.js·hwando-acts-r1585.js 가 든 폴더>
const fs=require('fs'),path=require('path'),{film,FILES,ACTS,MOTION,ALL,stage,r3,r1,sub,len,ang,max,min,FACE}=require('../r1585/eye.cjs');
const OLD=process.env.SW_OLD,src=OLD?Object.fromEntries([MOTION,ACTS].map(n=>[n,fs.readFileSync(path.join(OLD,n),'utf8')])):undefined;
let fail=0,n=0;const only=process.argv[2]||'',[PART,PARTS]=(process.argv[3]||'1/1').split('/').map(Number),want=k=>!only||only.includes(k),ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const V=6.47/* 달리기 빠르기(칸/초) */,GAP=.48,go=(x,y)=>[x*V,y*V],LEN={q:.72,w:1.02,e:.72,r:1.62,f:.3},SLOW={q:5,w:5,e:5,r:9,f:3};
const spot=S=>{S.spot=S.spot||[S.player.x+1.6,S.player.y];return [S.spot[0]-S.player.x,S.spot[1]-S.player.y];};
// 쓰러지는 순간들: [무리, 이름, 쓰러지는 때, 그 앞에 하던 일]
const CASES=[['서기','서 있다가',0,()=>({foe:FACE[0]})]];
for(const [k,m] of [['앞',[1,0]],['옆',[0,1]],['빗뒤',[-.7,.7]]])for(let i=0;i<4;i++)CASES.push(['달리기','달리다 '+k+' '+(i+1)+'/4 걸음',.6+i*.11,t=>({move:t>=0?go(...m):null,foe:null})]);
for(let k=1;k<=5;k++)for(const d of [.05,.13,.21,.29,.38])CASES.push(['베기',k+'타 '+d+'초',(k-1)*GAP+d,(t,at,S)=>({foe:spot(S),attack:[...Array(k).keys()].some(j=>at(j*GAP))})]);
for(const k in LEN)for(let i=0;i<SLOW[k];i++){const d=r3((i+.5)*LEN[k]/SLOW[k]);CASES.push(['기술',(k==='f'?'점멸':k.toUpperCase())+' '+d+'초',d,(t,at,S)=>({foe:spot(S),cast:at(0)?{k,still:true}:null})]);}
for(const d of [.05,.12,.3])CASES.push(['막기','막기 '+d+'초',d,t=>({foe:FACE[0],guard:t>=0})]);
for(const d of [.05,.12,.25])CASES.push(['맞기','맞고 '+d+'초',d,(t,at)=>({foe:FACE[0],hurt:at(0)?{x:1,y:.3,damage:20}:null})]);
for(const d of [.1,.25])CASES.push(['베기','달리며 벤 '+d+'초',.6+d,(t,at)=>({move:t>=0?go(1,0):null,foe:[1.6,0],attack:at(.6)})]);
// 쓰러지는 필름: T 에 체력이 0, sec 초 뒤까지. alive 면 쓰러지고 그만큼 뒤에 되살아난다
const fall=(T,fn,sec,hz,alive)=>film(T+sec,(t,i,S)=>{const at=x=>i===Math.round(x*hz);if(t<T-1e-9)return fn(t,at,S);const foe=fn(T-1/hz,()=>false,S)?.foe??null;return alive!==undefined&&t>=T+alive-1e-9?{alive:true,foe}:{dead:true,foe};},{hz,pre:.7,src});
const BONES=['Shin_L','Shin_R','Sole_L','Sole_R','Forearm_L','Forearm_R','Weapon_SocketHand_L','Weapon_SocketHand_R','Head_Hood','Pelvis'],name=k=>k.replace('Weapon_Socket','');
// 한 장면만 튄 양(cm): 앞뒤 장면보다 더 간 거리. from 초 뒤부터
function pop(F,T,set,from=0){let w=[0,'',0];for(const k of set){const d=i=>len(sub(F[i].J[k],F[i-1].J[k]));for(let i=2;i<F.length-1;i++){if(F[i].u<T+from-1e-6)continue;const v=(d(i)-Math.max(d(i-1),d(i+1)))*100;if(v>w[0])w=[r1(v),name(k),r3(F[i].u-T)];}}return w;}
function drag(F,T){let w=[0,'',0];for(const k of 'LR'){let s=0;for(let i=1;i<F.length;i++){const p=F[i-1].sole[k],q=F[i].sole[k],v=[];if(F[i].u>=T-1e-6)for(let j=0;j<p.length;j++)if(p[j][1]<.012&&q[j][1]<.012)v.push(Math.hypot(q[j][0]-p[j][0],q[j][2]-p[j][2])*100);if(v.length<3){s=0;continue;}s+=min(v);if(s>w[0])w=[r1(s),k,r3(F[i].u-T)];}}return w;}
const worst=(R,k,f=r=>r[k][0])=>R.reduce((a,b)=>f(b)>f(a)?b:a);
async function main(){
 // ── A 신호 ── 쓰러짐 창(death-r151)은 falls 가 참일 때만 3D 몸을 그대로 두고 2D 누운 그림을 쓰지 않는다. 기술 동작을 끄면 쓰러짐도 없으므로 거짓이어야 한다
 if(want('A')){const S=await stage({files:ALL,passes:true,src}),X=S.W.__STORYWORLD_HWANDO_ACTS_R1585__;ok(X.falls===true,'신호: 본편 쓰러짐 동작이 있다고 알린다',X.falls);X.set(false);ok(X.falls===false,'신호: 기술 동작을 끄면 2D 누운 그림을 쓰게 거짓',X.falls);X.set(true);ok(X.falls===true&&Object.isFrozen(X),'신호: 다시 켜면 참, 밖에서 못 바꾼다');}
 // ── B 언제 쓰러져도 ── 73가지 순간 × 60·30·24·20장면
 if(want('B'))for(const hz of [60,30,24,20]){const R=[];let c=0;for(const [g,nm,T,fn] of CASES){if(c++%PARTS!==PART-1)continue;const F=await fall(T,fn,2,hz),G=F.filter(f=>f.u>=T-1e-6),at=x=>G[Math.min(G.length-1,Math.round(x*hz))],blink=nm.startsWith('점멸');
   const over=G.filter(f=>f.u<=T+1.05&&(f.bend>62||f.twist>52)).length/hz,S=G.filter(f=>f.u>=T+1.05),q=G.slice(-Math.ceil(.12*hz)-1);
   R.push({g,nm,kneel:[at(.7).J.Pelvis[1]],lie:[Math.max(at(1.5).J.Pelvis[1],at(1.55).J.Head_Hood[1]-.1)],bend:[r1(max(G.filter(f=>f.u<=T+1.05).map(f=>f.bend)))],twist:[r1(max(G.filter(f=>f.u<=T+1.05).map(f=>f.twist)))],over:[r3(over)],pop:blink?[0]:pop(F,T,BONES),slip:blink?pop(F,T,BONES,.03):[0],drag:blink?[0]:drag(F,T),
    tip:[max(S.map(f=>Math.abs(f.J.tip[1])))],stand:[max(S.map(f=>ang(f.dir,[0,-1,0])))],move:[max(S.map((f,i)=>i?len(sub(f.J.grip,S[i-1].J.grip))*1000:0))],rest:[max(q.map((f,i)=>i?len(sub(f.J.Head_Hood,q[i-1].J.Head_Hood))*hz:0))],floor:[-min(G.map(f=>min([f.J.Shin_L[1],f.J.Shin_R[1],f.J.Pelvis[1]-.1,f.J.Head_Hood[1]-.08,...f.sole.L.map(p=>p[1]),...f.sole.R.map(p=>p[1])])))]});}
  const p=hz+'장면 '+R.length+'가지 ',say=(k,lim,t,u)=>{const w=worst(R,k);ok(w[k][0]<=lim,p+t+' (한도 '+lim+u+')',[w.nm,...w[k].map((x,i)=>i||typeof x!=='number'?x:r3(x))]);};
  say('kneel',.52,'쓰러짐: .7초에는 무릎을 꿇고 있다, 골반 높이','m');say('lie',.27,'쓰러짐: 1.5초(창이 뜨는 때)에는 누워 있다, 골반 높이와 머리 높이-.1','m');
  say('bend',hz>=30?64:70,'손목: 칼을 놓을 때까지 굽힘','도');say('twist',hz>=30?62:68,'손목: 비틂','도');say('over',.13,'손목: 사람 한도(굽힘 62, 비틂 52)를 넘는 시간','초');
  say('pop',hz>=60?6:hz>=30?11:16,'한 장면만 튀는 팔다리','cm');say('slip',hz>=60?9:hz>=30?14:20,'점멸 도중: 도착한 다음 장면부터 튀는 팔다리','cm');say('drag',4,'바닥에 닿은 채 끌리는 발','cm');
  say('tip',.07,'놓은 칼: 칼끝이 땅에 꽂혀 있다, 땅에서 벗어난 거리','m');say('stand',35,'놓은 칼: 서 있다, 곧게 선 데서 벗어난 각','도');say('move',1,'놓은 칼: 몸이 무너져도 제자리','mm/장면');say('rest',.03,'끝에는 멎어 있다','m/초');say('floor',.03,'무릎·발·골반·머리가 땅속으로 들어가지 않는다','m');}
 // ── C 살갗과 옷까지 ── 무릎 꿇을 때와 누웠을 때 몸 전체의 가장 낮은 점
 if(want('C')){const S=await stage({files:ALL,passes:true,lunge:true,src}),v=new S.T.Vector3(),P=S.mesh.geometry.attributes.position,low=[];for(let i=-40;i<=150;i++)S.step(1/60,{foe:[1.6,-1.6],dead:i>=0},s=>{if(![40,57,72,90,150].includes(i))return;let m=9;for(let j=0;j<P.count;j++){s.mesh.getVertexPosition(j,v).applyMatrix4(s.mesh.matrixWorld);m=Math.min(m,(v.y-s.group.position.y)/s.scale);}low.push(r3(m));});ok(min(low)>=-.13&&low[4]>=-.07,'몸 전체의 가장 낮은 점(m) [.67초, .95초, 1.2초, 1.5초, 2.5초]',low);}
 // ── D 되살아나기 ── 무릎 꿇는 중, 무너지는 중, 누운 뒤에 되살아나도 칼을 다시 쥐고 일어선다
 const STAND=want('D')?await film(4,()=>({foe:FACE[0]}),{hz:30,pre:.7,src}):[];/* 그냥 서 있어도 숨을 쉬며 칼이 6.8도까지 흔들린다: 한 순간이 아니라 그 흔들림 전체와 견준다 */
 if(want('D'))for(const [nm,a] of [['무릎 꿇는 중(.4초)',.4],['무너지는 중(1.2초)',1.2],['누운 뒤(3초)',3]])for(const hz of [60,30]){const F=await fall(0,()=>({foe:FACE[0]}),a+1.6,hz,a),G=F.filter(f=>f.u>=a-1e-6),e=G[G.length-1],hold=f=>len(sub(f.J.grip,f.J.Weapon_SocketHand_R)),want0=hold(F[0]);
   const back=G.find((f,i)=>G.slice(i).every(x=>Math.abs(hold(x)-want0)<=.02));ok(e.J.Pelvis[1]>=.76,hz+'장면 '+nm+' 되살아남: 1.6초 안에 선다, 골반 높이 m',r3(e.J.Pelvis[1]));ok(!!back&&back.u-a<=.4,hz+'장면 '+nm+' 되살아남: 칼이 손에 돌아온 때(초)',back?r3(back.u-a):null);const w=pop(F,a,[...BONES,'tip']);ok(w[0]<=(hz>=60?7:14),hz+'장면 '+nm+' 되살아남: 튀지 않는다(cm)',w);{const w=min(STAND.map(f=>ang(e.dir,f.dir)));ok(w<=3,hz+'장면 '+nm+' 되살아남: 서 있는 자세(숨 쉬며 흔들리는 4초 가운데 가장 가까운 때)의 칼로 돌아온다(도)',r1(w));}}
 // ── E 끊긴 베기 ── 베다가 쓰러지면 그 베기는 끝난 것이다. 되살아난 뒤 남은 끝자락이 튀어나오지 않는다
 if(want('E')){const F=await fall(.21,(t,at)=>({foe:FACE[0],attack:at(0)}),2.2,60,1),G=F.filter(f=>f.u>=1.21),v=max(G.map((f,i)=>i?len(sub(sub(f.J.tip,[f.root[0],0,f.root[1]]),sub(G[i-1].J.tip,[G[i-1].root[0],0,G[i-1].root[1]])))*60:0));ok(v<=9,'베다가 쓰러진 뒤 되살아남: 남은 베기를 휘두르지 않는다(칼끝 m/초)',r1(v));}
 console.log('R1588 검사 '+(n-fail)+' 통과, 실패 '+fail+' / 모두 '+n);process.exit(fail?1:0);}
main().catch(e=>{console.error(e);process.exit(1);});
