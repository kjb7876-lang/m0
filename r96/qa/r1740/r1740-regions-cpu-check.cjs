// R1740 본편 지역 꾸밈 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  사용자 2026-12-23 "모든맵 … 서사와안맞는 맵시대상과상황에 안맞는조형물및 맵 그리고 맵중복사용등 이미지부분 퀄리티업", "자산들마다 각 객체는 깔끔해야함".
//  지역마다: ① 제 바닥·벽(다른 지역과 같은 그림 없음) ② 그 장면의 물건 ③ 물건이 바닥 위·뒷벽에 ④ 문·입구·집결·보스·싸움 자리를 비우고 ⑤ 모든 자리에 폭 2.4칸 길이 이어짐 ⑥ 남발하지도 비지도 않음 ⑦ 옛 일반 소품은 쓰지 않는다
'use strict';
const fs=require('fs'),path=require('path');
const {R,ROOT,src,packs,engine,cellSet,walk}=require('./lib.cjs');
const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,600)));};
const read=f=>{try{return fs.readFileSync(path.join(ROOT,f),'utf8');}catch(_){return '';}};
//  지역 → 서사 최종본 그 장면에 있어야 할 물건
const WANT={
 cult01:[['p_sleeper','잠든 신도'],['p_loom','신경을 짜는 틀'],['p_nervespire','신경 기둥']],cult02:[['p_tank','배양조'],['p_flesh','배양된 살'],['p_names','지워진 이름표'],['p_giant','구덩이의 거인']],
 cult05:[['p_win_day','노을 창'],['p_win_night','눈 내리는 밤 창'],['p_seam','두 현실의 이음매'],['p_council','회의 탁자']],cult06:[['p_circuit','사이비 회로'],['p_cocoon','풀려나는 사람'],['p_plan','두 갈래 작전판'],['p_faces','구해야 할 얼굴들']],
 cult03:[['p_triad','삼중자아 수확기'],['p_barrier','금빛 장벽'],['p_harvester','수확 장치']],cult04:[['p_altarflip','뒤집힌 제단'],['p_link','이어진 두 사람'],['p_unioncore','합일 코어'],['p_nervespire','신경 기둥']],
 village:[['p_clearcore','맑아진 코어'],['p_islet_sea','바다의 몽세'],['p_islet_snow','눈의 몽세'],['p_islet_garden','꽃의 몽세'],['p_islet_town','도시의 몽세'],['p_ownsign','빈 표지판'],['p_namepost','이름을 되찾은 문패']],
 murder01:[['w_signal','파란불 신호등'],['w_car','은회색 승용차'],['w_umbrella','접힌 우산'],['w_stop','버스 정류장']],murder02:[['n_desk','열쇠 걸린 프런트'],['n_cctv','보안실 화면'],['n_sign','7층 출입구 안내판'],['n_alarm','끊어진 화재경보'],['n_panel','설비실 배전반']],
 murder04:[['v_door','세대 현관문'],['v_desk','진술서 서랍 책상'],['v_mail','우편함'],['v_meter','가스 계량기']],murder03:[['r_loop','도는 고리'],['r_rail','휜 난간'],['r_head','옥상 출입구'],['w_signal','파란불 신호등']],
 hando01:[['c_gate','두 성을 꿰맨 성문'],['c_seats','두 주인의 자리'],['c_plan','두 성의 작전판'],['c_core','두 사람의 공동 코어'],['c_winw','밤하늘 창'],['c_wink','붉은 새벽 창'],['v_knight','창기사 석상'],['k_jang','장승']],hando02:[['c_gateb','봉인된 부서진 성문'],['c_ped','코어를 빼앗긴 빈 받침'],['c_seal','봉인 돌기둥'],['c_tower','무너진 두 탑'],['c_barr','급히 쌓은 방벽'],['c_rubw','서양 성의 돌더미'],['c_rubk','우리 성의 지붕 더미']],
 hando03:[['c_corech','사슬에 묶인 코어'],['c_rack3','셋째 자리가 빈 창걸이'],['c_twin','쌍둥이 기사의 깃발'],['c_seats','나란한 두 자리']],restHando:[['g_ledger','검은 줄이 그어진 입단 기록'],['g_cups','세 번째 물컵'],['g_monitor','처음으로 돌아간 화면'],['g_shelf','기록 책장'],['g_loop','꼬리를 문 사건 기록판']],
};
(async()=>{const{createHarness}=require(path.join(R,'qa','harness.cjs')),h=createHarness({timeoutMs:300000});await h.boot();await h.start();const IDS=Object.keys(WANT);
 const LAY=JSON.parse(await h.run(`(async()=>{const out={};closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;
  for(const id of ${JSON.stringify(IDS)}){const r=getRoom(id,'STORY'),L=r.exploration,W=L.worldWardR81||{},P=p=>p&&{x:p.x,y:p.y};out[id]={planR1740:L.planR1740||null,type:L.type,floorCells:L.floorCells,entry:P(L.entry),nodes:(L.nodes||[]).map(P),doors:(L.worldR74?.doors||[]).map(d=>({id:d.id,x:d.x,y:d.y})),gather:P(W.gatherAnchor)||null,boss:P(W.bossPoints?.[0])||null,spots:[...(W.routeSpawns?.['1']||[]),...(W.routeSpawns?.['2']||[])].map(P),chests:(()=>{const q={...r,props:[...(r.props||[])],r1282Placed:null},C=window.__STORYWORLD_CORNER_CHESTS_R1282__;C.place(q);return q.props.filter(p=>p.cornerChestR1282).map(p=>({id:p.id,x:p.x,y:p.y}));})(),npc:(r.props||[]).filter(p=>p.npc||p.r75NPC||p.interactive||/chest|npc/.test(String(p.id||''))).map(p=>({id:p.id,x:p.x,y:p.y})).filter(p=>Number.isFinite(p.x+p.y))};}return JSON.stringify(out);})()`));
 const E=engine(),D=E.A.data,seen=new Map();
 for(const id of IDS){const z=D.zone[id],L=LAY[id];if(!z||!L){ok(id+' 꾸밈 자료',false);continue;}
  const m=E.A.rowsOf({id,layer:'STORY',exploration:L,props:[]});if(!m){ok(id+' 꾸밈이 제 지형에서 켜진다',false,{plan:L.planR1740});continue;}
  const cells=cellSet(L),names=m.rows.map(p=>p.r1740.split('/')[1]),has=k=>names.some(n=>n===k||n.startsWith(k+'_')),on=(x,y,d)=>{for(let j=-d;j<=d;j+=.5)for(let i=-d;i<=d;i+=.5)if(cells.has(Math.floor(x+i)+':'+Math.floor(y+j)))return true;return false;};
  const look=D.look[id];ok(id+' 제 바닥·벽 그림이 있고 다른 지역과 겹치지 않는다',look&&!seen.has(look.file)&&fs.existsSync(path.join(ROOT,'r96/runtime-text/assets/r1740/tiles/'+look.file+'.webp')),{look,same:look&&seen.get(look.file)});if(look)seen.set(look.file,id);
  ok(id+' 장면의 물건: '+WANT[id].map(w=>w[1]).join('·'),WANT[id].every(w=>has(w[0])),WANT[id].filter(w=>!has(w[0])).map(w=>w[1]));
  const pit=/(p_(giant|unioncore)|r_loop)$/;ok(id+' 물건이 바닥 위나 바로 뒤 벽에 있다(구덩이 속 큰 것은 빼고)',m.rows.every(p=>pit.test(p.r1740)||on(p.gx,p.gy,1.5)),m.rows.filter(p=>!pit.test(p.r1740)&&!on(p.gx,p.gy,1.5)).map(p=>[p.r1740,p.gx,p.gy]).slice(0,6));
  ok(id+' 막히는 자리가 벽 밖으로 비어져 나가지 않는다',m.boxes.every(b=>[[b[0]+.05,b[1]+.05],[b[2]-.05,b[1]+.05],[b[0]+.05,b[3]-.05],[b[2]-.05,b[3]-.05]].every(([x,y])=>cells.has(Math.floor(x)+':'+Math.floor(y)))),m.boxes.filter(b=>![[b[0]+.05,b[1]+.05],[b[2]-.05,b[1]+.05],[b[0]+.05,b[3]-.05],[b[2]-.05,b[3]-.05]].every(([x,y])=>cells.has(Math.floor(x)+':'+Math.floor(y)))).slice(0,4));
  const n=m.rows.length;ok(id+' 남발하지도 비지도 않는다(바닥 150칸에 하나 이상, 18칸에 하나 이하)',n>=cells.size/150&&n<=cells.size/18,{n,cells:cells.size});
  const c={};for(const k of names)c[k]=(c[k]||0)+1;const top=Math.max(...Object.values(c));ok(id+' 한 가지만 되풀이하지 않는다(한 그림이 전체의 40% 이하, 다섯 가지 이상)',top<=n*.4&&Object.keys(c).length>=5,{top:Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3),n});
  const far=(p,b)=>Math.hypot(Math.max(b[0]-p.x,0,p.x-b[2]),Math.max(b[1]-p.y,0,p.y-b[3])),bad=(ps,r)=>ps.filter(p=>p&&m.boxes.some(b=>far(p,b)<r)).map(p=>[p.id||'',p.x,p.y]);
  if(/^(murder|hando|restHando|cult|village)/.test(id)){const near=[];for(const q of L.chests)for(const p of m.rows)if(!p.up)for(const f of p.foot){const d=far(q,[p.gx+f[0],p.gy+f[1],p.gx+f[2],p.gy+f[3]]);if(d<1.7)near.push([q.id.split(':').pop(),p.r1740,+d.toFixed(2)]);}
   ok(id+' 막다른 방의 보물상자가 가구에 겹치거나 가려지지 않는다(1.7칸)',!near.length,near.slice(0,9));}
  ok(id+' 문 앞 4칸, 입구 3.5칸, 집결 4칸, 보스 4.5칸을 비운다',!bad(L.doors,4).length&&!bad([L.entry],3.5).length&&!bad([L.gather],4).length&&!bad([L.boss],4.5).length,{door:bad(L.doors,4),entry:bad([L.entry],3.5),gather:bad([L.gather],4),boss:bad([L.boss],4.5)});
  ok(id+' 싸움이 시작되는 자리 1.5칸을 비운다('+L.spots.length+'곳)',!bad(L.spots,1.5).length,bad(L.spots,1.5));
  ok(id+' 동료·상자·누를 것 1.2칸을 비운다('+L.npc.length+')',!bad(L.npc,1.2).length,bad(L.npc,1.2));
  const base=walk(cells,[],L.entry,1.2),W=walk(cells,m.boxes,L.entry,1.2),P=[...L.nodes,...L.spots,L.gather,L.boss].filter(Boolean),lost=P.filter(p=>base.at(p,2)&&!W.at(p,2));ok(id+' 물건을 놓아도 원래 닿던 '+P.length+'곳에 폭 2.4칸 길로 모두 닿는다',base.n>200&&!lost.length,{n:base.n,lost:lost.slice(0,5)});
  const T=[];for(let i=0;i<m.boxes.length;i++)for(let j=i+1;j<m.boxes.length;j++){const a=m.boxes[i],b=m.boxes[j];if(a[0]<b[2]-.02&&b[0]<a[2]-.02&&a[1]<b[3]-.02&&b[1]<a[3]-.02)T.push([a,b]);}ok(id+' 물건끼리 겹쳐 서지 않는다',!T.length,T.slice(0,2));
  ok(id+' 바닥 그림·선이 지도 안에 있다',(z.decal||[]).every(d=>d[1]<d[3]&&d[2]<d[4])&&(z.line||[]).every(l=>{for(let i=0;i<l[3].length;i+=2)if(!on(l[3][i],l[3][i+1],1))return false;return true;}));
  ok(id+' 등불은 60개 이하(그림자·빛 계산이 무거워지지 않게)',m.lamps.length<=60,m.lamps.length);}
 // 7부: 이야기에 한 번만 나오는 것과 바닥 그림, 옛 도로 표시 정리
 const Z=D.zone,pics=id=>(Z[id]?.decal||[]).map(d=>d[0].split('/').pop().replace('.webp','')),cnt=(id,k)=>(Z[id]?.props||[]).filter(q=>q[0].split('/')[1]===k).length;
 ok('은회색 승용차는 장민재의 차 한 대뿐이다(윤하람·옥상의 순환에 한 대씩, 호텔·빌라에는 없음)',cnt('murder01','w_car')===1&&cnt('murder03','w_car')===1&&!cnt('murder02','w_car')&&!cnt('murder04','w_car'),['murder01','murder02','murder04','murder03'].map(i=>cnt(i,'w_car')));
 for(const[id,L]of Object.entries({murder01:['p7-cross','p7-proof','p7-skid','p7-walk'],murder02:['p7-rug','p7-burn-a','p7-lobby','p7-serv'],murder04:['p7-cross','p7-park','p7-state','p7-jang'],murder03:['p7-loop','p7-below','p7-walkman','p7-asph']})){const h=pics(id);ok(id+' 장면의 바닥: '+L.join('·'),L.every(k=>h.includes(k)),L.filter(k=>!h.includes(k)));}
 ok('횡단보도를 새로 그린 지역은 옛 도로 표시(R1366)를 끈다',Z.murder01?.road===0&&Z.murder03?.road===0,[Z.murder01?.road,Z.murder03?.road]);
 // 6부: 성 하나가 두 몽세로 짜여 있다 — "문양이 다른 동서양의 벽돌들이 위태롭게 이음새를 맞대고", "두 창문 너머에 걸린 하늘이 서로 전혀 달랐다"
 {const z=Z.hando01,X=43,P=(z?.props||[]).map(q=>[q[0].split('/')[1],q[1],q[2]]),w=P.filter(p=>/^(v_|c_winw)/.test(p[0])),k=P.filter(p=>/^(k_|c_wink)/.test(p[0]));ok('성 안: 서쪽 반은 서양 성, 동쪽 반은 우리 성의 물건만 선다',w.length>=15&&k.length>=15&&w.every(p=>p[1]<=X+.6)&&k.every(p=>p[1]>=X-.6),{w:w.length,k:k.length,bad:[...w.filter(p=>p[1]>X+.6),...k.filter(p=>p[1]<X-.6)].slice(0,6)});
  const c=LAY.hando01?cellSet(LAY.hando01):new Set(),E6=(z?.decal||[]).filter(d=>/p6-jeon/.test(d[0])),miss=[...c].map(q=>q.split(':').map(Number)).filter(([x,y])=>x>=X&&!E6.some(d=>x>=d[1]-.01&&x+1<=d[3]+.01&&y>=d[2]-.01&&y+1<=d[4]+.01)),over=E6.filter(d=>d[1]<X-.01);
  ok('성 안: 동쪽 바닥은 빈틈없이 전돌이고, 서쪽으로 넘어오지 않는다(이웃한 판끼리 무늬가 이어진다)',c.size>0&&E6.length>0&&!miss.length&&!over.length&&E6.every(d=>d[5]?.grid>0),{miss:miss.length,over:over.length});
  const S6=(z?.decal||[]).filter(d=>/p6-seam/.test(d[0])),un=[...c].map(q=>q.split(':').map(Number)).filter(([x,y])=>x===X&&c.has((X-1)+':'+y)&&!S6.some(d=>Math.abs((d[1]+d[3])/2-X)<.6&&y>=d[2]-.6&&y+1<=d[4]+.6));ok('성 안: 두 바닥이 만나는 줄은 모두 붉은 실로 꿰맸다',S6.length>=3&&!un.length,un.slice(0,5));}
 {const kind=JSON.parse(await h.run(`JSON.stringify(Object.fromEntries(${JSON.stringify(IDS)}.map(id=>[id,window.__STORYWORLD_CAVE_R204__.zoneKind(id)])))`)),out=['village'];/* 바깥 길은 유기 지형 그대로 */
  ok('건물 안·성안은 동굴 절벽(R204)이 아니라 제 벽과 바닥이 보인다(성 세 지역 포함)',IDS.filter(i=>!out.includes(i)).every(i=>kind[i]),IDS.filter(i=>!out.includes(i)&&!kind[i]));}
 for(const[id,L]of Object.entries({hando01:['p6-seam','p6-west','p6-east','p6-sky-w','p6-sky-k','p6-carpet','p6-mat'],hando02:['p6-seal','p6-cut','p6-sky-w','p6-sky-k','p6-burn-a'],hando03:['p6-twin','p6-sky-w','p6-sky-k','p6-west','p6-east'],restHando:['p6-record']})){const h=pics(id);ok(id+' 장면의 바닥: '+L.join('·'),L.every(k=>h.includes(k)),L.filter(k=>!h.includes(k)));}
 ok('두 하늘은 제 색 그대로 보인다(수묵이 푸른 밤하늘을 잿빛으로 만들지 않게)',['hando01','hando02','hando03'].every(i=>(Z[i]?.decal||[]).filter(d=>/p6-sky/.test(d[0])).every(d=>d[5]?.raw===1)&&pics(i).some(k=>/p6-sky/.test(k))));
 ok('공동 코어는 이야기대로 옮겨 간다: 빼앗기기 전에는 받침 위에, 함락된 성에는 빈 받침만, 우두머리 방에는 사슬에 묶여',cnt('hando01','c_core')===1&&!cnt('hando01','c_ped')&&!cnt('hando02','c_core')&&!cnt('hando02','c_corech')&&cnt('hando02','c_ped')===1&&cnt('hando03','c_corech')===1&&!cnt('hando03','c_core')&&cnt('hando01','c_seats')===1&&cnt('hando03','c_seats')===1,['c_core','c_ped','c_corech','c_seats'].map(k=>['hando01','hando02','hando03'].map(i=>cnt(i,k))));
 const all=IDS.filter(i=>D.zone[i]);ok('지역마다 물건 짜임이 다르다(가장 많은 세 가지가 같은 두 지역이 없다)',(()=>{const s=new Set();for(const id of all){const c={};for(const q of D.zone[id].props){const k=q[0].split('/')[1];c[k]=(c[k]||0)+1;}const k=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>e[0]).sort().join();if(s.has(k))return false;s.add(k);}return all.length===IDS.length;})());
 ok('꾸밈 틀 오류 없음',E.A.inspect().stats.errors===0,E.A.inspect().lastError);ok('배포 연결: CI 줄',read('.github/workflows/pages.yml').includes('r96/qa/r1740/r1740-regions-cpu-check.cjs'));
 const f=rows.filter(x=>!x).length;console.log(`R1740 regions cpu: ${rows.length-f}/${rows.length} passed`);process.exit(f?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
