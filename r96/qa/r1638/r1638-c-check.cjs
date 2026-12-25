// R1638(갈래 c) 사몽 S-05·S-06·S-07 의 광장(B)·정화의 코어 길(D)·호위 길(G) 아홉 구역 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 함께 본다. 여기서는 '아홉 곳이 서로 다른 곳으로 보이는가', '그 장의 정본에 나온 장면이 실제로 놓였는가', '코어가 흐르는 길과 싸움터가 비었는가'를 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1638-c.js',N=['S-05-B','S-05-D','S-05-G','S-06-B','S-06-D','S-06-G','S-07-B','S-07-D','S-07-G'],ID=k=>(/-G$/.test(k)?'sz173-':'sz162-')+k,
 W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},all=k=>(Z(k).props||[]).length,
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),glow=k=>Z(k).glow||[],
 light=(k,p,d,f=()=>true)=>!!p&&glow(k).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,g,b]=rgb(c);return r>b*1.4;},cold=c=>{const[r,g,b]=rgb(c);return b>r;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.15&&g>=b;},L=k=>W.layoutOf(ID(k)),entry=k=>L(k).entry,
 back=(k,q)=>/_[nw]$/.test(q.k)&&W.wall(L(k),q.x-(/_w$/.test(q.k)?1.9:0),q.y-(/_n$/.test(q.k)?1.9:0),.05),
 near=(k,c)=>Math.min(1e9,...(Z(k).solid||[]).map(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3])))),
 C={x:30.5,y:30.5},T={x:14.06,y:14.06},t=q=>(q.x+q.y)/2,kinds=(k,re)=>new Set(P(k,re).map(q=>q.k.replace(/_[nw]$/,''))).size;
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1638/r1638-c-check.cjs'));
ok('아홉 구역이 실제 게임에 있는 구역이고 모두 꾸며졌다',N.every(k=>W.zones.has(ID(k))&&all(k)>=14),N.map(k=>[k,W.zones.has(ID(k)),all(k)]));
// ---- 서로 다른 곳 ---------------------------------------------------------------------------------
{const every=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('아홉 구역의 바닥·벽 그림이 서로도, 다른 모든 구역과도 다르다',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const cap=N.map(k=>Z(k).cap?.color??Z(k).cap);ok('벽 윗면 빛깔도 모두 다르다',cap.every(c=>c!==undefined)&&new Set(cap).size===9,cap);}
const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,'');
{const s=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...s[i]].filter(q=>s[j].has(q));if(!s[i].size||c.length/Math.min(s[i].size,s[j].size)>.34)w.push([N[i],N[j],c]);}
 ok('두 구역을 어떻게 짝지어도 물건 갈래가 셋에 하나 넘게 겹치지 않는다',!w.length,w);}
{const own=N.map(k=>[k,[...new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>/^xe_/.test(q)))].filter(q=>N.every(j=>j===k||!P(j,/./).some(p=>base(p.k)===q)))]);ok('구역마다 그곳에만 있는 새 조형물이 셋 넘게 있다',own.every(([,v])=>v.length>=3),own.map(([k,v])=>[k,v]));}
{const hue=N.map(k=>{const g=[...glow(k)].sort((a,b)=>b[2]*b[3]*b[5]-a[2]*a[3]*a[5]).slice(0,4).map(g=>rgb(g[4]));return g.length?[0,1,2].map(i=>Math.round(g.reduce((s,c)=>s+c[i],0)/g.length/24)).join():null;});ok('같은 장의 세 구역은 빛의 색조가 서로 다르다',[0,3,6].every(i=>hue[i]&&new Set(hue.slice(i,i+3)).size===3),hue);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}for(const[q,v]of Object.entries(c))if(v>8)w.push([k,q,v]);}ok('같은 조형물을 여덟 넘게 늘어놓지 않았다',!w.length&&all('S-05-B')>0,w);}
{const w=N.map(k=>[k,glow(k).length,Math.max(0,...glow(k).map(g=>Math.max(g[2],g[3]))),Math.max(0,...glow(k).map(g=>g[5]))]).filter(([,c,r,a])=>c<4||c>16||r>8||a>.5);ok('빛은 구역마다 넷에서 열여섯까지, 반지름 8칸·세기 .5 아래',!w.length,w);}
ok('장면에 맞지 않는 물건이 없다(오벨리스크·나무 상자·횃불·벽걸이 불·소용돌이), 피분수·육망성·악마화 나무는 1부에만',N.every(k=>all(k)&&!P(k,/crate_|workbench|:tree|:well|obelisk|torch|brazier|bloodfount|hexagram|demontree/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('계단은 맵을 옮기는 자리에만: 아홉 곳에는 계단 조형물이 없다',N.every(k=>all(k)&&!P(k,/stair/).length));
ok('기계 시대 물건은 S-06 에만 있다(일제강점기 거리와 식탁의 방에는 없다)',N.every(k=>all(k)&&(/^S-06/.test(k)||!P(k,/^s6_|saucer|robotarm|beacon|searchlight/).length)));
ok('일제강점기 물건은 S-05 에만 있다',N.every(k=>all(k)&&(/^S-05/.test(k)||!P(k,/^s5_|tram|resid/).length)));
// ---- 싸움터와 길 -------------------------------------------------------------------------------------
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){for(let q=12;q<=61;q+=.5){const d=near(k,{x:q,y:q});if(d<2.6){w.push([k,q,+d.toFixed(2)]);break;}}}ok('코어가 흐르고 호위하는 길: 가운데 줄에서 두 칸 반 안에 막는 물건이 없다(위 끝~코어)',!w.length&&all('S-05-D')>0,w);}
{const w=[];for(const k of N.filter(k=>/-B$/.test(k))){const s=[];for(let a=0;a<360;a+=10){const p={x:C.x+17*Math.cos(a/57.3),y:C.y+17*Math.sin(a/57.3)};if(near(k,p)>=1.2)s.push(a);}if(s.length<28)w.push([k,s.length]);const e=entry(k);for(let q=0;q<=1;q+=.05){const p={x:e.x+(40-e.x)*q,y:e.y+(40-e.y)*q};if(near(k,p)<1.1){w.push([k,'들어오는 길',+q.toFixed(2)]);break;}}}ok('광장: 열일곱 칸 둘레를 한 바퀴 돌 수 있고 들어오는 길이 트였다',!w.length&&all('S-05-B')>0,w);}
{const w=N.map(k=>[k,(Z(k).solid||[]).reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0)/(/-B$/.test(k)?2781:2170)]).filter(([k,v])=>v>.10||!all(k));ok('막는 자리는 바닥의 열에 하나를 넘지 않는다(싸울 자리)',!w.length,w.map(([k,v])=>[k,+v.toFixed(3)]));}
{const w=[];for(const k of N)for(const p of [entry(k),L(k).samongR103?.exit,L(k).samongR103?.core].filter(Boolean))if(near(k,p)<1.2||!all(k))w.push([k,p.x,p.y]);ok('경계: 들어온 곳·나가는 곳·코어 자리 곁 1.2칸은 비었다',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const b=[[12,28],[28,44],[44,64]].map(([a,c])=>(Z(k).props||[]).filter(p=>(p[1]+p[2])/2>=a&&(p[1]+p[2])/2<c&&!/_hang_/.test(p[0])));if(b.some(v=>v.length<3)||new Set(b.map(v=>[...new Set(v.map(p=>base(p[0])))].sort().join())).size<3)w.push([k,b.map(v=>v.length)]);}ok('길은 위·가운데·아래 세 토막의 장면이 서로 다르다(한 줄 되풀이 없음)',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const s=(Z(k).props||[]).filter(p=>/_[nw]$/.test(p[0]));if(!s.some(p=>/_n$/.test(p[0]))||!s.some(p=>/_w$/.test(p[0])))w.push(k);}ok('길 양쪽 벽에 모두 장면이 있다',!w.length&&all('S-05-D')>0,w);}
// ---- S-05 지현을 기다리는 밤 ------------------------------------------------------------------------------
{const k='S-05-B',l=P(k,/^xe_snowtram$/),r=decal(k,/xe_railcross/),h=decal(k,/xe_waitring/);
 ok('S-05 광장: 눈에 묻혀 멈춘 마지막 전차 하나가 광장의 중심이고 창에 불이 남았다',l.length===1&&far(l[0],C)<=6&&light(k,l[0],4.5,warm),l);
 ok('S-05 광장: 두 갈래 선로가 네거리 한가운데에서 엇갈린다',r.length===1&&far(mid(r[0]),C)<=1&&r[0][3]-r[0][1]>=26,r);
 ok('S-05 광장: 기다리다 맴돈 발자국 고리가 가로등 하나를 돈다, 그 등만 켜졌다',h.length===1&&P(k,/^s5_lamppost$/).some(q=>far(q,mid(h[0]))<=1&&light(k,q,2,warm)),[h,P(k,/^s5_lamppost$/).length]);
 ok('S-05 광장: 길가 시계와 눈 덮인 인력거, 불 켜진 상점이 넷 넘게',P(k,/^xe_streetclock/).length>=1&&P(k,/^xe_snowrick/).length>=2&&P(k,/^s5_shop/).length>=4);
 ok('S-05 광장: 발그림은 눈밭에만, 불·재는 없다',!P(k,/fire|burn|char|ash/).length&&!decal(k,/ember|ash|scorch/).length&&all(k)>0);}
{const k='S-05-D';
 ok('S-05 길: 재에 덮인 전찻길이 길을 따라 이어지고 갈라진 틈마다 불씨가 남았다',decal(k,/xe_ashrail/).length>=5&&decal(k,/xe_emberseam/).length>=3,[decal(k,/xe_ashrail/).length,decal(k,/xe_emberseam/).length]);
 ok('S-05 길: 불타지 않은 신문지가 흩날린다(정본: 신문지 조각들만 온전히 남았다) — 신문 가판이 하나',decal(k,/xe_whitenews/).length>=4&&P(k,/^xe_newsstand/).length===1);
 ok('S-05 길: 타 버린 집 앞면이 양쪽에 넷 넘게, 늘어진 전찻줄과 휜 기둥',P(k,/^xe_charfront/).length>=4&&new Set(P(k,/^xe_charfront/).map(q=>q.k.slice(-1))).size===2&&P(k,/^xe_bentwire/).length>=3);
 ok('S-05 길: 빛은 재 아래의 붉은 불씨 빛이 가장 많다',glow(k).filter(g=>warm(g[4])).length>=6);}
{const k='S-05-G',w=P(k,/^xe_litresid/);
 ok('S-05 호위: 불 켜진 관사 이 층 창이 위 끝에 하나, 가장 밝다',w.length===1&&far(w[0],T)<=12&&light(k,w[0],4,warm)&&glow(k).every(g=>far({x:g[0],y:g[1]},w[0])<=6||g[5]<=.40),w);
 {const F=decal(k,/xe_twosteps/).map(d=>(d[1]+d[3])/2).sort((a,b)=>a-b);ok('S-05 호위: 구두 발자국과 군화 발자국이 나란히 이어지다가, 위에서는 군화 발자국만 남는다',F.length>=4&&decal(k,/xe_onesteps/).length>=1&&mid(decal(k,/xe_onesteps/)[0]).x<F[0],[F,decal(k,/xe_onesteps/).length]);}
 ok('S-05 호위: 놓고 간 도피 가방 하나, 빈 초소, 눈 얹힌 담이 양쪽에',P(k,/^xe_suitcase/).length===1&&P(k,/^xe_sentrybox/).length>=1&&P(k,/^xe_snowwall/).length>=4&&new Set(P(k,/^xe_snowwall/).map(q=>q.k.slice(-1))).size===2);}
