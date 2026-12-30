// R3617 사몽역행 장면 소품 넷(만찬 상석·저울·열린 황금 금고·무인 포탑) — CPU 검사(화면 검증 아님, GPU·실기기·자연 플레이 미검증).
//  영웅이 다가가면 칸(K1→K4, 심사 권고 뒤 떨어지고 도는 사이 칸을 더함)을 한 번만 재생하고 끝 칸에 멎는다. 자리·막힘·길은 실제 구역 지형으로 잰다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process'),crypto=require('crypto');
const{ROOT,SRC,RT,rd,world,engine}=require('../r1620/lib.cjs'),FILE='samong-scene-props-r3617.js',SHEET='assets/r3617/scene17.webp',KEY='storyworld.r3617.scene',MUTE=process.env.VERBOSE!=='1';
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,700)));};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),html=rd(path.join(RT,'index.html')),tag=f=>html.indexOf('<script src="./'+f+'"></script>');
function mod(pref=null){const sb={console,localStorage:{getItem:k=>k===KEY?pref:null,setItem(){}}};sb.window=sb;vm.createContext(sb);try{const s=rd(path.join(SRC,FILE));if(s)vm.runInContext(s,sb,{filename:FILE});}catch(e){sb.__err=String(e);}return sb.__STORYWORLD_SAMONG_SCENE_R3617__||null;}
const seats=(()=>{const sb={};sb.window=sb;vm.createContext(sb);vm.runInContext(rd(path.join(SRC,'samong-seats-r2760.js')),sb);return sb.__STORYWORLD_SET_PACKS_R1620__[0];})();
const make=(pref=null,o={})=>{const E=engine({...o,base:{__STORYWORLD_SAMONG_SCENE_R3617__:mod(pref),...(o.base||{})}});E.A.register(JSON.parse(JSON.stringify(seats)));return E;};
const WANT={'sz115-RB-4':'c1','sz115-RB-6':'c1','sz115-RC-3':'c2','sz115-RC-5':'c3','sz115-RC-6':'c3','sz115-RE-1':'c4','sz115-RE-3':'c4'};
const CELLS={c1:['0','1','2','3'],c2:['0','1','1b','2','3'],c3:['0','1','2','3g','3'],c4:['0','0b','0c','1','2','3']},FAST={c2:['1b','2'],c3:['2','3g'],c4:['0b','0c']},JOLT=['c2','c3','c4'];
const W=world(),E=make(),P0=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,D0=P0.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,room=id=>{const L=W.layoutOf(id);return{id,layer:'DREAM',props:[],exploration:L,samongR103:L.samongR103,samongR115:{zone:id}};};
const mine=(e,id,r=room(id))=>({r,m:e.A.rowsOf(r),p:(e.A.rowsOf(r)?.rows||[]).filter(p=>/^sc_/.test(p.r1620))});

console.log('① 배포 연결');
{const s=rd(path.join(SRC,FILE)),man=JSON.parse(rd(path.join(ROOT,'r96/runtime-manifest.json'))),h=new Map(man.files.map(f=>[f.path,f.sha256])),f=path.join(RT,SHEET);
 ok('배포 사본·목록 해시·태그(꾸밈 틀보다 앞)',!!s&&rd(path.join(RT,FILE))===s&&h.get(FILE)===sha(Buffer.from(s))&&tag(FILE)>0&&tag(FILE)<tag('samong-set-r1620.js'));
 ok('묶음 그림이 목록에 있고 해시가 같으며 400KB 이하',fs.existsSync(f)&&h.get(SHEET)===sha(fs.readFileSync(f))&&fs.statSync(f).size<=400*1024);
 ok('공개 검증 목록·CI 검사 줄',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'")&&rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3617/r3617-cpu-check.cjs'));}

