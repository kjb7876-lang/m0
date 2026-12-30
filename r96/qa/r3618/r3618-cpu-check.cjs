// R3618 사몽역행 장면 소품 넷 더(조명 틀·밥그릇 식탁과 손님 의자·회전 기둥·뿌리 틈의 식탁 그림) — CPU 검사(화면 검증 아님, GPU·실기기·자연 플레이 미검증).
//  이미 놓여 있던 멈춘 소품을 같은 자리·같은 차례에서 움직이는 것으로 바꾼다. 영웅이 다가가면 한 번만 재생하고 끝 칸에 멎는다. 자리·막힘·길은 실제 구역 지형으로 잰다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process'),crypto=require('crypto');
const{ROOT,SRC,RT,rd,world,engine}=require('../r1620/lib.cjs'),FILE='samong-scene-swap-r3618.js',SHEET='assets/r3618/scene18.webp',KEY='storyworld.r3618.scene',MUTE=process.env.VERBOSE!=='1';
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,700)));};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),html=rd(path.join(RT,'index.html')),tag=f=>html.indexOf('<script src="./'+f+'"></script>');
function mod(pref=null){const sb={console,localStorage:{getItem:k=>k===KEY?pref:null,setItem(){}}};sb.window=sb;vm.createContext(sb);try{const s=rd(path.join(SRC,FILE));if(s)vm.runInContext(s,sb,{filename:FILE});}catch(e){sb.__err=String(e);}return sb.__STORYWORLD_SAMONG_SCENE_R3618__||null;}
const seats=(()=>{const sb={};sb.window=sb;vm.createContext(sb);vm.runInContext(rd(path.join(SRC,'samong-seats-r2760.js')),sb);return sb.__STORYWORLD_SET_PACKS_R1620__[0];})();
const make=(pref=null,o={})=>{const E=engine({...o,base:{__STORYWORLD_SAMONG_SCENE_R3618__:mod(pref),...(o.base||{})}});E.A.register(JSON.parse(JSON.stringify(seats)));return E;};
// 방 → [소품, 바꿔 끼우는 옛 소품, 목록 차례, 밑에 까는 것]
const WANT={'sz115-RE-3':['c5','re_rig_n',27],'sz115-RF-3':['c6','rf_guestchair',2],'sz115-RG-1':['c7','rg_springpillar_n',6],'sz115-RG-10':['c8','rg_stump',0]};
const CELLS={c5:['0','1','2','2b','3'],c6:['0','1','2','3'],c7:['0','0b','0c','1','2','3'],c8:['0','1','2','3']},FAST={c5:['2','2b'],c7:['0b','0c','1']},JOLT=['c5','c7'];
const W=world(),E=make(),P0=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,D0=P0.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,room=id=>{const L=W.layoutOf(id);return{id,layer:'DREAM',props:[],exploration:L,samongR103:L.samongR103,samongR115:{zone:id}};};
const mine=(e,id,r=room(id))=>({r,m:e.A.rowsOf(r),p:(e.A.rowsOf(r)?.rows||[]).filter(p=>/^sc_/.test(p.r1620))});

console.log('① 배포 연결');
{const s=rd(path.join(SRC,FILE)),man=JSON.parse(rd(path.join(ROOT,'r96/runtime-manifest.json'))),h=new Map(man.files.map(f=>[f.path,f.sha256])),f=path.join(RT,SHEET);
 ok('배포 사본·목록 해시·태그(꾸밈 틀보다 앞)',!!s&&rd(path.join(RT,FILE))===s&&h.get(FILE)===sha(Buffer.from(s))&&tag(FILE)>0&&tag(FILE)<tag('samong-set-r1620.js'));
 ok('묶음 그림이 목록에 있고 해시가 같으며 400KB 이하',fs.existsSync(f)&&h.get(SHEET)===sha(fs.readFileSync(f))&&fs.statSync(f).size<=400*1024);
 ok('공개 검증 목록·CI 검사 줄',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'")&&rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3618/r3618-cpu-check.cjs'));}

