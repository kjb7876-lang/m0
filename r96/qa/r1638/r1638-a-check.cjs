// R1638(가) 사몽 서문·S-01·S-02 의 광장(B)·정화의 코어 길(D)·호위 길(G) 여덟 구역 장면 검사와 앞 심사 권고 셋(S02-5·S02-8·P-4) — CPU 검사(화면 검증 아님).
//  자리·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 함께 본다. 여기서는 '여덟 곳이 서로 다른 곳으로 보이는가', '그 장의 정본에 나온 장면이 실제로 놓였는가', '코어가 흐르는 길과 싸움터가 비었는가'를 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1638-a.js',N=['P-D','P-G','S-01-B','S-01-D','S-01-G','S-02-B','S-02-D','S-02-G'],ID=k=>(/-G$/.test(k)?'sz173-':'sz162-')+k,
 W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},all=k=>(Z(k).props||[]).length,
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),glow=k=>Z(k).glow||[],
 light=(k,p,d,f=()=>true)=>!!p&&glow(k).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,g,b]=rgb(c);return r>b*1.4;},cold=c=>{const[r,g,b]=rgb(c);return b>r;},L=k=>W.layoutOf(ID(k)),entry=k=>L(k).entry,
 back=(k,q)=>/_[nw]$/.test(q.k)&&W.wall(L(k),q.x-(/_w$/.test(q.k)?1.9:0),q.y-(/_n$/.test(q.k)?1.9:0),.05),
 near=(k,c)=>Math.min(1e9,...(Z(k).solid||[]).map(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3])))),
 C={x:30.5,y:30.5},T={x:14.06,y:14.06},side=q=>q.x>q.y?'n':'w',kinds=q=>new Set(q.map(p=>p.k.replace(/_[nw]$/,''))).size,along=(k,re)=>decal(k,re).map(d=>mid(d).x).sort((a,b)=>a-b),chain=(v,step,lo,hi)=>v.length>1&&v.slice(1).every((t,i)=>t-v[i]<=step+.05)&&v[0]<=lo&&v[v.length-1]>=hi;
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1638/r1638-a-check.cjs'));
ok('여덟 구역이 실제 게임에 있는 구역이고 모두 꾸며졌다',N.every(k=>W.zones.has(ID(k))&&all(k)>=14),N.map(k=>[k,W.zones.has(ID(k)),all(k)]));
// ---- 서로 다른 곳 ---------------------------------------------------------------------------------
{const every=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('여덟 구역의 바닥·벽 그림이 서로도, 다른 모든 구역과도 다르다',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const cap=N.map(k=>Z(k).cap?.color??Z(k).cap);ok('벽 윗면 빛깔도 모두 다르다',cap.every(c=>c!==undefined)&&new Set(cap).size===8,cap);}
const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,'');
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.34)w.push([N[i],N[j],c]);}
 ok('두 구역을 어떻게 짝지어도 물건 갈래가 셋에 하나 넘게 겹치지 않는다(광장끼리·길끼리 포함)',!w.length,w);}
{const own=N.map(k=>[k,[...new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>/^xc_/.test(q)))].filter(q=>N.every(j=>j===k||!P(j,/./).some(p=>base(p.k)===q)))]);ok('구역마다 그곳에만 있는 새 조형물이 셋 넘게 있다',own.every(([,v])=>v.length>=3),own.map(([k,v])=>[k,v.length]));}
{const hue=N.map(k=>{const g=[...glow(k)].sort((a,b)=>b[2]*b[3]*b[5]-a[2]*a[3]*a[5]).slice(0,4).map(g=>rgb(g[4]));return g.length?[0,1,2].map(i=>Math.round(g.reduce((s,c)=>s+c[i],0)/g.length/24)).join():null;}),c={};hue.forEach(h=>c[h]=(c[h]||0)+1);
 ok('같은 장의 구역끼리는 빛의 색조가 서로 다르다',[[0,2],[2,5],[5,8]].every(([a,b])=>hue[a]&&new Set(hue.slice(a,b)).size===b-a),hue);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}for(const[q,v]of Object.entries(c))if(v>8)w.push([k,q,v]);}ok('같은 조형물을 여덟 넘게 늘어놓지 않았다',!w.length&&all('S-01-B')>0,w);}
{const w=N.map(k=>[k,glow(k).length,Math.max(0,...glow(k).map(g=>Math.max(g[2],g[3]))),Math.max(0,...glow(k).map(g=>g[5]))]).filter(([,c,r,a])=>c<4||c>16||r>8||a>.5);ok('빛은 구역마다 넷에서 열여섯까지, 반지름 8칸·세기 .5 아래',!w.length,w);}
ok('장면에 맞지 않는 물건이 없다(오벨리스크·나무 상자·횃불·벽걸이 불·소용돌이), 피분수·육망성·악마화 나무는 1부에만',N.every(k=>all(k)&&!P(k,/crate_|workbench|:tree|:well|obelisk|torch|brazier|_fire\d|bloodfount|hexagram|demontree/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('계단은 맵을 옮기는 자리에만: 여덟 곳에는 계단 조형물이 없다',N.every(k=>all(k)&&!P(k,/stair/).length));
ok('첨단 기계(드론·포탑·홀로그램)와 큰 기계는 없다',N.every(k=>all(k)&&!P(k,/drone|turret|holo|server|quantum|gear|furnace/).length));
// ---- 싸움터와 길 -------------------------------------------------------------------------------------
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){for(let t=12;t<=61;t+=.5){const d=near(k,{x:t,y:t});if(d<2.6){w.push([k,t,+d.toFixed(2)]);break;}}}ok('코어가 흐르고 호위하는 길: 가운데 줄에서 두 칸 반 안에 막는 물건이 없다(위 끝~코어)',!w.length&&all('P-D')>0,w);}
{const w=[];for(const k of N.filter(k=>/-B$/.test(k))){const s=[];for(let a=0;a<360;a+=10){const p={x:C.x+17*Math.cos(a/57.3),y:C.y+17*Math.sin(a/57.3)};if(near(k,p)>=1.2)s.push(a);}if(s.length<28)w.push([k,s.length]);const e=entry(k);for(let t=0;t<=1;t+=.05){const p={x:e.x+(40-e.x)*t,y:e.y+(40-e.y)*t};if(near(k,p)<1.1){w.push([k,'들어오는 길',+t.toFixed(2)]);break;}}}ok('광장: 열일곱 칸 둘레를 한 바퀴 돌 수 있고 들어오는 길이 트였다',!w.length&&all('S-01-B')>0,w);}
{const w=N.map(k=>[k,(Z(k).solid||[]).reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0)/(/-B$/.test(k)?2781:2170)]).filter(([k,v])=>v>.10||!all(k));ok('막는 자리는 바닥의 열에 하나를 넘지 않는다(싸울 자리)',!w.length,w.map(([k,v])=>[k,+v.toFixed(3)]));}
{const w=[];for(const k of N)for(const p of [entry(k),L(k).samongR103?.exit,L(k).samongR103?.core].filter(Boolean))if(near(k,p)<1.2||!all(k))w.push([k,p.x,p.y]);ok('경계: 들어온 곳·나가는 곳·코어 자리 곁 1.2칸은 비었다',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const b=[[12,28],[28,44],[44,64]].map(([a,c])=>(Z(k).props||[]).filter(p=>(p[1]+p[2])/2>=a&&(p[1]+p[2])/2<c&&!/_hang_/.test(p[0])));if(b.some(v=>v.length<3)||new Set(b.map(v=>[...new Set(v.map(p=>base(p[0])))].sort().join())).size<3)w.push([k,b.map(v=>v.length)]);}ok('길은 위·가운데·아래 세 토막의 장면이 서로 다르다(한 줄 되풀이 없음)',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const s=(Z(k).props||[]).filter(p=>/_[nw]$/.test(p[0]));if(!s.some(p=>/_n$/.test(p[0]))||!s.some(p=>/_w$/.test(p[0])))w.push(k);}ok('길 양쪽 벽에 모두 장면이 있다',!w.length&&all('P-D')>0,w);}
// ---- 서문 ----------------------------------------------------------------------------------------------
{const k='P-D',r=P(k,/^xc_rootspine/),f=P(k,/^xc_flashlight/);
 ok('서문 길: 바닥을 뚫고 나온 굵은 뿌리가 길 양옆으로 이어진다(여섯 넘게, 생김새 셋)',r.length>=6&&kinds(r)>=3&&r.some(q=>side(q)==='n')&&r.some(q=>side(q)==='w')&&[[12,28],[28,44],[44,66]].every(([a,b])=>r.some(q=>(q.x+q.y)/2>=a&&(q.x+q.y)/2<b)),r.length);
 ok('서문 길: 떨어뜨린 손전등이 셋 넘게, 저마다 바닥에 빛줄기를 던진다',f.length>=3&&f.every(q=>decal(k,/xc_beam/).some(d=>far(mid(d),q)<=5)&&light(k,q,5)),[f.length,decal(k,/xc_beam/).length]);
 ok('서문 길: 뿌리 속에 서로 다른 악몽의 빛이 갇혀 있고, 들뜬 바닥판이 있다',P(k,/^xc_nightbulb/).length>=3&&kinds(P(k,/^xc_nightbulb/))>=2&&P(k,/^xc_heave/).length>=2);}
{const k='P-G',l=P(k,/^xc_guardlamp/),d=P(k,/^xc_exitarch/);
 ok('서문 호위: 열린 문이 위 끝 벽에 하나, 그 빛이 가장 밝다',d.length===1&&far(d[0],T)<=12&&back(k,d[0])&&light(k,d[0],3.6)&&glow(k).every(g=>far({x:g[0],y:g[1]},d[0])<=4.5||g[5]<=.40),d);
 ok('서문 호위: 지키는 등이 여섯 넘게 길 양옆에 켜졌고, 문에 가까울수록 밝다',l.length>=6&&l.every(q=>light(k,q,2.6,warm))&&l.some(q=>side(q)==='n')&&l.some(q=>side(q)==='w')&&(()=>{const v=l.map(q=>[(q.x+q.y)/2,Math.max(...glow(k).filter(g=>far({x:g[0],y:g[1]},q)<=2.6).map(g=>g[5]))]).sort((a,b)=>a[0]-b[0]);return v.slice(1).every((q,i)=>q[1]<=v[i][1]+.011)&&v[0][1]>=v[v.length-1][1]+.12;})(),l.length);
 ok('서문 호위: 문에서 흘러나온 빛길이 이어지고, 임자 없는 신발은 이 길에 없다(열린 문 앞은 비었다)',decal(k,/xc_thresholdlight/).length===1&&!P(k,/shoe/).length&&P(k,/^xc_sentrybox/).length>=1);}
