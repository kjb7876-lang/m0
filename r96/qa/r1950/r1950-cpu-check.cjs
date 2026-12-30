// R1950~R1955 사몽역행 보스 여섯 종(재판관·종이 왕·첫 번째 나팔·백색 사수·스토리텔러·일곱 번째 나팔)의 새 3D 가 나오는 방과 몸(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  · 한 장(RC)에 보스가 둘이고 그 장의 여섯 방이 모두 같은 지역 id 를 빌려 쓴다 → 보스가 나오는 방과 바로 앞 방에서만 그 보스 모델을 받는다.
//  · 두 나팔은 이야기의 꿈에 몸으로 나오지 않는다(R103 spare). 무한생존의 역행 장(서쪽 「역행의 문」과 본진 물결)에서만, 3D 를 켠 사람에게 나온다(R1781 규칙).
//  · 무한생존 동쪽 「이야기의 문」은 이야기 명단이라 사몽역행 보스가 나오지 않는다(R3660 부터 이야기 보스는 3D → r3660 검사).
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage,ROOT}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const KEY='storyworld.r1396.mob3d',ON={[KEY]:'on'},OFF={[KEY]:'off'},dt=1/60,BODY='body:b1';
/** ep 장 열쇠, host 그 장이 빌린 지역, at 보스가 나오는 방, near 바로 앞 방(미리 받는 곳), none 받지 않는 방, west 무한생존의 그 장 보스인가, more 다른 지역에서 또 나오는 방, def 고른 적이 없을 때 3D 인가, air 떠 있는 몸, bell 늘어진 천이 바닥을 스치는 큰 나팔(누워도 아가리만큼 높다) */
const R=(ep,...q)=>q.map(i=>'sz115-'+ep+'-'+i),B={
 judge:{name:'재판관',ep:'RC',host:'ep1b03',at:R('RC',3),near:R('RC',2),none:R('RC',1,4,5,6),west:true,def:true,art:'assets/r380/mobs/reverse-m089-v4-right.webp'},
 paperking:{name:'종이 왕',ep:'RC',host:'ep1b03',at:R('RC',6),near:R('RC',5),none:R('RC',1,2,3,4),west:false,def:true,art:'assets/r1394/09-paper-king/walk_side6.webp'},
 firsttrumpet:{name:'첫 번째 나팔',ep:'RD',host:'cult02',at:[],near:[],none:R('RD',1,2,3,4,5,6,7),west:true,def:false,air:true,art:'assets/r1452/23-first-trumpet/walk_side6.webp'},
 whiteshooter:{name:'백색 사수',ep:'RE',host:'u202',at:R('RE',3),near:R('RE',2),none:R('RE',1,4),west:true,def:true,art:'assets/r380/mobs/reverse-m093-v1-right.webp'},
 storyteller:{name:'스토리텔러',ep:'RF',host:'cult05',at:R('RF',1),near:[],none:R('RF',2,3),west:true,def:true,art:'assets/r380/mobs/samong-rf-storyteller-v1.webp',more:{ep:'RG',host:'cult06',at:R('RG',3),near:R('RG',2),none:R('RG',1,4,5,6,7,8,9,10,11)}},
 seventhtrumpet:{name:'일곱 번째 나팔',ep:'RG',host:'cult06',at:[],near:[],none:R('RG',1,2,3,4,5,6,7,8,9,10,11),west:true,def:false,bell:true,art:'assets/r1464/b3-seventh-trumpet/walk_side6.webp'}};