// ---- S-06 기계의 전쟁 ----------------------------------------------------------------------------------------
{const k='S-06-B',s=P(k,/^xe_saucer$/),c=decal(k,/xe_impact/);
 ok('S-06 광장: 추락해 꽂힌 원반 하나가 파인 구덩이 안 한가운데에 있다',s.length===1&&far(s[0],C)<=4&&c.length===1&&far(mid(c[0]),C)<=2&&c[0][3]-c[0][1]>=20&&light(k,s[0],5),[s,c]);
 ok('S-06 광장: 원반 조각이 둘레에 넷 넘게(두 가지 넘는 모양), 꺼진 음파 나팔과 탐조등',P(k,/^xe_shard/).length>=4&&kinds(k,/^xe_shard/)>=2&&P(k,/^xe_sonichorn/).length>=2&&P(k,/^xe_searchlight/).length>=2);
 ok('S-06 광장: 쏟아진 유리가 바닥에 깔렸다(정본: 유리창이 먼저 비명을 질렀다)',decal(k,/xe_glassfall/).length>=4);}
{const k='S-06-D';
 ok('S-06 길: 멈춘 조립 벨트가 길을 따라 이어진다(바닥에 묻혀 걸을 수 있다)',decal(k,/xe_belt/).length>=6,decal(k,/xe_belt/).length);
 ok('S-06 길: 조립 팔이 셋 넘게, 걸이에 매달린 빈 쇠골격이 양쪽에, 찍는 기계 하나, 부품 통',P(k,/^xe_robotarm/).length>=3&&P(k,/^xe_hangframe/).length>=3&&new Set(P(k,/^xe_hangframe/).map(q=>q.k.slice(-1))).size===2&&P(k,/^xe_stampgate/).length===1&&P(k,/^xe_partbin/).length>=3);
 ok('S-06 길: 붉은 멈춤 등은 하나만, 나머지는 푸른빛 도는 공장 등',glow(k).filter(g=>warm(g[4])).length<=2&&glow(k).filter(g=>!warm(g[4])).length>=5);}
{const k='S-06-G',b=P(k,/^xe_beacon/),m=P(k,/^xe_bunkermouth/);
 ok('S-06 호위: 유도등이 길 양쪽으로 짝지어 여섯 넘게 이어지고 저마다 켜졌다',b.length>=6&&b.filter(q=>q.x>q.y).length>=3&&b.filter(q=>q.x<q.y).length>=3&&b.every(q=>light(k,q,2)),b.length);
 ok('S-06 호위: 눈 밑 벙커의 따뜻한 문이 위 끝에 하나',m.length===1&&far(m[0],T)<=12&&light(k,m[0],4,warm),m);
 ok('S-06 호위: 오로라의 초록빛이 눈밭에 비친다, 관측 기둥과 보급 썰매, 얼음 엄폐물',glow(k).filter(g=>green(g[4])).length>=3&&P(k,/^xe_sensormast/).length>=1&&P(k,/^xe_sled/).length>=1&&P(k,/^xe_iceblock/).length>=3);}