console.log('② 자리');
for(const[id,c]of Object.entries(WANT)){const{m,p}=mine(E,id),L=W.layoutOf(id),q=p[0];ok(id+': '+c+' 하나가 놓이고 제 칸을 차례대로 가진다',p.length===1&&q.r1620==='sc_'+c+'_0'&&q.once?.length===CELLS[c].length&&q.once.every((o,i)=>o.frame.assetFrame.sourceRect.join()===(D.art['sc_'+c+'_'+CELLS[c][i]]||[]).slice(1,5).join()),p.map(p=>[p.r1620,p.once?.length]));if(!q)continue;
 const feet=(D.art[q.r1620][7]||[]).map(f=>[q.gx+f[0],q.gy+f[1],q.gx+f[2],q.gy+f[3]]),floor=new Set(L.floorCells.map(c=>c[0]+','+c[1])),on=(x,y)=>floor.has(Math.floor(x)+','+Math.floor(y))&&!W.wall(L,x,y,.02);
 const corners=feet.flatMap(b=>[[b[0]+.04,b[1]+.04],[b[2]-.04,b[1]+.04],[b[0]+.04,b[3]-.04],[b[2]-.04,b[3]-.04],[(b[0]+b[2])/2,(b[1]+b[3])/2]]);ok(id+': 벽에 끼거나 바닥 밖에 있지 않다',corners.length>0&&corners.every(a=>on(...a)),corners.filter(a=>!on(...a)));
 const others=m.rows.filter(o=>o!==q&&!o.up&&!o.wall&&o.r1620!=='wire').flatMap(o=>(D.art[o.r1620]?.[7]||[]).map(f=>o.flip?[f[1],f[0],f[3],f[2]]:f).map(f=>[o.r1620,o.gx+f[0],o.gy+f[1],o.gx+f[2],o.gy+f[3]])),lap=q.up?[]:others.filter(o=>feet.some(b=>Math.min(b[2],o[3])-Math.max(b[0],o[1])>.12&&Math.min(b[3],o[4])-Math.max(b[1],o[2])>.12));
 ok(id+': 다른 소품과 겹치지 않는다',!lap.length,lap);
 const hit=(x,y,r)=>W.wall(L,x,y,r)||m.boxes.some(b=>x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r),M=[...W.marks(id,L),...W.chests(id,L,hit)],over=q.up?[]:M.filter(k=>feet.some(b=>k.x>b[0]-k.r&&k.x<b[2]+k.r&&k.y>b[1]-k.r&&k.y<b[3]+k.r));ok(id+': 입구·출구·단서·상자 자리를 덮지 않는다',M.length>0&&!over.length,over);
 ok(id+': 서 있는 것은 막히고(지붕 위의 것은 막지 않는다) 원래 막힘은 그대로',(q.up?m.boxes.length===mine(P0,id).m.boxes.length:hit(q.gx+(c==='c1'?.3:0),q.gy,0)&&m.boxes.length>D0.zone[id].solid.length-1)&&D0.zone[id].solid.every(b=>D.zone[id].solid.some(x=>JSON.stringify(x)===JSON.stringify(b))));
 // 입구에서 모든 표식까지 걸어서 닿는다 + 걷는 길 어딘가에서 소품이 움직이기 시작한다
 const Q=.25,key=(x,y)=>Math.round(x/Q)+','+Math.round(y/Q),q0=[[L.entry.x,L.entry.y]],seen=new Set([key(...q0[0])]);let near=99;for(let i=0;i<q0.length;i++){const[x,y]=q0[i];near=Math.min(near,Math.hypot(x-q.gx,y-q.gy));for(const[a,b]of[[Q,0],[-Q,0],[0,Q],[0,-Q]]){const k=key(x+a,y+b);if(!seen.has(k)&&!hit(x+a,y+b,.29)){seen.add(k);q0.push([x+a,y+b]);}}}
 const got=k=>{for(let dx=-1;dx<=1;dx+=Q)for(let dy=-1;dy<=1;dy+=Q)if(seen.has(key(k.x+dx,k.y+dy)))return true;return false;};ok(id+': 입구에서 모든 표식에 걸어서 닿는다',M.every(got),M.filter(k=>!got(k)));ok(id+': 다가가면 움직이기 시작하는 거리 안까지 걸어갈 수 있다',near<=q.near-.8,[near,q.near]);}
{const extra=[...W.zones.keys()].filter(id=>!WANT[id]&&(D.zone[id]?.props||[]).some(q=>/^sc_/.test(q?.[0]||'')));ok('다른 방에는 놓지 않는다',!extra.length,extra);ok('원래 소품의 차례(자리 표가 번호로 가리킨다)는 그대로',Object.keys(WANT).every(id=>JSON.stringify(D.zone[id].props.slice(0,D0.zone[id].props.length))===JSON.stringify(D0.zone[id].props)));}