const dream=(k,zone)=>({id:k.host,layer:'STORY',enemies:[],samongR103:{ep:0,stage:null,zone}});
/** 무한생존 방: 방 id 는 그 장이 빌린 지역 그대로이고(survival-r600 goIn), 어느 장인지는 명단의 samongKey 에만 있다 */
const surv=(k,o={})=>({id:k.host,layer:'STORY',enemies:[],survivalR600:{duelR1430:true,roster:{samongKey:k.ep},...o}});
const door=side=>S=>{S.W.__STORYWORLD_SURVIVAL_WINGS_R1430__={duelSide:()=>side};};
/** 방 하나를 열어 60장면을 돌리고 무엇을 받고 무엇이 나왔는지 본다. foe=false 면 보스 없는 방 */
async function look(kid,room,{storage=ON,foe=true,prep}={}){const k=B[kid],S=await stage({kid,room,storage});prep?.(S);const e=foe?S.boss({name:k.name}):null;
 const step=()=>{if(e)return S.draw(dt,e,{path:k.art});S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});return [];};for(let i=0;i<60;i++){step();await new Promise(r=>setImmediate(r));}
 const l=step(),got=Object.keys(S.log.got).map(u=>u.replace(/^\.\//,'').replace(/\?.*$/,'')).sort();return {S,e,got,flat:!e||l.includes(BODY),shown:!!e&&!l.includes(BODY)&&!!S.card()?.visible,err:S.api.inspect().stats.errors};}
(async()=>{
 const S0=await stage({}),GLB=S0.api.kinds,pages=fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8');
 ok(pages.includes('qa/r1950/r1950-cpu-check.cjs'),'배포 검사 목록');
 /** 꿈이 빌려 쓰는 본편 지역에 원래 사는 보스의 모델(금이 간 비교잔영·제8단계 자비 교정관처럼). 그 지역의 이야기 방에서는 이것만 받는 것이 맞다 */const TABLE=Object.assign({},...fs.readdirSync(path.join(__dirname,'../r1591/kinds')).map(f=>require('../r1591/kinds/'+f))),native=z=>Object.entries(TABLE).filter(([q,x])=>!B[q]&&!x.dream&&x.zones.includes(z)).map(([q])=>GLB[q]);
 for(const [kid,k] of Object.entries(B)){const t=m=>k.name+': '+m,glb=GLB[kid],only=q=>q.got.length===1&&q.got[0]===glb;ok(!!glb&&fs.existsSync(path.join(ROOT,'r96/runtime-text',glb||'x')),t('보스 표와 모델 파일이 있음'),glb);if(!glb)continue;
  // ① 꿈의 방
  for(const z of k.at){const q=await look(kid,dream(k,z));ok(q.shown&&only(q)&&!q.err,t(z.slice(6)+' 대면방에서 새 3D, 이 보스 모델 하나만 받음'),q.got);const d=await look(kid,dream(k,z),{storage:{}});ok(d.shown&&only(d),t('고른 적이 없어도 새 3D(기본)'),d.got);const f=await look(kid,dream(k,z),{storage:OFF});ok(f.flat&&!f.got.length,t('2D 를 고르면 2D, 모델도 받지 않음'),f.got);}
  for(const z of k.near){const q=await look(kid,dream(k,z),{foe:false});ok(only(q),t(z.slice(6)+' 바로 앞 방에서 이 보스 모델만 미리 받음'),q.got);}
  {const bad=[];for(const z of k.none){const q=await look(kid,dream(k,z));if(q.got.includes(glb)||!q.flat)bad.push([z,q.got]);}ok(!bad.length,t('보스가 나오지 않는 꿈의 방 '+k.none.length+'곳에서는 받지 않음'),bad);}
  // 두 장에 나오는 보스(스토리텔러): 둘째 장에서도 대면방과 바로 앞 방에서만. 그 장의 무한생존 보스는 다른 보스이므로 그 문에서는 받지 않는다
  if(k.more){const m={...k,...k.more},bad=[];for(const z of m.at){const q=await look(kid,dream(m,z));ok(q.shown&&only(q)&&!q.err,t(z.slice(6)+' 대면방에서도 새 3D, 이 보스 모델 하나만 받음'),q.got);}for(const z of m.near){const q=await look(kid,dream(m,z),{foe:false});ok(only(q),t(z.slice(6)+' 바로 앞 방에서 이 보스 모델만 미리 받음'),q.got);}
   for(const z of m.none){const q=await look(kid,dream(m,z));if(q.got.includes(glb)||!q.flat)bad.push([z,q.got]);}ok(!bad.length,t('둘째 장의 다른 방 '+m.none.length+'곳에서는 받지 않음'),bad);const q=await look(kid,surv(m),{prep:door('W')});ok(!q.got.includes(glb)&&q.flat,t('둘째 장의 「역행의 문」 보스는 다른 보스이므로 이 모델은 받지 않음'),q.got);
   const h=await look(kid,{id:m.host,layer:'STORY',enemies:[]});ok(h.flat&&h.got.every(u=>native(m.host).includes(u)),t('둘째 지역의 이야기 방에서는 이 모델을 받지 않음'),h.got);}
  {const q=await look(kid,{id:k.host,layer:'STORY',enemies:[]});ok(q.flat&&q.got.every(u=>native(k.host).includes(u)),t('같은 지역의 이야기 방에서는 이 모델을 받지 않음(그 지역에 원래 사는 보스 것만)'),q.got);}
  // ② 무한생존
  if(k.west){
   {const q=await look(kid,surv(k),{prep:door('W')});ok(q.shown&&only(q)&&!q.err,t('서쪽 「역행의 문」: 3D 를 켜면 새 3D'),q.got);}
   {const q=await look(kid,surv(k,{duelR1430:undefined}));ok(q.shown&&only(q),t('본진 물결의 그 장 보스도 3D 를 켜면 새 3D'),q.got);}
   {const a=await look(kid,surv(k),{prep:door('W'),storage:{}}),b=await look(kid,surv(k),{prep:door('W'),storage:OFF});ok(!a.flat&&a.got.length>0,t('서쪽 문: 고른 적이 없으면 3D(R2920)'),a.got);ok(b.flat&&!b.got.length,t('서쪽 문: 2D 를 골랐으면 2D, 모델도 받지 않음'),b.got);}
   {const q=await look(kid,surv(k,{roster:{normal:[]}}),{prep:door('E')});ok(q.flat&&!q.got.includes(glb)&&!q.err,t('동쪽 「이야기의 문」(이야기 명단)에서는 이 모델을 받지 않음'),q.got);}
  }else{const q=await look(kid,surv(k),{prep:door('W')});ok(!q.got.includes(glb)&&q.flat,t('무한생존의 그 장 보스가 아니므로 그 문에서 이 모델은 받지 않음'),q.got);}
  {const o=await look(kid,surv(k,{roster:{samongKey:'RA'}}),{prep:door('W')}),b=await look(kid,surv(k,{duelR1430:undefined,roster:{normal:[]}}));ok(o.flat&&!o.got.length&&b.flat&&!b.got.length,t('무한생존에서 다른 장이거나 같은 지역의 이야기 차례이면 받지 않음'),[o.got,b.got]);}
  // ③ 2D·3D 단추: 이야기에 안 나오는 보스를 '이 지역은 3D 가 기본'이라고 알리지 않는다
  {const reg=[];await stage({kid,master:W=>{W.__STORYWORLD_MOB3D_MASTER_R1396__={explicit:()=>false,on:()=>false,want3d:()=>true,prefer3d:p=>{reg.push(p);return true;}};}});const m=reg.filter(p=>p.name===k.name).map(p=>p.zone);ok(k.def?m.includes(k.host):!m.length,t(k.def?'기본 3D 로 등록':'기본 3D 로 등록하지 않음'),m);}
  // ④ 값이 빠지거나 이상한 방: 던지지 않고 2D 로
  {const odd=[{id:k.host,layer:'STORY',enemies:[],samongR103:null},{id:k.host,layer:'STORY',enemies:[],survivalR600:{}},{id:k.host,layer:'STORY',enemies:[],survivalR600:{duelR1430:true,roster:null}},{id:k.host,layer:'STORY',enemies:[],samongR103:{zone:'sz115-'}},{id:k.host,layer:'STORY',enemies:[],samongR103:{zone:7}},{id:'',layer:'STORY',enemies:[]},{layer:'STORY',enemies:[],samongR103:{}}],bad=[];
   for(const r of odd){const q=await look(kid,{...r}),story=r.id===k.host&&!r.samongR103&&!r.survivalR600?native(k.host):[];if(!q.flat||q.got.some(u=>!story.includes(u))||q.err)bad.push([r,q.got,q.err]);}ok(!bad.length,t('값이 빠진 방 '+odd.length+'가지에서도 오류 없이 2D'),bad);}
  // ⑤ 몸: 닿는 순간, 쓰러짐
  const room=k.at.length?dream(k,k.at[0]):surv(k),go=async()=>look(kid,room.samongR103?{...room,enemies:[]}:{...room,enemies:[]},{prep:door('W')}),q=await go();if(!q.shown){ok(false,t('몸을 재려면 새 3D 가 나와야 함'));continue;}
  {const C=q.S.live().A.clips,want=['idle','walk','atk1','atk2','cast','hit','death'].flatMap(c=>['S','F','B'].map(v=>c+v)),m=['atk1','atk2','cast'].flatMap(c=>['S','F','B'].map(v=>[c+v,C[c+v]?.m]));ok(want.every(c=>C[c]),t('동작 스물하나'),want.filter(c=>!C[c]));
   ok(m.every(([,x])=>x&&x.hit>x.snap&&x.hit-x.snap<.3),t('내지르기 시작해서 닿기까지 .3초 아래(늘어지지 않음)'),m.filter(([,x])=>!(x&&x.hit>x.snap&&x.hit-x.snap<.3)).map(([c,x])=>[c,x&&+(x.hit-x.snap).toFixed(2)]));}
  // 지금 보이는 그림의 가장 낮은 곳과 높은 곳(바닥에서 잰 높이, 모델 m)
  const span=S=>{const L=S.live(),M=L.mesh,g=M.geometry,u=g.attributes.uv1,v=new S.T.Vector3(),V=L.A.vis;L.g.updateMatrixWorld(true);let lo=1e9,hi=-1e9;for(let i=0;i<u.count;i++){if(!(Math.abs(V[Math.floor(u.getX(i)*32+.5)])>.5))continue;M.getVertexPosition(i,v);v.applyMatrix4(M.matrixWorld);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);}return [lo/L.scale,hi/L.scale];};
  for(const [v,deg] of [['옆',90],['앞',0],['뒤',180]]){const {S,e}=await go(),r=(45-deg)*Math.PI/180;S.W.player.x=e.x+Math.cos(r)*3;S.W.player.y=e.y+Math.sin(r)*3;for(let i=0;i<150;i++)S.draw(dt,e,{path:k.art});const a=span(S);e.hp=0;e.deadAt=S.W.time;for(let i=0;i<Math.round(2.2/dt);i++)S.draw(dt,e,{path:k.art});const b=span(S),x=[a,b].map(q=>q.map(w=>+w.toFixed(2)));
   ok(k.air?a[0]>.14:a[0]>-.2&&a[0]<(k.bell?.25:.1),t(v+'에서 '+(k.air?'서 있을 때 바닥에서 떠 있음':k.bell?'서 있을 때 천 끝이 바닥을 스침':'서 있을 때 바닥을 디딤')),x[0]);/* 내려다보는 화면이라 바닥에 누운 몸은 발선 아래로도 그려진다(몸 길이의 절반 × sin 30도) */ok(k.bell?b[0]<.1&&a[0]+a[1]-b[0]-b[1]>1:b[0]<.1&&b[0]>-.75&&b[1]<a[1]*.62,t(v+'에서 봐도 쓰러진 몸이 바닥에 닿아 '+(k.bell?'한가운데가 .5 m 넘게 내려앉음':'낮게 누움')+'(허공에 떠 있지 않음)'),x);}}
 // ⑥ 같은 장의 두 보스: 앞 방 보스의 모델은 다음 보스 방에서 보이지 않고, 시간이 지나면 내려놓는다
 if(GLB.judge&&GLB.paperking){const k=B.judge,S=await stage({kid:'judge',room:dream(k,'sz115-RC-3'),storage:ON}),e=S.boss({name:'재판관'});await S.ready(e);S.draw(dt,e,{path:k.art});ok(!!S.card()?.visible,'재판관이 RC-3 에 서 있음');
  const r2=dream(k,'sz115-RC-6');S.W.room=r2;const p=S.boss({name:'종이 왕'});for(let i=0;i<60;i++){S.draw(dt,p,{path:B.paperking.art});await new Promise(r=>setImmediate(r));}const I=S.api.inspect().live;ok(I.paperking?.visible===true&&!I.judge?.visible,'RC-6 으로 넘어가면 종이 왕만 보임',{판:I.judge?.visible,왕:I.paperking?.visible});
  for(let i=0;i<Math.round(21/.25);i++)S.draw(.25,p,{path:B.paperking.art});ok(!S.api.inspect().live.judge&&!!S.api.inspect().live.paperking,'20초쯤 지나면 재판관 모델을 내려놓음',Object.keys(S.api.inspect().live));}
 console.log(JSON.stringify({n,fail}));process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