// ---- S-07 페르소나의 식탁 ------------------------------------------------------------------------------------
{const k='S-07-B',r=P(k,/^xe_roundtable$/),c=P(k,/^xe_onechair/);
 ok('S-07 광장: 거대한 둥근 식탁 하나가 한가운데, 의자는 꼭 하나',r.length===1&&far(r[0],C)<=2&&c.length===1&&far(c[0],r[0])<=6&&!P(k,/chair(?!$)|stool/).filter(q=>!/onechair/.test(q.k)).length&&light(k,r[0],3),[r,c]);
 ok('S-07 광장: 가면을 쓴 받침대가 여섯, 얼굴이 모두 다르고 식탁 쪽을 둘러섰다',P(k,/^xe_maskpole\d/).length===6&&kinds(k,/^xe_maskpole/)===6&&P(k,/^xe_maskpole/).every(q=>far(q,C)>=9&&far(q,C)<=22),P(k,/^xe_maskpole/).map(q=>q.k));
 ok('S-07 광장: 바닥에는 의자가 있어야 할 자리들만 표시로 남았다',decal(k,/xe_seatring/).length===1&&far(mid(decal(k,/xe_seatring/)[0]),C)<=1);}
{const k='S-07-D',r=P(k,/^xe_relic\d/),s=P(k,/^xe_shade\d/);
 ok('S-07 길: 여섯 유품이 꼭 여섯, 모두 다르고 저마다 제 빛을 받는다',r.length===6&&kinds(k,/^xe_relic/)===6&&r.every(q=>light(k,q,2.2)),r.map(q=>q.k));
 ok('S-07 길: 유품 여섯이 위에서 아래까지 길 양쪽에 셋씩 나뉘었다',r.filter(q=>q.x>q.y).length===3&&Math.min(...r.map(t))<22&&Math.max(...r.map(t))>46,r.map(q=>+t(q).toFixed(1)));
 ok('S-07 길: 유품이 비춘 내 그림자 막이 셋 넘게, 검은 식탁보가 길을 따라 깔렸다',s.length>=3&&kinds(k,/^xe_shade/)>=3&&decal(k,/xe_clothroad/).length>=5,[s.length,decal(k,/xe_clothroad/).length]);
 ok('S-07 길: 여섯 유품의 빛은 여섯 가지 빛깔이다',new Set(r.map(q=>[...glow(k)].sort((a,b)=>far({x:a[0],y:a[1]},q)-far({x:b[0],y:b[1]},q))[0]?.[4])).size===6);}
{const k='S-07-G',m=P(k,/^xe_mirror\d/).sort((a,b)=>t(b)-t(a)),d=P(k,/^xe_stationdoor/);
 ok('S-07 호위: 거울 여섯이 아래에서 위로 갈수록 덜 깨졌다(금 간 거울 0 → 온전한 거울 5)',m.length===6&&m.every((q,i)=>+q.k.match(/mirror(\d)/)[1]===i),m.map(q=>q.k));
 {const s=decal(k,/xe_shards/).map(d=>mid(d).x);ok('S-07 호위: 깨진 조각은 아래쪽에만 쌓이고 위 토막 바닥은 깨끗하다',s.length>=3&&Math.min(...s)>26,s);}
 ok('S-07 호위: 승강장으로 열린 문이 위 끝에 하나, 가장 밝고 차갑다',d.length===1&&far(d[0],T)<=12&&light(k,d[0],4,c=>!warm(c))&&glow(k).every(g=>far({x:g[0],y:g[1]},d[0])<=6||g[5]<=.40),d);
 ok('S-07 호위: 잃어버린 그림자가 길을 따라 되돌아온다(조각에서 온전한 모습으로)',decal(k,/xe_myshade0/).length===1&&decal(k,/xe_myshade1/).length===1&&decal(k,/xe_myshade2/).length===1&&mid(decal(k,/xe_myshade2/)[0]).x<mid(decal(k,/xe_myshade1/)[0]).x&&mid(decal(k,/xe_myshade1/)[0]).x<mid(decal(k,/xe_myshade0/)[0]).x);}
