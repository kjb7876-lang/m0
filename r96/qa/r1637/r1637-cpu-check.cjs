// R1637 사몽역행 R-05·R-06·R-07 과 엔딩의 광장(B)·정화의 코어 길(D)·호위 길(G) 열두 구역 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 함께 본다. 여기서는 '열두 곳이 서로 다른 곳으로 보이는가', '그 장의 정본에 나온 장면이 실제로 놓였는가', '코어가 흐르는 길과 싸움터가 비었는가'를 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1637-pathsb.js',N=['RE-B','RE-D','RE-G','RF-B','RF-D','RF-G','RG-B','RG-D','RG-G','M-B','M-D','M-G'],ID=k=>(/-G$/.test(k)?'sz173-':'sz162-')+k,
 W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},all=k=>(Z(k).props||[]).length,
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),glow=k=>Z(k).glow||[],
 light=(k,p,d,f=()=>true)=>!!p&&glow(k).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,g,b]=rgb(c);return r>b*1.4;},cold=c=>{const[r,g,b]=rgb(c);return b>r;},L=k=>W.layoutOf(ID(k)),entry=k=>L(k).entry,
 back=(k,q)=>/_[nw]$/.test(q.k)&&W.wall(L(k),q.x-(/_w$/.test(q.k)?1.9:0),q.y-(/_n$/.test(q.k)?1.9:0),.05),
 near=(k,c)=>Math.min(1e9,...(Z(k).solid||[]).map(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3])))),
 C={x:30.5,y:30.5},T={x:14.06,y:14.06},side=q=>q.x>q.y?'n':'w';
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1637/r1637-cpu-check.cjs'));
ok('열두 구역이 실제 게임에 있는 구역이고 모두 꾸며졌다',N.every(k=>W.zones.has(ID(k))&&all(k)>=14),N.map(k=>[k,W.zones.has(ID(k)),all(k)]));
// ---- 서로 다른 곳 ---------------------------------------------------------------------------------
{const every=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('열두 구역의 바닥·벽 그림이 서로도, 다른 모든 구역과도 다르다',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const cap=N.map(k=>Z(k).cap?.color??Z(k).cap);ok('벽 윗면 빛깔도 모두 다르다',cap.every(c=>c!==undefined)&&new Set(cap).size===12,cap);}
const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,'');
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.34)w.push([N[i],N[j],c]);}
 ok('두 구역을 어떻게 짝지어도 물건 갈래가 셋에 하나 넘게 겹치지 않는다(광장끼리·길끼리 포함)',!w.length,w);}
{const own=N.map(k=>[k,[...new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>/^xb_/.test(q)))].filter(q=>N.every(j=>j===k||!P(j,/./).some(p=>base(p.k)===q)))]);ok('구역마다 그곳에만 있는 새 조형물이 셋 넘게 있다',own.every(([,v])=>v.length>=3),own.map(([k,v])=>[k,v.length]));}
{const hue=N.map(k=>{const g=[...glow(k)].sort((a,b)=>b[2]*b[3]*b[5]-a[2]*a[3]*a[5]).slice(0,4).map(g=>rgb(g[4]));return g.length?[0,1,2].map(i=>Math.round(g.reduce((s,c)=>s+c[i],0)/g.length/24)).join():null;}),c={};hue.forEach(h=>c[h]=(c[h]||0)+1);
 ok('같은 장의 세 구역은 빛의 색조가 서로 다르다',[0,3,6,9].every(i=>hue[i]&&new Set(hue.slice(i,i+3)).size===3),hue);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}for(const[q,v]of Object.entries(c))if(v>8)w.push([k,q,v]);}ok('같은 조형물을 여덟 넘게 늘어놓지 않았다',!w.length&&all('RE-B')>0,w);}
{const w=N.map(k=>[k,glow(k).length,Math.max(0,...glow(k).map(g=>Math.max(g[2],g[3]))),Math.max(0,...glow(k).map(g=>g[5]))]).filter(([,c,r,a])=>c<4||c>16||r>8||a>.5);ok('빛은 구역마다 넷에서 열여섯까지, 반지름 8칸·세기 .5 아래',!w.length,w);}
ok('장면에 맞지 않는 물건이 없다(오벨리스크·나무 상자·횃불·벽걸이 불·소용돌이), 피분수·육망성·악마화 나무는 1부에만',N.every(k=>all(k)&&!P(k,/crate_|workbench|:tree|:well|obelisk|torch|brazier|_fire\d|bloodfount|hexagram|demontree/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('계단은 맵을 옮기는 자리에만: 열두 곳에는 계단 조형물이 없다',N.every(k=>all(k)&&!P(k,/stair/).length));
ok('첨단 기계(드론·포탑·홀로그램)는 없다. 기계는 검은 공방의 멈춘 쇠 기계뿐',N.every(k=>all(k)&&!P(k,/drone|turret|holo|server|quantum/).length)&&N.filter(k=>P(k,/^xb_(gear|furnace|hammer)/).length).join()==='RG-D',N.filter(k=>P(k,/^xb_(gear|furnace|hammer)/).length));
// ---- 싸움터와 길 -------------------------------------------------------------------------------------
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){for(let t=12;t<=61;t+=.5){const d=near(k,{x:t,y:t});if(d<2.6){w.push([k,t,+d.toFixed(2)]);break;}}}ok('코어가 흐르고 호위하는 길: 가운데 줄에서 두 칸 반 안에 막는 물건이 없다(위 끝~코어)',!w.length&&all('RE-D')>0,w);}
{const w=[];for(const k of N.filter(k=>/-B$/.test(k))){const s=[];for(let a=0;a<360;a+=10){const p={x:C.x+17*Math.cos(a/57.3),y:C.y+17*Math.sin(a/57.3)};if(near(k,p)>=1.2)s.push(a);}if(s.length<28)w.push([k,s.length]);const e=entry(k);for(let t=0;t<=1;t+=.05){const p={x:e.x+(40-e.x)*t,y:e.y+(40-e.y)*t};if(near(k,p)<1.1){w.push([k,'들어오는 길',+t.toFixed(2)]);break;}}}ok('광장: 열일곱 칸 둘레를 한 바퀴 돌 수 있고 들어오는 길이 트였다',!w.length&&all('RE-B')>0,w);}
{const w=N.map(k=>[k,(Z(k).solid||[]).reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0)/(/-B$/.test(k)?2781:2170)]).filter(([k,v])=>v>.10||!all(k));ok('막는 자리는 바닥의 열에 하나를 넘지 않는다(싸울 자리)',!w.length,w.map(([k,v])=>[k,+v.toFixed(3)]));}
{const w=[];for(const k of N)for(const p of [entry(k),L(k).samongR103?.exit,L(k).samongR103?.core].filter(Boolean))if(near(k,p)<1.2||!all(k))w.push([k,p.x,p.y]);ok('경계: 들어온 곳·나가는 곳·코어 자리 곁 1.2칸은 비었다',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const b=[[12,28],[28,44],[44,64]].map(([a,c])=>(Z(k).props||[]).filter(p=>(p[1]+p[2])/2>=a&&(p[1]+p[2])/2<c&&!/_hang_/.test(p[0])));if(b.some(v=>v.length<3)||new Set(b.map(v=>[...new Set(v.map(p=>base(p[0])))].sort().join())).size<3)w.push([k,b.map(v=>v.length)]);}ok('길은 위·가운데·아래 세 토막의 장면이 서로 다르다(한 줄 되풀이 없음)',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const s=(Z(k).props||[]).filter(p=>/_[nw]$/.test(p[0]));if(!s.some(p=>/_n$/.test(p[0]))||!s.some(p=>/_w$/.test(p[0])))w.push(k);}ok('길 양쪽 벽에 모두 장면이 있다',!w.length&&all('RE-D')>0,w);}
// ---- R-05 승전 행진과 난파선 -------------------------------------------------------------------------------
{const k='RE-B',l=P(k,/^xb_wreck$/),s=P(k,/^xb_stall/),g=decal(k,/xb_gouge/),m=decal(k,/xb_marchring/);
 // R-01 광장이 전차대라서(같은 묶음 심사에서 겹쳐 보인다) R-05 광장은 '승전 행진 한복판에 처박힌 기관차'로 한다
 ok('R-05 광장: 승전 행진 한복판에 탈선한 기관차 하나가 처박혔다 — 광장의 중심이고 불이 켜져 있다',l.length===1&&far(l[0],C)<=6&&light(k,l[0],5,warm)&&!decal(k,/turntable/).length,l);
 ok('R-05 광장: 끊긴 선로 끝에서 바닥을 갈아엎은 고랑이 기관차까지 이어진다',g.length===1&&far(mid(g[0]),l[0])<=11&&g[0][3]-g[0][1]>=10&&decal(k,/xb_rail/).length>=1&&s.length>=3&&s.every(q=>back(k,q)||q.o.w),[g,s.length]);
 ok('R-05 광장: 행진하던 발자국이 한 바퀴 돌고, 버려진 북과 나팔·빈 사열대·찢긴 깃발이 남았다',m.length===1&&far(mid(m[0]),C)<=1&&m[0][3]-m[0][1]>=24&&P(k,/^xb_bassdrum/).length>=2&&P(k,/^xb_horn/).length>=2&&P(k,/^xb_stand/).length>=1&&P(k,/^xb_flagpole/).length>=4);}
{const k='RE-D',g=decal(k,/xb_gap/);
 ok('R-05 길: 선로가 길을 따라 이어지다 한 번 끊기고, 그 위에 누군가 그려 준 발판이 있다',decal(k,/xb_diagrail/).length>=5&&g.length===1&&Math.abs(mid(g[0]).x-mid(g[0]).y)<=1,[decal(k,/xb_diagrail/).length,g]);
 ok('R-05 길: 대피 벽감이 양쪽에 여섯 넘게, 사람 없는 손수레 차가 하나, 신호등이 있다',P(k,/^xb_niche/).length>=6&&new Set(P(k,/^xb_niche/).map(q=>q.k.slice(-1))).size===2&&P(k,/^xb_handcar/).length===1&&P(k,/^xb_blocksig/).length>=1);}
{const k='RE-G',d=P(k,/^xb_exitdoor/);
 ok('R-05 호위: 대피자들의 비상구가 위 끝 벽에 하나, 그 빛이 가장 밝다',d.length===1&&far(d[0],T)<=12&&back(k,d[0])&&light(k,d[0],3)&&glow(k).every(g=>far({x:g[0],y:g[1]},d[0])<=4||g[5]<=.42),d);
 ok('R-05 호위: 응급 침상과 물품 보관함, 두고 간 짐',P(k,/^xb_triage/).length>=1&&P(k,/^xb_lockers/).length>=2&&P(k,/^re_bags/).length>=1);}
