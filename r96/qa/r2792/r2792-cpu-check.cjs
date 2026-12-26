// R2792 시간수문장 서른아홉(옛 r1450 모델) CPU 검사.
//  앞모습은 좋은데 옆을 볼 때 몸이 막대처럼 얇아지던 것과, 때리는 동작이 실제로 닿는 순간과 따로 돌던 것.
//  판정은 표의 숫자가 아니라 진짜 모델의 겉넓이를 게임이 쓰는 돌려세움(API.turn)으로 비춰서 잰다.
const fs=require('fs'),path=require('path'),assert=require('assert'),{pathToFileURL}=require('url');
const {world,run,read,ROOT,CS,RT}=require('../mob3d/lib.cjs').tools;
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m);},eq=(a,b,m)=>{n++;assert.strictEqual(a,b,m);};
const GATES='01 02 03 04 05 06 08 09 10 11 12 13 14 15 16 17 18 25 34 36 37 38 39 41 44 46'.split(' ');
// 부조 인형으로 바꿨다가 입체로 되돌리는 열셋(영웅과 겹치면 옅어지고 옆에서 판자로 보였다)
const OLD3D=['19','22','23','43','45'],CARD=['28','30','31'];/* R2800: 새 몸이 8.37 을 못 넘은 수문장은 앞 판 그대로 */
const BACK={19:'kair07',21:'kair07',22:'kair07',23:'kair07',26:'kair08',28:'kair08',30:'kair08',31:'kair09',32:'kair09',40:'kair10',43:'kair02',45:'kair02',48:'kair02'};GATES.push(...Object.keys(BACK).filter(g=>!CARD.includes(g)));
const C=Math.PI/4,src=read(CS+'mob-3d-hf-r1410.js');
(async()=>{
 const {MeshoptDecoder:D}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await D.ready;
 const W=world({room:{id:'kair04',enemies:[]}}).win,A=W.__STORYWORLD_MOB3D_R1410__,skin=require('../r1792/skin.cjs');
 // 화면에 비친 가로 폭(양끝 2%는 가는 끝이라 뺀다). yaw 는 카메라에서 본 각도.
 const wide=(P,a)=>{const q=P.map(p=>p[0]*Math.cos(a)+p[2]*Math.sin(a)).sort((x,y)=>x-y);return q[Math.floor(q.length*.98)]-q[Math.floor(q.length*.02)];};
 W.__STORYWORLD_MOB_MOTION_R2550__={on:()=>true};// 게임에서는 늘 함께 실리는 R2550(기본 켜짐)이 내리친 자세를 잇게 한다
 for(const g of GATES){
  const kind='timeGate'+g,m=src.match(new RegExp("\\b"+kind+":\\['([^']+)'"));ok(m,'표에 있음 '+kind);
  const buf=fs.readFileSync(RT+m[1]),M=await skin.open(buf,D),j=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
  const an=j.animations.find(a=>/attack/i.test(a.name)),name=an.name.split('_')[0],dur=Math.max(...an.samplers.map(s=>j.accessors[s.input].max[0]));
  const rest=M.pose('Idle',0),front=wide(rest,0);
  for(const s of [-1,1]){const side=wide(rest,s*Math.PI/2+A.turn(kind,C+s*Math.PI/2));ok(side/front>=.75,g+(s>0?' 왼':' 오른')+'쪽 옆모습이 막대가 아님 '+(side/front).toFixed(2));}
  // 앞·뒤에서는 그대로, 좌우 대칭, 빙 돌 때 갑자기 튀지 않음, 너무 돌려 게걸음으로 보이지 않음
  const T=y=>A.turn(kind,y);ok(Math.abs(T(C))<1e-9&&Math.abs(T(C+Math.PI))<1e-9,g+' 앞뒤 그대로');ok(Math.abs(T(C+1.2)+T(C-1.2))<1e-9,g+' 좌우 대칭');
  eq(T(NaN),0,g+' 깨진 방향');ok(Math.abs(T(C+Math.PI/2))<=54*Math.PI/180+1e-9,g+' 너무 돌리지 않음(R2791 연결체와 같은 한도)');
  for(let y=-7;y<7;y+=.1)ok(Math.abs(T(y+.1)-T(y))<.1,g+' 이어짐');
  // 닿는 순간: 앞으로 가장 뻗는 때가 동작의 절반이고, 게임도 피해가 들어가는 순간을 그 절반에 맞춘다
  const reach=f=>{const s=M.pose(name,dur*f).map(p=>p[2]).sort((a,b)=>a-b);return s[Math.floor(s.length*.995)];};
  if(g!=='46')ok(reach(.5)>reach(.3)+.02,g+' 절반에서 뻗음 '+reach(.3).toFixed(2)+'→'+reach(.5).toFixed(2));
  const i={kind,pose:'attack',flash:0,strikeRw:.06,strikeT:.4,actions:{hit:{clip:{duration:.44}}}};A.strikeTime(i,{rangedWindup:.04},1,.5,.02);const e={rangedWindup:0,state:'move',moving:false};eq(A.choosePose(i,e,false,1.06),'attack',g+' 내리친 자세를 잠깐 보임');
 }
 // 고르는 규칙은 그대로: 버튼이 꺼져 있으면(2D) 여전히 2D
 const on=await run({mode:'on',room:{id:'kair04',enemies:[]}},{name:'시간수문장 01'},'assets/x/01.webp'),off=await run({mode:'off',room:{id:'kair04',enemies:[]}},{name:'시간수문장 01'},'assets/x/01.webp');
 eq(on.kind,'timeGate01','3D 로 켜면 새 옆모습의 수문장');eq(off.neu,0,'2D 로 두면 3D 를 받지 않음');
 for(const g in BACK)for(const nm of ['시간수문장 '+g,'시간수문장 '+g+' · 짙은 형상']){const q=await run({mode:'on',room:{id:BACK[g],enemies:[]}},{name:nm},'assets/x/01.webp');eq(q.kind,(OLD3D.includes(g)?'timeGate':'gate')+g,nm+' 은 심사를 통과한 모델(R2800: 옛 입체·새 몸·부조 인형)');eq(q.neu,1,nm+' 모델 하나만 받음');eq(A.isCard(q.kind),CARD.includes(g),nm+' 부조 인형 여부');}
 // 판정은 그대로(20·24 는 R2793 에서 입체 몸으로 바뀜)
 for(const g of ['20','24'])eq((await run({mode:'on',room:{id:'kair07',enemies:[]}},{name:'시간수문장 '+g},'assets/x/01.webp')).kind,'gate'+g,'그대로 '+g);
 // 다른 몹은 그대로
 for(const [k,d] of [['eggKeeper',28],['bogMage',24],['scentTracker',14]])ok(Math.abs(Math.abs(A.turn(k,C+Math.PI/2))-d*Math.PI/180)<1e-9,'그대로 '+k);
 for(const k of ['upperGate49','upperGate60','rootTracker'])eq(A.turn(k,C+Math.PI/2),0,'손대지 않음 '+k);
 eq(read(CS+'mob-3d-hf-r1410.js'),read(RT+'mob-3d-hf-r1410.js'),'사본 같음');
 console.log('R2792 cpu-check PASS',n);
})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