console.log('③ 움직임: 한 번만, 되감기 없음');
for(const[id,c]of Object.entries(WANT)){const K=CELLS[c],Z=K.length-1,play=(o={})=>{const e=make(null,{ready:()=>true,...o}),{r,p}=mine(e,id),q=p[0];if(!q)return null;const draw=(t,x,y)=>{e.sb.time=t;e.sb.player.x=x;e.sb.player.y=y;e.sb.cam={x:q.gx,y:q.gy};e.sb.room=r;e.log.frames.length=0;e.sb.drawProp(q);const f=e.log.frames[0];e.last=f;return f?q.once.findIndex(c=>c.frame.assetFrame.sourceRect.join()===f.rect.join()):-1;};return{e,q,draw,far:[q.gx+q.near+1,q.gy],near:[q.gx+1,q.gy+1]};};
 const a=play();ok('멀리 있으면 첫 칸 그대로',!!a&&[0,1,5,60].every(t=>a.draw(t,...a.far)===0));
 if(a){const seq=[];for(let t=60;t<=64;t+=.01)seq.push(a.draw(t,...a.near));ok('다가가면 칸을 차례로 지난다(건너뛰거나 되돌지 않는다)',[...new Set(seq)].join()===K.map((_,i)=>i).join()&&seq.every((v,i)=>!i||v>=seq[i-1]),seq);const span=seq.indexOf(Z)*.01;ok('끝까지 1~2.5초',span>=1&&span<=2.5,span);
  ok('끝난 뒤 멀어졌다가 다시 와도 마지막 칸',a.draw(70,...a.far)===Z&&a.draw(90,...a.near)===Z);ok('시계가 되돌아가도(새로 시작) 마지막 칸',a.draw(1,...a.near)===Z);
  const hold=K.map((_,i)=>seq.filter(v=>v===i).length*.01);if(FAST[c])ok('떨어지고 도는 칸은 짧게(.1~.21초) 지나간다',FAST[c].every(k=>{const h=hold[K.indexOf(k)];return h>=.1&&h<=.21;}),hold);ok('멎기 전 첫 모습은 알아볼 만큼(.25초 넘게) 머문다',hold[0]>=.25,hold[0]);
  // 무게: 끝 칸에 닿은 뒤 잠깐(.5초 안) 1~2.5px 흔들리고 정확히 제자리에 멎는다
  const j=play(),X=[];let x0;for(let t=20;t<=24;t+=.02){const i=j.draw(t,...j.near),x=j.e.last.x;x0??=x;X.push([t,i,x-x0,j.e.last.y]);}const land=X.find(v=>v[1]===Z)[0],big=Math.max(...X.map(v=>Math.abs(v[2])));if(JOLT.includes(c))ok('멎는 순간 1~2.5px 흔들린다',big>=.8&&big<=2.5&&X.every(v=>v[1]===Z||v[2]===0),big);else ok('종이는 흔들리지 않는다',big===0,big);ok('.5초 뒤에는 정확히 제자리',X.filter(v=>v[0]>land+.5).every(v=>v[2]===0)&&X.every(v=>v[3]===X[0][3]));
  const m=play({base:{settings:{reducedMotion:true}}});m.draw(5,...m.near);const mx=m.e.last.x;ok("'움직임 줄이기'면 흔들리지 않는다",[5.02,5.05,5.1,5.2].every(t=>{m.draw(t,...m.near);return m.e.last.x===mx;}));
  const b=play();b.draw(5,...b.near);ok('도중에 멀어져도 하던 움직임은 끝까지',b.draw(5.6,...b.far)>0&&b.draw(9,...b.far)===Z);
  const s=play({base:{settings:{reducedMotion:true}}});ok("'움직임 줄이기'면 중간 칸 없이 바로 끝 칸",s.draw(5,...s.far)===0&&s.draw(5.1,...s.near)===Z);
  const w=play({ready:()=>false});ok('그림이 아직이어도 멈추지 않는다',w.draw(5,...w.near)>=-1&&w.e.A.inspect().stats.errors===0,w.e.A.inspect().lastError);
  const o=play();const boxes=JSON.stringify(o.e.A.rowsOf(o.e.sb.room||room(id)).boxes);o.draw(5,...o.near);o.draw(9,...o.near);ok('움직임이 막힘·저장을 바꾸지 않는다',JSON.stringify(o.e.A.rowsOf(room(id)).boxes)===boxes);}}