// ---- S-01 봉합 정원 ---------------------------------------------------------------------------------------
{const k='S-01-B',s=P(k,/^xc_giantspool/),c=P(k,/^xc_tiltcup/),h=P(k,/^xc_rosehedge/);
 ok('S-01 광장: 실이 감긴 거대한 실패와 바늘 하나가 한가운데',s.length===1&&far(s[0],C)<=6&&light(k,s[0],5),s);
 ok('S-01 광장: 실패에서 풀린 실이 한 바퀴 도는 다과회 — 장미 울타리 넷 넘게, 엎어진 찻잔 둘 넘게, 긴 탁자',decal(k,/xc_threadring/).length===1&&h.length>=4&&c.length>=2&&P(k,/^xc_teaboard/).length>=2&&decal(k,/xc_teaspill/).length>=2,[h.length,c.length]);}
{const k='S-01-D',n=P(k,/^xc_floorneedle/);
 ok('S-01 길: 커다란 바느질 땀이 길을 따라 끊기지 않고 이어진다',chain(along(k,/xc_bigstitch/),8,14,56),along(k,/xc_bigstitch/));
 ok('S-01 길: 바닥에 꽂힌 바늘이 둘 넘게, 조각보 두루마리와 큰 단추, 끝에는 재봉틀 하나',n.length>=2&&P(k,/^xc_quiltroll/).length>=2&&P(k,/^xc_bigbutton/).length>=2&&P(k,/^xc_treadle/).length===1&&(P(k,/^xc_treadle/)[0].x+P(k,/^xc_treadle/)[0].y)/2>44);}
{const k='S-01-G',d=P(k,/^xc_homedoor/),g=P(k,/^xc_gardengate/);
 ok('S-01 호위: 흰 레이스 깔개가 정원 문에서 현관까지 이어진다',chain(along(k,/xc_lacerunner/),8,16,56),along(k,/xc_lacerunner/));
 ok('S-01 호위: 불 켜진 현관이 위 끝에 하나, 정원 문이 아래에',d.length===1&&far(d[0],T)<=12&&light(k,d[0],3.6,warm)&&glow(k).every(q=>far({x:q[0],y:q[1]},d[0])<=4.5||q[5]<=.40)&&g.length>=1&&g.every(q=>(q.x+q.y)/2>44),[d,g]);
 ok('S-01 호위: 길가에 흰 말뚝 울타리와 등, 불 켜진 창이 있다',P(k,/^xc_picket/).length>=3&&P(k,/^xc_gardenpost/).length>=3&&P(k,/^xc_cozywin/).length>=2);}