console.log('② 자리');
const EPS=1e-9,J=JSON.stringify;
for(const[id,[c,old,at]]of Object.entries(WANT)){const{m,p}=mine(E,id),L=W.layoutOf(id),q=p.find(p=>p.once),was=D0.zone[id].props[at],now=D.zone[id].props;ok(id+': '+c+' 하나가 놓이고 제 칸을 차례대로 가진다',p.filter(p=>p.once).length===1&&q.r1620==='sc_'+c+'_0'&&q.once.length===CELLS[c].length&&q.once.every((o,i)=>o.frame.assetFrame.sourceRect.join()===(D.art['sc_'+c+'_'+CELLS[c][i]]||[]).slice(1,5).join()),p.map(p=>[p.r1620,p.once?.length]));if(!q)continue;
 ok(id+': 검사 전제 — 옛 소품이 그 차례에 있다',was[0]===old);
 // 같은 차례·같은 자리, 옛 그림은 남지 않는다. 나머지 소품은 글자 하나까지 그대로(의자 표 R2760 이 차례로 가리킨다)
 ok(id+': 옛 소품과 같은 차례·같은 자리',now[at][1]===was[1]&&now[at][2]===was[2]&&/^sc_/.test(now[at][0])&&!now.some(a=>a[0]===old),now[at]);
 ok(id+': 나머지 소품은 그대로',J(now.slice(0,D0.zone[id].props.length).filter((_,i)=>i!==at))===J(D0.zone[id].props.filter((_,i)=>i!==at))&&now.length===D0.zone[id].props.length+(c==='c8'?1:0));
 const a0=D0.art[old],a1=D.art[now[at][0]],k0=D0.atlas[a0[0]][3],k1=D.atlas[a1[0]][3],top=(a,k,o)=>(a[6])/k+(o?.up||0);   // 원점에서 그림 꼭대기까지의 화면 높이
 ok(id+': 크기가 옛 소품과 크게 다르지 않다(화면에서 1.5배 안)',c==='c5'?a1[3]/k1<=a0[3]/k0*1.5:c==='c6'?a1[4]/k1<=a0[4]/k0*1.5:a1[4]/k1<=a0[4]/k0*1.5&&a1[4]/k1>=a0[4]/k0/1.5&&a1[3]/k1<=a0[3]/k0*1.5,[a0.slice(3,5),a1.slice(3,5)]);
 if(c==='c5')ok(id+': 줄은 옛 조명 틀보다 화면에서 60px 넘게 더 위까지 간다(윗끝이 인형 다리 앞에서 끊겨 보이지 않게)',now[at][3]?.up>0&&top(a1,k1,now[at][3])-top(a0,k0,was[3])>=60,[top(a1,k1,now[at][3]),top(a0,k0,was[3])]);
 if(c==='c8'){const e=E.A.rowsOf(m?room(id):null)?.rows||m.rows,s=m.rows[at];ok(id+': 밑동은 크기·원점이 옛것과 같다(그림만 종이 없는 것)',a1.slice(3,7).every((v,i)=>Math.abs(v-a0[i+3])<=1),[a0.slice(3,7),a1.slice(3,7)]);ok(id+': 종이는 밑동보다 앞에 그려지고 앞 모서리는 밑동과 같다(영웅이 앞에 서면 영웅이 위)',q.bx+q.by>s.bx+s.by&&J(q.front)===J(s.front),[q.bx+q.by,s.bx+s.by,q.front,s.front]);
  const X=(p,x)=>(p.gx-p.gy)*34+x,Y=p=>(p.gx+p.gy)*17-p.up,l=X(q,-q.left),r=X(q,q.right);ok(id+': 종이는 밑동 뿌리 위에 놓인다(그림 안)',l>X(s,-s.left)&&r<X(s,s.right)&&Y(q)+q.base<Y(s)+s.base,[l,r,X(s,-s.left),X(s,s.right)]);}
 const feet=(D.art[q.r1620][7]||[]).map(f=>[q.gx+f[0],q.gy+f[1],q.gx+f[2],q.gy+f[3]]),floor=new Set(L.floorCells.map(c=>c[0]+','+c[1])),on=(x,y)=>floor.has(Math.floor(x)+','+Math.floor(y))&&!W.wall(L,x,y,.02),stand=c==='c6'||c==='c7';
 ok(id+': 서 있는 것만 발밑이 있다',stand?feet.length>0:!feet.length);
 const corners=feet.flatMap(b=>[[b[0]+.04,b[1]+.04],[b[2]-.04,b[1]+.04],[b[0]+.04,b[3]-.04],[b[2]-.04,b[3]-.04],[(b[0]+b[2])/2,(b[1]+b[3])/2]]);ok(id+': 벽에 끼거나 바닥 밖에 있지 않다',corners.every(a=>on(...a)),corners.filter(a=>!on(...a)));
 const others=m.rows.filter(o=>o!==q&&!o.up&&!o.wall&&o.r1620!=='wire').flatMap(o=>(D.art[o.r1620]?.[7]||[]).map(f=>o.flip?[f[1],f[0],f[3],f[2]]:f).map(f=>[o.r1620,o.gx+f[0],o.gy+f[1],o.gx+f[2],o.gy+f[3]])),lap=others.filter(o=>feet.some(b=>Math.min(b[2],o[3])-Math.max(b[0],o[1])>.12&&Math.min(b[3],o[4])-Math.max(b[1],o[2])>.12));
 ok(id+': 다른 소품과 겹치지 않는다',!lap.length,lap);
 const hit=(x,y,r)=>W.wall(L,x,y,r)||m.boxes.some(b=>x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r),M=[...W.marks(id,L),...W.chests(id,L,hit)],over=M.filter(k=>feet.some(b=>k.x>b[0]-k.r&&k.x<b[2]+k.r&&k.y>b[1]-k.r&&k.y<b[3]+k.r));ok(id+': 입구·출구·단서·상자 자리를 덮지 않는다',M.length>0&&!over.length,over);
 ok(id+': 서 있는 것은 발밑이 모두 막히고 원래 막힘은 그대로',(!stand||feet.every(b=>[[.1,.1],[.9,.1],[.1,.9],[.9,.9],[.5,.5]].every(([u,v])=>hit(b[0]+(b[2]-b[0])*u,b[1]+(b[3]-b[1])*v,EPS))))&&D0.zone[id].solid.every((b,i)=>J(D.zone[id].solid[i])===J(b))&&(c==='c6'||D.zone[id].solid.length===D0.zone[id].solid.length),D.zone[id].solid.length);
 // 입구에서 모든 표식까지 걸어서 닿는다 + 걷는 길 어딘가에서 소품이 움직이기 시작한다
 const Q=.25,key=(x,y)=>Math.round(x/Q)+','+Math.round(y/Q),q0=[[L.entry.x,L.entry.y]],seen=new Set([key(...q0[0])]);let near=99;for(let i=0;i<q0.length;i++){const[x,y]=q0[i];near=Math.min(near,Math.hypot(x-q.gx,y-q.gy));for(const[a,b]of[[Q,0],[-Q,0],[0,Q],[0,-Q]]){const k=key(x+a,y+b);if(!seen.has(k)&&!hit(x+a,y+b,.29)){seen.add(k);q0.push([x+a,y+b]);}}}
 const got=k=>{for(let dx=-1;dx<=1;dx+=Q)for(let dy=-1;dy<=1;dy+=Q)if(seen.has(key(k.x+dx,k.y+dy)))return true;return false;};ok(id+': 입구에서 모든 표식에 걸어서 닿는다',M.every(got),M.filter(k=>!got(k)));ok(id+': 다가가면 움직이기 시작하는 거리 안까지 걸어갈 수 있다',near<=q.near-.8,[near,q.near]);}
{const extra=[...W.zones.keys()].filter(id=>!WANT[id]&&(D.zone[id]?.props||[]).some(q=>/^sc_/.test(q?.[0]||'')));ok('다른 방에는 놓지 않는다',!extra.length,extra);ok('다른 방의 자료는 글자 하나까지 그대로',Object.keys(D0.zone).filter(id=>!WANT[id]).every(id=>J(D.zone[id])===J(D0.zone[id])));}

