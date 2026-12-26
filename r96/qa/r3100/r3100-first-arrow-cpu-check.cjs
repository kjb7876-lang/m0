// R3100 헌터의 첫 화살 — 쉬거나 달리다가 쏘면 당기는 손이 시위에서 58cm 떨어진 채 화살만 나갔다(이어 쏘기 둘째 발부터는 멀쩡). 첫 발도 시위를 쥐고 당겨서 쏘는가(Node, 그래픽 없음).
//  진짜 동작 계산기와 동작 파일을 돌리고, 놓기 바로 앞 장면의 당긴 길이(bow.draw)와 시위를 쥐었는가(bow.held)를 읽는다. SW_SRC=폴더 로 고치기 전 hero-rig-r1600.js 를 넣어 견줄 수 있다.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..'),{abs,max,min,hypot}=Math;let fail=0,n=0;const ok=(c,m,x)=>{n++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));if(!c)fail++;};
const rd=p=>fs.readFileSync(path.join(R,p)),g={console,Math,Object,Number,String,Array,Map,Set,WeakMap,Float32Array,Float64Array,Int8Array,Int16Array,Int32Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Error,isFinite,NaN,Infinity};g.window=g;
vm.runInNewContext(String(process.env.SW_SRC?fs.readFileSync(path.join(process.env.SW_SRC,'hero-rig-r1600.js')):rd('client-source/hero-rig-r1600.js')),g);vm.runInNewContext(String(rd('client-source/hero-look-r1600.js')),g);
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HE=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,b=rd('runtime-text/assets/r1600/hunter-motion.bin'),M=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),V=[.5,.5,.7071],cm=v=>+(v*100).toFixed(1);
ok(String(rd('../.github/workflows/pages.yml')).includes('qa/r3100/r3100-first-arrow-cpu-check.cjs'),'배포 검사 목록에 있음');
// from 자세로 warm 초를 보낸 뒤 act(첫 장면 입력)를 넣고 sec 초. 장면마다 [때, 당긴 길이, 쥐었나, 시위 자리]
function shoot(from,act,{hz=60,sec=.7,lead=.16,warm=1.2,then}={}){const q=RIG.create(M.def,M,HE.hunter.body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,view:V,...from},go=()=>{if(I.moving)I.z+=M.speed/hz;q.step(1/hz,I);delete I.attack;delete I.skill;};for(let i=0;i<warm*hz;i++)go();
 const rows=[];Object.assign(I,act);let was=null;for(let i=0;i<sec*hz;i++){if(then)then(i/hz,I);go();const at=q.bow.nock.slice();rows.push({t:(i+1)/hz,draw:q.bow.draw,held:q.bow.held,arrow:q.bow.arrow,step:was?hypot(...at.map((v,k)=>v-was[k])):0,finite:[...q.GP].every(Number.isFinite)});was=at;}return{q,rows};}
// 놓은 순간 = 쥐었다가 처음 놓인 장면. 그 바로 앞 장면의 당긴 길이
const loose=rows=>{const i=rows.findIndex((r,k)=>k&&!r.held&&rows[k-1].held);return i<0?null:{t:rows[i].t,draw:rows[i-1].draw,peak:max(...rows.slice(0,i).map(r=>r.draw))};};
const ATT=(k={})=>({attack:{id:1,lead:.16,cd:.5,...k}}),FROM={쉬기:{calm:true},달리기:{moving:true},'달리다 멈추며':{moving:true}},FULL=.40;
{const v=[];for(const [k,f] of Object.entries(FROM))for(const hz of [30,60,144]){const {rows}=shoot(f,{...ATT(),...(k==='달리다 멈추며'?{moving:false}:{})},{hz}),L=loose(rows);v.push([k,hz,L?cm(L.draw):null,L?+L.t.toFixed(3):null]);}
 ok(v.every(x=>x[2]!==null&&x[2]>=FULL*100&&abs(x[3]-.16)<=1.6/x[1]+.012),'첫 화살도 시위를 40cm 넘게 당겨 놓고, 놓는 때는 게임이 화살을 내는 때(.16초) 그대로 [시작, 초당 장면, 놓기 앞 cm, 놓은 때]',v);}
{const v=[];for(const lead of [.12,.16,.22]){const L=loose(shoot(FROM.쉬기,ATT({lead})).rows);v.push([lead,L?cm(L.draw):null,L?+L.t.toFixed(3):null]);}ok(v.every(x=>x[1]>=34&&abs(x[2]-x[0])<.04),'놓을 때까지 시간이 짧거나 길어도 당겨서 놓음 [초, cm, 놓은 때]',v);}
{const v=[];for(const s of ['Q','W','R'])for(const k of ['쉬기','달리기']){const {rows}=shoot(FROM[k],{skill:{id:1,name:s},moving:false}),L=loose(rows);v.push([s,k,L?cm(L.draw):null]);}ok(v.every(x=>x[2]>=34),'쉬거나 달리다가 쓴 기술의 첫 화살도 시위를 당겨 놓음 [기술, 시작, cm]',v);}
// 시위가 한 장면에 손으로 튀어 오지 않는다(쥐고 나서 당김)
{const v=[];for(const [k,f] of Object.entries(FROM)){const {rows}=shoot(f,ATT()),i=rows.findIndex((r,j)=>j&&!r.held&&rows[j-1].held);v.push([k,cm(max(...rows.slice(0,max(1,i)).map(r=>r.step)))]);}ok(v.every(x=>x[1]<30),'시위는 손을 따라 이어져 당겨짐 [시작, 놓기 전 한 장면의 가장 큰 움직임 cm]',v);}
// 회귀: 둘째 발부터는 예전 그대로, 끊기면 놓음
{const then=(t,I)=>{const k=Math.round(t*60);if(k&&k%30===0&&k<120)I.attack={id:1+k/30,lead:.16,cd:.5};},{rows}=shoot(FROM.쉬기,ATT(),{sec:2,then}),out=[];for(let k=0;k<4;k++){const L=loose(rows.filter(r=>r.t>k*.5+.01&&r.t<=k*.5+.5));out.push(L?cm(L.draw):null);}ok(out.every(x=>x>=40)&&min(...out.slice(1))>=50,'이어 쏘기 네 발 모두 당겨 놓음 [cm]',out);}
{const {q,rows}=shoot(FROM.쉬기,ATT(),{sec:.6,then:(t,I)=>{if(t>.08&&t<.1)I.moving=true;if(t>.1)I.dead=true;}});ok(!q.bow.held&&rows.every(r=>r.finite),'당기다가 쓰러지면 시위를 놓고 숫자도 깨지지 않음');}
{const {rows}=shoot(FROM.쉬기,{skill:{id:1,name:'Dash'}});ok(rows.every(r=>!r.arrow&&r.draw<.12&&r.finite),'회피에는 활을 당기지 않음',cm(max(...rows.map(r=>r.draw))));}
console.log(fail?`실패 ${fail}/${n}`:`통과 ${n}/${n}`);process.exit(fail?1:0);