// ---- S-02 자정의 학교 ---------------------------------------------------------------------------------------
{const k='S-02-B',b=P(k,/^xc_tribune/);
 ok('S-02 광장: 밤 운동장 한가운데 조회대 하나, 흰 달림줄이 한 바퀴 돈다',b.length===1&&far(b[0],C)<=6&&decal(k,/xc_trackring/).length===1&&far(mid(decal(k,/xc_trackring/)[0]),C)<=1,b);
 ok('S-02 광장: 골대 둘, 철봉과 반쯤 묻힌 타이어, 켜진 것은 달빛뿐(차가운 빛)',P(k,/^xc_goal/).length===2&&P(k,/^xc_ironbar/).length>=1&&P(k,/^xc_tirerow/).length>=2&&glow(k).filter(g=>cold(g[4])).length>=glow(k).length*.6);}
{const k='S-02-D',s=along(k,/xc_wetsmall/),b=along(k,/xc_wetbig/);
 ok('S-02 길: 물 빠진 수영장 — 레인 줄이 길을 따라 이어지고 출발대가 셋 넘게, 사다리와 배수구',chain(along(k,/xc_lanes/),8,14,56)&&P(k,/^xc_startblock/).length>=3&&P(k,/^xc_poolladder/).length>=1&&decal(k,/xc_drain/).length===1);
 ok('S-02 길: 젖은 작은 발자국을 큰 발자국이 뒤따른다(작은 것이 더 멀리 간다)',s.length>=3&&b.length>=2&&s[s.length-1]>b[b.length-1]&&s[0]<=b[0],[s,b]);}
{const k='S-02-G',g=P(k,/^xc_opengate/),l=P(k,/^xc_streetlamp/);
 ok('S-02 호위: 열린 교문이 위 끝에 하나, 그 너머가 새벽빛으로 가장 밝다',g.length===1&&far(g[0],T)<=12&&light(k,g[0],3.6)&&glow(k).every(q=>far({x:q[0],y:q[1]},g[0])<=4.5||q[5]<=.40),g);
 ok('S-02 호위: 등굣길 가로등이 넷 넘게 켜졌고 건널목이 있다, 문방구와 자전거 세우는 곳',l.length>=4&&l.every(q=>light(k,q,2.6))&&decal(k,/xc_crosswalk/).length>=1&&P(k,/^xc_stationer/).length>=1&&P(k,/^xc_bikestand/).length>=1);}