console.log('③ 움직임: 한 번만, 되감기 없음');
for(const[id,[c]]of Object.entries(WANT)){const K=CELLS[c],Z=K.length-1,play=(o={})=>{const e=make(null,{ready:()=>true,...o}),{r,p}=mine(e,id),q=p.find(p=>p.once);if(!q)return null;const draw=(t,x,y)=>{e.sb.time=t;e.sb.player.x=x;e.sb.player.y=y;e.sb.cam={x:q.gx,y:q.gy};e.sb.room=r;e.log.frames.length=0;e.sb.drawProp(q);const f=e.log.frames[0];e.last=f;return f?q.once.findIndex(c=>c.frame.assetFrame.sourceRect.join()===f.rect.join()):-1;};return{e,q,draw,far:[q.gx+q.near+1,q.gy],near:[q.gx+1,q.gy+1]};};
 const a=play();ok('멀리 있으면 첫 칸 그대로',!!a&&[0,1,5,60].every(t=>a.draw(t,...a.far)===0));
 if(a){const seq=[];for(let t=60;t<=64;t+=.01)seq.push(a.draw(t,...a.near));ok('다가가면 칸을 차례로 지난다(건너뛰거나 되돌지 않는다)',[...new Set(seq)].join()===K.map((_,i)=>i).join()&&seq.every((v,i)=>!i||v>=seq[i-1]),seq);const span=seq.indexOf(Z)*.01;ok('끝까지 1~2.5초',span>=1&&span<=2.5,span);
  ok('끝난 뒤 멀어졌다가 다시 와도 마지막 칸',a.draw(70,...a.far)===Z&&a.draw(90,...a.near)===Z);ok('시계가 되돌아가도(새로 시작) 마지막 칸',a.draw(1,...a.near)===Z);
  const hold=K.map((_,i)=>seq.filter(v=>v===i).length*.01);if(FAST[c])ok('떨어지고 도는 칸은 짧게(.1~.21초) 지나간다',FAST[c].every(k=>{const h=hold[K.indexOf(k)];return h>=.1&&h<=.21;}),hold);ok('멎기 전 첫 모습은 알아볼 만큼(.25초 넘게) 머문다',hold[0]>=.25,hold[0]);
  // 무게: 끝 칸에 닿은 뒤 잠깐(.5초 안) 1~2.5px 흔들리고 정확히 제자리에 멎는다
  const j=play(),X=[];let x0;for(let t=20;t<=24;t+=.02){const i=j.draw(t,...j.near),x=j.e.last.x;x0??=x;X.push([t,i,x-x0,j.e.last.y]);}const land=X.find(v=>v[1]===Z)[0],big=Math.max(...X.map(v=>Math.abs(v[2])));if(JOLT.includes(c))ok('멎는 순간 1~2.5px 흔들린다',big>=.8&&big<=2.5&&X.every(v=>v[1]===Z||v[2]===0),big);else ok('종이와 식탁은 흔들리지 않는다',big===0,big);ok('.5초 뒤에는 정확히 제자리',X.filter(v=>v[0]>land+.5).every(v=>v[2]===0)&&X.every(v=>v[3]===X[0][3]));
  const m=play({base:{settings:{reducedMotion:true}}});m.draw(5,...m.near);const mx=m.e.last.x;ok("'움직임 줄이기'면 흔들리지 않는다",[5.02,5.05,5.1,5.2].every(t=>{m.draw(t,...m.near);return m.e.last.x===mx;}));
  const b=play();b.draw(5,...b.near);ok('도중에 멀어져도 하던 움직임은 끝까지',b.draw(5.6,...b.far)>0&&b.draw(9,...b.far)===Z);
  const s=play({base:{settings:{reducedMotion:true}}});ok("'움직임 줄이기'면 중간 칸 없이 바로 끝 칸",s.draw(5,...s.far)===0&&s.draw(5.1,...s.near)===Z);
  const w=play({ready:()=>false});ok('그림이 아직이어도 멈추지 않는다',w.draw(5,...w.near)>=-1&&w.e.A.inspect().stats.errors===0,w.e.A.inspect().lastError);
  const o=play();const boxes=JSON.stringify(o.e.A.rowsOf(o.e.sb.room||room(id)).boxes);o.draw(5,...o.near);o.draw(9,...o.near);ok('움직임이 막힘·저장을 바꾸지 않는다',JSON.stringify(o.e.A.rowsOf(room(id)).boxes)===boxes);}}