// ---- R-06 전기집과 원고지 살의 저자 ----------------------------------------------------------------------------
{const k='RF-B',b=P(k,/^xb_giantbook/),m=P(k,/^xb_plinth\d/);
 ok('R-06 광장: 거대하게 펼쳐진 위인전 하나가 광장의 중심(R-04 광장의 꽂힌 만년필과 겹치지 않게 펜은 없다)',b.length===1&&far(b[0],C)<=9&&light(k,b[0],4)&&!P(k,/pen$/).length,b);
 ok('R-06 광장: 서명만 남은 여섯 거장의 받침대가 여섯, 저마다 다르다',m.length===6&&new Set(m.map(q=>q.k)).size===6,m.length);
 ok('R-06 광장: 갓등 켜진 열람 책상과 사다리, 둘레에 글줄이 돈다',P(k,/^xb_readdesk/).length>=3&&P(k,/^xb_ladder/).length>=2&&decal(k,/xb_scriptring/).length===1);}
{const k='RF-D';
 {const B=decal(k,/xb_bloodtype/),L=decal(k,/xb_typelines/).map(d=>(d[1]+d[3])/2).sort((a,b)=>b-a),b=B.length?(B[0][1]+B[0][3])/2:0,pr=P(k,/^xb_press/)[0]||{x:99,y:99};
 ok('R-06 길: 피는 아래에 한 번 떨어지고, 거기서 이어진 활자 줄이 끊기지 않고 위쪽 인쇄기까지 올라간다',B.length===1&&L.length>=4&&b-L[0]>6&&b-L[0]<11&&L.slice(1).every((t,i)=>Math.abs(L[i]-t-8)<.05)&&L[L.length-1]-(pr.x+pr.y)/2<7,[b,L,pr.x,pr.y]);}
 ok('R-06 길: 활자판 인쇄기 하나, 널어 말리는 교정지가 넷 넘게, 활자장이 둘 넘게',P(k,/^xb_press/).length===1&&P(k,/^xb_dryline/).length>=4&&P(k,/^xb_typecab/).length>=2);}
{const k='RF-G',c=P(k,/^xb_canvas\d/),g=P(k,/^rf_guestchair/);
 ok('R-06 호위: 여섯 화가의 화폭이 꼭 여섯, 저마다 다르고 양쪽 벽에 나뉘었다',c.length===6&&new Set(c.map(q=>q.k.replace(/_[nw]$/,''))).size===6&&new Set(c.map(q=>q.k.slice(-1))).size===2,c.map(q=>q.k));
 ok('R-06 호위: 여섯 붓길이 위 끝의 빈 의자 하나로 모인다',decal(k,/xb_sixstroke/).length>=4&&g.length===1&&far(g[0],T)<=9&&light(k,g[0],2.5,warm),g);}