// ---- 앞 심사 권고 셋 ---------------------------------------------------------------------------------------
const zp=(id,re)=>((D.zone[id]||{}).props||[]).filter(p=>re.test(p[0])),cv=v=>{const m=v.reduce((a,b)=>a+b,0)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)/m;};
{const t=zp('sz115-S02-8',/^s2_hang_tube/),h=q=>(q[3]?.up||0);
 ok('권고 S02-8: 천장 형광등이 영웅 가슴을 가로지르지 않는다 — 더 높고 짧은 등으로 모두 바뀌었다',t.length>=3&&t.every(q=>/hi$/.test(q[0])&&h(q)>=95),t.map(q=>[q[0],h(q)]));
 const a=D.art.s2_hang_tubehi,b=D.art.s2_hang_tube;ok('권고 S02-8: 새 등은 앞 등보다 폭이 좁다',!!a&&!!b&&a[3]<=b[3]*.8,[a,b]);}
{const B=zp('sz115-S02-5',/^s2_(fullboard|halfboard|bigboard)/),run=(f,a)=>B.filter(f).map(a).sort((x,y)=>x-y),gaps=v=>v.slice(1).map((x,i)=>x-v[i]),e=gaps(run(q=>Math.abs(q[1]-54)<.6,q=>q[2])),n=gaps(run(q=>Math.abs(q[2]-3)<.6,q=>q[1]));
 ok('권고 S02-5: 칠판 사이가 고르지 않고(흔들림 15% 넘게) 나가는 쪽으로 갈수록 좁아진다',e.length>=3&&n.length>=4&&cv([...e,...n])>=.15&&n.slice(0,2).reduce((a,b)=>a+b,0)/2<e.slice(-2).reduce((a,b)=>a+b,0)/2-.8,[e,n].map(v=>v.map(x=>+x.toFixed(1))));
 ok('권고 S02-5: 칠판 크기가 세 가지',new Set(B.map(q=>q[0].replace(/\d?_[nw]$/,''))).size===3,[...new Set(B.map(q=>q[0]))]);
 const F=(D.zone['sz115-S02-5'].decal||[]).filter(d=>/chalkfloor/.test(d[0])),w=F.map(d=>Math.max(d[3]-d[1],d[4]-d[2]));ok('권고 S02-5: 바닥 글씨도 크기가 넷 넘게 다르고 끝 쪽이 더 크다',new Set(w.map(v=>v.toFixed(1))).size>=4&&Math.max(...w)>=Math.min(...w)*1.5,w);}
{const p=(D.zone['sz115-P-4']||D.zone['sz115-P-4']||{}),f=(p.decal||[]).filter(d=>/xc_treadwear/.test(d[0]));ok('권고 P-4: 밋밋하던 바닥에 닳은 걸음 자리와 돌결이 있다(셋 넘게, 저마다 다른 크기)',f.length>=3&&new Set(f.map(d=>(d[3]-d[1]).toFixed(1))).size>=3,f.length);}
// ---- 심사 앞 다듬기: 끊긴 것·빈 것·잘린 빛 -----------------------------------------------------------------------
{const k='P-D',R=decal(k,/xc_rootrun/).map(d=>({...mid(d),h:(d[3]-d[1])/2})).sort((a,b)=>a.x-b.x),sp=P(k,/^xc_rootspine/);
 ok('다듬기 P-D: 굵은 뿌리가 토막이 아니라 길 양옆을 따라 위에서 코어까지 이어진 띠다(가운데 13~57 사이 빈틈 없음)',R.length>=3&&chain(R.map(r=>r.x),16,19.5,50.5)&&R.every(r=>r.h>=11),R);
 ok('다듬기 P-D: 솟은 마디는 저마다 그 줄기 위에 있다(길 가운데서 4~7.2칸)',sp.length>=6&&sp.every(q=>{const v=Math.abs(q.x-q.y)/Math.SQRT2;return v>=4&&v<=7.2;}),sp.map(q=>+(Math.abs(q.x-q.y)/Math.SQRT2).toFixed(1)));}
{const k='P-G',l=P(k,/^xc_guardlamp/),d=P(k,/^xc_exitarch/)[0],g=glow(k).filter(g=>far({x:g[0],y:g[1]},d)<=4.5);
 ok('다듬기 P-G: 통로 표시가 아래에서 문까지 이어지고, 바닥 틈으로 뿌리가 비친다',chain(along(k,/xc_guardline/),8,16,56)&&decal(k,/xc_rootcrack/).length>=3,along(k,/xc_guardline/));
 ok('다듬기 P-G: 지키는 등마다 서 있던 자리가 닳았다',l.length>=6&&l.every(q=>decal(k,/xc_postmark/).some(m=>far(mid(m),q)<=3)),decal(k,/xc_postmark/).length);
 ok('다듬기 P-G: 문 앞 빛이 희게 뜨지 않는다(웅덩이 세기 합 .26 아래, 문빛 깔개 진하기 .75 아래)',g.length>=1&&g.reduce((s,q)=>s+q[5],0)<=.26&&decal(k,/xc_thresholdlight/).every(m=>{const a=m.find(v=>v&&typeof v==='object'&&'a' in v);return(a?a.a:typeof m[5]==='number'?m[5]:1)<=.75;}),[g,decal(k,/xc_thresholdlight/)]);}
{const k='S-02-G';ok('다듬기 S-02-G: 학교 앞길 — 연석과 낙엽 줄이 길을 따라 끝까지 이어진다',chain(along(k,/xc_curbway/),8,16,56),along(k,/xc_curbway/));
 ok('다듬기 S-02-G: 등교 발자국이 교문 쪽으로 세 자리 넘게 이어지고, 은행나무가 길 양옆에 셋 넘게 섰다',along(k,/xc_schoolsteps/).length>=3&&P(k,/^xc_ginkgotree/).length>=3&&P(k,/^xc_ginkgotree/).some(q=>side(q)==='n')&&P(k,/^xc_ginkgotree/).some(q=>side(q)==='w'),P(k,/^xc_ginkgotree/));}
{const w=[];for(const k of ['S-01-D','P-D','P-G','S-02-G']){for(const g of glow(k)){let e=0;for(let r=.25;r<g[2];r+=.25)if(W.wall(L(k),g[0]+r,g[1],.05)||W.wall(L(k),g[0],g[1]+r,.05)){e=r;break;}if(e&&e<g[2]*.5)w.push([k,+g[0].toFixed(1),+g[1].toFixed(1),g[2],e]);}}ok('다듬기: 빛 웅덩이가 화면 앞쪽 벽(오른쪽 아래·왼쪽 아래)에 반 넘게 잘리지 않는다',!w.length&&all('S-01-D')>0,w);}
console.log(bad?'R1638(가) '+bad+'/'+n+' 실패':'R1638(가) '+n+'/'+n+' 통과');process.exit(bad?1:0);