console.log('④ 그림');
{const q=JSON.stringify({art:Object.fromEntries(Object.entries(D.art).filter(([k])=>/^sc_/.test(k))),file:path.join(RT,SHEET),size:D.atlas.scene18?.slice(1,3),cells:CELLS});let R={};try{R=JSON.parse(cp.execFileSync('python3',[path.join(__dirname,'frame-check.py')],{input:q}).toString());}catch(e){ok('그림 재기가 돈다',false,String(e).slice(0,300));}
 const L=Object.entries(R.art||{});ok('스무 칸(움직이는 열아홉 + 종이 없는 밑동)이 모두 있고 자료의 크기가 그림과 같다',L.length===20&&R.sizeOk===true,[L.length,R.size]);/* 조명 틀은 권고대로 줄과 바닥 빛 자리가 늘어 칸이 커졌다 → 몫 대신 채운 넓이로, 첫 판 칸(220×382)의 12% 를 그대로 요구한다 */const full=([k,v])=>/^sc_c5_/.test(k)?v.fill*D.art[k][3]*D.art[k][4]>.12*220*382:v.fill>.12;ok('칸이 비거나 옆 칸을 물지 않는다',L.length>0&&L.every(e=>full(e)&&e[1].edge===0),L.filter(e=>!(full(e)&&e[1].edge===0)));
 ok('흰 테가 없다',L.length>0&&L.every(([,v])=>v.halo<=.12),L.filter(([,v])=>v.halo>.12).map(([k,v])=>[k,v.halo]));ok('떠 있는 찌꺼기가 없다(끊긴 고리 조각 여섯·끊긴 줄 둘·따로 선 의자 하나까지)',L.length>0&&L.every(([k,v])=>v.bits<=(/c7_3$/.test(k)?6:/c5_|c7_2/.test(k)?2:/c6_/.test(k)?1:0)),L.map(([k,v])=>[k,v.bits]));
 for(const c of Object.keys(CELLS)){const d=(R.diff||{})[c]||[];ok(c+': 이웃한 칸이 서로 다르고 첫 칸과 끝 칸이 눈에 띄게 다르다',d.length===CELLS[c].length&&d.slice(0,-1).every(v=>v>40)&&d.at(-1)>(c==='c6'?400:900),d);}
 // 심사 권고 셋(2026-12-31, QA): 줄 윗끝·켜진 등 밑의 빛·일어선 종이 밑의 그늘
 const g=R.rig||{},K5=CELLS.c5,A5=D.art.sc_c5_0||[],o5=(D.zone['sz115-RE-3'].props[27]||[])[3]||{};ok('조명 틀: 줄은 위로 갈수록 옅어져 사라진다',K5.every(k=>g[k]&&g[k].top[0]<=30&&g[k].top[0]<=g[k].top[1]&&g[k].top[1]<g[k].top[2]&&g[k].top[3]>180),K5.map(k=>g[k]?.top));
 ok('조명 틀: 매달린 높이는 그대로(첫 칸의 맨 아래가 바닥에서 88px, 3px 안)',!!g[0]&&Math.abs(o5.up+(A5[6]-g[0].low)/2-88)<=3,g[0]&&o5.up+(A5[6]-g[0].low)/2);
 ok('조명 틀: 끝 등이 켜진 칸에서만 바닥에 옅은 빛이 있다(흔들리는 칸은 있고, 꺼진 칸은 없다)',!!g[3]&&g[3].pool>5000&&g['2b'].pool>3000&&['0','1','2'].every(k=>g[k].pool===0)&&K5.every(k=>g[k].other===0),K5.map(k=>[k,g[k]?.pool,g[k]?.other]));
 const u=R.under||{};ok('식탁 그림: 종이 밑에 짧은 그늘이 있고, 일어선 칸이 더 짙다',CELLS.c8.every(k=>u[k]>0)&&['1','2','3'].every(k=>u[k]>250),u);
 const a=D.art;ok('한 소품의 칸은 크기와 원점이 모두 같다(튀지 않는다)',Object.keys(CELLS).every(c=>{const S=CELLS[c].map(k=>a['sc_'+c+'_'+k]);return S.every(Boolean)&&new Set(S.map(v=>v.slice(3,7).join())).size===1;}));}