// ---- R-07 책등에서 풀린 귀환길 ---------------------------------------------------------------------------------
{const k='RG-B',s=P(k,/^xb_bigsignal/);
 ok('R-07 광장: 파란불이 꺼진 교차로 — 쓰러진 큰 보행 신호기 하나, 한가운데 건널목',s.length===1&&decal(k,/xb_scramble/).length===1&&far(mid(decal(k,/xb_scramble/)[0]),C)<=1,s);
 ok('R-07 광장: 검은 빗물 웅덩이에 젖은 교정쇄가 있다, 가게는 모두 셔터를 내렸다',decal(k,/xb_puddle/).length>=3&&decal(k,/xb_proofs/).length>=2&&P(k,/^xb_shutter/).length>=4);
 ok('R-07 광장: 빛은 차갑고, 켜져 있는 창 하나만 따뜻하다',glow(k).filter(g=>cold(g[4])).length>=3&&glow(k).filter(g=>warm(g[4])).length>=1&&glow(k).filter(g=>warm(g[4])).length<=3);}
{const k='RG-D',c=P(k,/^rg_mendchair/);
 ok('R-07 길: 검은 공방 — 멈춘 톱니가 셋 넘게, 식은 화덕, 떨어진 철문 하나',P(k,/^xb_gear/).length>=3&&P(k,/^xb_furnace/).length>=1&&P(k,/^xb_irondoor/).length===1);
 {const G=decal(k,/xb_cogfloor/).map(d=>[(d[1]+d[3])/2,(d[2]+d[4])/2,(d[3]-d[1])/2-.42]).sort((a,b)=>b[0]+b[1]-a[0]-a[1]),H=decal(k,/xb_gearprint/).map(d=>[(d[1]+d[3])/2,(d[2]+d[4])/2]),gap=G.slice(1).map((g,i)=>Math.hypot(g[0]-G[i][0],g[1]-G[i][1])-g[2]-G[i][2]),off=gap.map((v,i)=>[v,i]).filter(v=>Math.abs(v[0]+.25)>.35);
 ok('R-07 길: 바닥에 박힌 톱니들이 이를 맞물리고 이어지다 딱 한 곳이 비어 있고, 그 빈자리에 녹 자국과 의자가 있다',G.length>=6&&off.length===1&&H.length===1&&c.length===1&&(()=>{const i=off[0][1],m=[(G[i][0]+G[i+1][0])/2,(G[i][1]+G[i+1][1])/2];return Math.hypot(H[0][0]-m[0],H[0][1]-m[1])<7&&Math.hypot(c[0].x-H[0][0],c[0].y-H[0][1])<7})(),[gap,H]);}
 ok('R-07 길: 방금 누가 일어난 의자 하나에만 따뜻한 등',c.length===1&&light(k,c[0],2,warm),c);}
{const k='RG-G';
 ok('R-07 호위: 정원 오르막에 물감으로 찍은 별과 디딤돌이 길을 따라 이어진다',decal(k,/xb_steppath/).length>=5&&decal(k,/xb_starpaint/).length>=5,[decal(k,/xb_steppath/).length,decal(k,/xb_starpaint/).length]);
 ok('R-07 호위: 잘린 밑동에 돋은 새순, 돌등, 멈춘 해시계',P(k,/^xb_sprout/).length>=1&&P(k,/^xb_stonelamp/).length>=3&&P(k,/^xb_sundial/).length===1);}