// ---- 심사 전 다듬기: 눈·휜 레일·거울 길 (그림의 픽셀을 바닥 칸에 맞춰 잰다) ------------------------------------------------
{const SNOW=['S-05-B','S-05-G','S-06-G'],J={rt:RT,snow:SNOW.map(k=>{const d=decal(k,/xe_snow(night|dawn|auro)/);return{k,d:d[0]||null,n:d.length,cells:L(k).floorCells.map(c=>[c[0],c[1]])};}),
  rail:['xe_ashrail','xe_ashrail1'],tile:(l=>l&&l.dir+l.file+'.webp')(D.look[ID('S-07-G')]),shade:['xe_myshade0','xe_myshade1','xe_myshade2']},
 PY=String.raw`
import sys,json,math
from pathlib import Path
from PIL import Image
J=json.load(sys.stdin);RT=Path(J['rt']);DE=RT/'assets/r1620/decal';out={'snow':{}}
for q in J['snow']:
    if not q['d']: continue
    f,x0,y0,x1,y1=q['d'][:5];im=Image.open(RT/f).convert('RGBA');W,H=im.size;px=im.load();on={tuple(c) for c in q['cells']}
    def at(x,y):
        i,j=int((x-x0)/(x1-x0)*W),int((y-y0)/(y1-y0)*H);return px[i,j] if 0<=i<W and 0<=j<H else (0,0,0,0)
    cov=[];wall=[];col=[];cut=0;n=0
    for x,y in on:
        inner=all((x+a,y+b) in on for a in(-1,0,1) for b in(-1,0,1))
        for u in(.25,.75):
            for v in(.25,.75):
                p=at(x+u,y+v);cov.append(p[3]/255)
                if not inner: wall.append(p[3]/255)
                if p[3]>128: col.append(p[:3])
        if inner:
            a=[at(x+t/8,y+.5)[3]/255 for t in range(9)]+[at(x+.5,y+t/8)[3]/255 for t in range(9)];n+=2
            for r in(a[:9],a[9:]): cut+=max(abs(r[i+2]-r[i]) for i in range(7))>.45
    out['snow'][q['k']]={'all':x0<=min(c[0] for c in on)+.01 and y0<=min(c[1] for c in on)+.01 and x1>=max(c[0] for c in on)+.99 and y1>=max(c[1] for c in on)+.99,'cover':sum(a>=.5 for a in cov)/len(cov),'bare':sum(a<.35 for a in cov)/len(cov),'wall':sum(a>=.5 for a in wall)/max(1,len(wall)),'cut':cut/max(1,n),'col':[sum(c[i] for c in col)/max(1,len(col)) for i in range(3)]}
out['rail']={}
for n in J['rail']:
    im=Image.open(DE/(n+'.webp')).convert('RGBA').rotate(45,Image.BICUBIC);W=im.size[0];L=12.36;k=W/L;px=im.load();bend=0;tot=0
    for i in range(int(W/2-5.4*k),int(W/2+5.4*k),4):          # 레일 윗면(가장 밝은 줄)이 제자리에서 벗어난 토막
        for s in(-1,1):
            c=W/2+s*.80*k-.03*k;v=[(sum(px[i,j][:3])*px[i,j][3]/255,j) for j in range(int(c-.75*k),int(c+.75*k))];g=max(v)[0];b=[j for z,j in v if z>g*.86] if g>250 else [];tot+=1
            if b: bend+=abs(sum(b)/len(b)-c)/k>.16
    out['rail'][n]=bend/tot
im=Image.open(RT/J['tile']).convert('L').crop((0,0,1024,1024)).resize((256,256),Image.BOX);b=im.tobytes();m=sum(b)/len(b)
out['seam']=[max(abs(sum(b[j*256+(k+s*j)%256] for j in range(256))/256/m-1) for k in range(256)) for s in(1,-1)]
out['shade']=[]
for n in J['shade']:
    v=[(.3*r+.59*g+.11*c) for r,g,c,a in Image.open(DE/(n+'.webp')).convert('RGBA').resize((160,160)).getdata() if a>90];out['shade'].append(sum(v)/max(1,len(v)))
print(json.dumps(out))`;
 let R={snow:{},rail:{},seam:[9,9],shade:[]};try{R=JSON.parse(require('child_process').execFileSync('python3',['-c',PY],{input:JSON.stringify(J),maxBuffer:1e7,stdio:['pipe','pipe','inherit']}).toString());}catch(e){ok('그림을 재는 파이썬(PIL)이 돌았다',false,String(e).slice(0,200));}
 const S=SNOW.map(k=>[k,R.snow[k]]),every=f=>S.every(([,q])=>q&&f(q)),show=f=>S.map(([k,q])=>[k,q&&f(q)]);
 ok('눈밭 셋: 조각 깔개가 아니라 구역 바닥을 통째로 덮는 눈 한 장이다',J.snow.every(q=>q.n===1)&&every(q=>q.all)&&N.every(k=>!decal(k,/xe_snowfield/).length),J.snow.map(q=>[q.k,q.n]));
 ok('눈밭 셋: 눈이 주이고 드러난 맨바닥은 드물다(덮인 자리 72~96%, 다닌 자리는 조금 드러남 2~20%)',every(q=>q.cover>=.72&&q.cover<=.96&&q.bare>=.02&&q.bare<=.20),show(q=>[+q.cover.toFixed(3),+q.bare.toFixed(3)]));
 ok('눈밭 셋: 가장자리가 넓게 풀어진다(반의반 칸 안에서 뚝 끊기는 칸 4% 이하)',every(q=>q.cut<=.04),show(q=>+q.cut.toFixed(3)));
 ok('눈밭 셋: 벽 곁까지 눈이 이어져 벽 모서리에서 잘려 보이지 않는다(벽 곁 90% 넘게 덮임)',every(q=>q.wall>=.90),show(q=>+q.wall.toFixed(3)));
 {const c=S.map(([,q])=>q?.col),df=(a,b)=>a&&b?Math.hypot(...a.map((v,i)=>v-b[i])):0;ok('눈밭 셋: 눈 빛깔이 서로 다르다',df(c[0],c[1])>=16&&df(c[1],c[2])>=16&&df(c[0],c[2])>=16,c.map(v=>v?.map(Math.round)));}
 ok('S-05 길: 레일은 거의 곧고, 휜 토막은 세 곳을 넘지 않는다',R.rail.xe_ashrail<=.03&&R.rail.xe_ashrail1<=.25&&R.rail.xe_ashrail1>=.04&&decal('S-05-D',/xe_ashrail1/).length<=3&&decal('S-05-D',/xe_ashrail/).length>=5,[R.rail,decal('S-05-D',/xe_ashrail1/).length]);
 ok('S-07 호위: 바닥 판에 비스듬한 이음 줄이 없다(대각선 줄의 밝기 차 3.5% 이하)',Math.max(...R.seam)<=.035,R.seam.map(v=>+v.toFixed(3)));
 ok('S-07 호위: 바닥의 나는 검은 그림자가 아니라 은빛으로 비친 모습이다(S-07-D 의 그림자 막과 겹치지 않게)',R.shade.length===3&&R.shade.every(v=>v>=135),R.shade.map(Math.round));
 {const d=P('S-07-G',/^xe_stationdoor/)[0],g=glow('S-07-G').filter(g=>d&&far({x:g[0],y:g[1]},d)<=5),sp=decal('S-07-G',/xb_spill/);ok('S-07 호위: 문 앞 빛이 하얗게 타지 않는다(세기 .38, 깔개 .6 아래)',g.length&&g.every(q=>q[5]<=.38)&&sp.every(q=>(q[5]?.a??1)<=.6)&&glow('S-07-G').every(q=>g.includes(q)||q[5]<Math.max(...g.map(v=>v[5]))),[g.map(q=>q[5]),sp.map(q=>q[5]?.a)]);}}
console.log(bad?'R1638-c '+bad+'/'+n+' 실패':'R1638-c '+n+'/'+n+' 통과');process.exit(bad?1:0);