console.log('④ 그림');
{const q=JSON.stringify({art:Object.fromEntries(Object.entries(D.art).filter(([k])=>/^sc_/.test(k))),file:path.join(RT,SHEET),size:D.atlas.scene17?.slice(1,3)});let R={};try{R=JSON.parse(cp.execFileSync('python3',[path.join(__dirname,'frame-check.py')],{input:q}).toString());}catch(e){ok('그림 재기가 돈다',false,String(e).slice(0,300));}
 const L=Object.entries(R.art||{});ok('스무 칸이 모두 있고 자료의 크기가 그림과 같다',L.length===20&&R.sizeOk===true,[L.length,R.size]);ok('칸이 비거나 옆 칸을 물지 않는다',L.length>0&&L.every(([,v])=>v.fill>.12&&v.edge===0),L.filter(([,v])=>!(v.fill>.12&&v.edge===0)));
 ok('흰 테가 없다',L.length>0&&L.every(([,v])=>v.halo<=.12),L.filter(([,v])=>v.halo>.12).map(([k,v])=>[k,v.halo]));ok('떠 있는 찌꺼기가 없다(부러진 뒤 칸의 파편은 여섯까지)',L.length>0&&L.every(([k,v])=>v.bits<=(/_(1b|2|3g|3)$/.test(k)?6:1)),L.map(([k,v])=>[k,v.bits]));
 for(const c of['c1','c2','c3','c4']){const d=(R.diff||{})[c]||[];ok(c+': 이웃한 칸이 서로 다르고 첫 칸과 끝 칸이 눈에 띄게 다르다',d.length===4&&d.slice(0,3).every(v=>v>40)&&d[3]>(c==='c1'?250:900),d);}
 const a=D.art;ok('한 소품의 칸은 크기와 원점이 모두 같다(튀지 않는다)',Object.keys(CELLS).every(c=>{const S=CELLS[c].map(k=>a['sc_'+c+'_'+k]);return S.every(Boolean)&&new Set(S.map(v=>v.slice(3,7).join())).size===1;}));const g=R.glint||{};ok('유리가 깨지는 칸은 끝 칸보다 잠깐 반짝인다',g.more>100&&g.more<2500&&g.less<60,g);}

console.log('⑤ 끄기·깨진 값');
{const off=make('{"on":false}').sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,brk=make('{깨짐').sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,J=JSON.stringify;ok('끄면 원래 방 그대로',!!mod()&&J(off.zone)===J(D0.zone)&&!off.atlas.scene17);ok('저장값이 깨져도 켠 채로 연다',!!mod()&&Object.keys(WANT).every(id=>J(brk.zone[id])===J(D.zone[id])));
 const e=make();e.A.register({zone:{}});e.A.register({zone:{}});ok('꾸러미를 거듭 받아도 한 번만 놓는다',mine(e,'sz115-RC-3').p.length===1);ok('빈 자료에도 멈추지 않는다',(()=>{try{const D={atlas:{},art:{},zone:{}};mod().apply(D);return !Object.keys(D.zone).length;}catch(_){return false;}})());}
console.log(bad?`실패 ${bad}/${n}`:`통과 ${n}/${n}`);process.exit(bad?1:0);