// ---- 엔딩 미카엘라의 귀환 ----------------------------------------------------------------------------------
{const k='M-B',d=P(k,/^xb_door\d/);
 ok('엔딩 광장: 저마다의 주인에게 돌아간 문이 여섯, 모두 다르고 문마다 빛이 샌다',new Set(d.map(q=>q.k.replace(/_[nw]$/,''))).size===6&&d.every(q=>light(k,q,3.4)),d.map(q=>q.k));
 ok('엔딩 광장: 한가운데에 베어 끊긴 검은 매듭(굵은 밧줄), 실 끝은 문 쪽으로 흩어졌다',P(k,/^xb_cutrope/).length===1&&far(P(k,/^xb_cutrope/)[0],C)<=6&&decal(k,/xb_threads/).length===1,P(k,/^xb_cutrope/));
 ok('엔딩 광장: 흰 가운을 걸쳐 둔 의자 하나',P(k,/^xb_coatchair/).length===1);}
{const k='M-D',b=P(k,/^xb_nightbed\d/);
 ok('엔딩 길: 재워 보낸 이들의 빈 침대가 넷 넘게, 머리맡 물건이 셋 넘게 다르다',b.length>=4&&new Set(b.map(q=>q.k.replace(/_[nw]$/,''))).size>=3&&b.every(q=>back(k,q)),b.map(q=>q.k));
 ok('엔딩 길: 침대 곁마다 지켜보던 의자, 밤의 창과 작은 등',P(k,/^xb_watchchair/).length>=3&&P(k,/^xb_nightpane/).length>=3&&glow(k).filter(g=>warm(g[4])).length>=3);}
{const k='M-G',d=P(k,/^xb_lightdoor/),v=P(k,/^xb_world\d/);
 ok('엔딩 호위: 흰빛의 문이 위 끝에 하나, 가장 밝다',d.length===1&&far(d[0],T)<=12&&glow(k).filter(g=>far({x:g[0],y:g[1]},d[0])<=5).some(g=>g[5]>=.4),d);
 ok('엔딩 호위: 지나온 세계가 비치는 창이 여섯, 모두 다르다',v.length===6&&new Set(v.map(q=>q.k.replace(/_[nw]$/,''))).size===6,v.map(q=>q.k));
 ok('엔딩 호위: 창 여섯이 길 양옆에 셋씩 마주 서고, 저마다 바닥에 다른 빛을 흘린다',v.every(q=>Math.abs(q.x-q.y)>6&&Math.abs(q.x-q.y)<13)&&v.filter(q=>q.x>q.y).length===3&&new Set(decal(k,/s2_moonpatch/).map(d=>(d[5]||{}).color)).size===6,v.map(q=>[q.k,+(q.x-q.y).toFixed(1)]));
 {const F=decal(k,/xb_homesteps/).map(d=>(d[1]+d[3])/2).sort((a,b)=>a-b);ok('엔딩 호위: 돌아간 이들의 발자국이 빛길을 따라 문 앞까지 끊기지 않고 이어진다',F.length>=5&&F[0]<15&&F.slice(1).every((t,i)=>t-F[i]<=8.05),F);}
 ok('엔딩 호위: 문에서 흘러나온 빛길이 길을 따라 이어지고, 위로 갈수록 밝다',decal(k,/xb_lightroad/).length>=3&&(()=>{const u=glow(k).filter(g=>(g[0]+g[1])/2<26),b=glow(k).filter(g=>(g[0]+g[1])/2>44),s=v=>v.reduce((a,g)=>a+g[2]*g[3]*g[5],0);return s(u)>s(b);})(),decal(k,/xb_lightroad/).length);}
console.log(bad?'R1637 '+bad+'/'+n+' 실패':'R1637 '+n+'/'+n+' 통과');process.exit(bad?1:0);