console.log('⑤ 끄기·깨진 값');
{const off=make('{"on":false}').sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,brk=make('{깨짐').sb.__STORYWORLD_SAMONG_SET_DATA_R1620__;ok('끄면 원래 방 그대로',!!mod()&&J(off.zone)===J(D0.zone)&&!off.atlas.scene18);ok('저장값이 깨져도 켠 채로 연다',!!mod()&&Object.keys(WANT).every(id=>J(brk.zone[id])===J(D.zone[id])));
 const e=make();e.A.register({zone:{}});e.A.register({zone:{}});ok('꾸러미를 거듭 받아도 한 번만 놓는다',Object.entries(WANT).every(([id,[c]])=>mine(e,id).p.length===(c==='c8'?2:1)&&J(e.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__.zone[id].solid)===J(D.zone[id].solid)));ok('옛 소품이 없는 방은 건드리지 않는다',(()=>{try{const D={atlas:{},art:{},zone:{'sz115-RF-3':{props:[['x',1,1]],solid:[]}}};mod().apply(D);return J(D.zone)===J({'sz115-RF-3':{props:[['x',1,1]],solid:[]}});}catch(_){return false;}})());ok('빈 자료에도 멈추지 않는다',(()=>{try{const D={atlas:{},art:{},zone:{}};mod().apply(D);return !Object.keys(D.zone).length;}catch(_){return false;}})());}
console.log(bad?`실패 ${bad}/${n}`:`통과 ${n}/${n}`);process.exit(bad?1:0);
