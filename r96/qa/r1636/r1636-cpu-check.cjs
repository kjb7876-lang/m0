// R1636 사몽역행 R-01·R-03·R-04 의 덧구역 아홉(광장 B · 정화의 코어 길 D · 호위 길 G) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '아홉 곳이 저마다 다른 장소로 보이는가',
//  '싸우는 자리와 코어 길이 비었는가', '그 장의 정본에 있는 장면인가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,500)));};
const FILE='samong-set-r1636-pathsa.js',B=['sz162-RA-B','sz162-RC-B','sz162-RD-B'],DD=['sz162-RA-D','sz162-RC-D','sz162-RD-D'],G=['sz173-RA-G','sz173-RC-G','sz173-RD-G'],N=[...B,...DD,...G],LANE=[...DD,...G],
 W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[k]||{},P=(k,re=/./)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),
 far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,L=k=>W.layoutOf(k),X=k=>L(k).samongR103,decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},warm=c=>{const[r,,b]=rgb(c);return r>b*1.45;},cold=c=>{const[r,,b]=rgb(c);return b>=r;},
 light=(k,p,d,f=()=>true)=>!!p&&(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rd2=(s,x,y)=>Math.hypot(Math.max(s[0]-x,0,x-s[2]),Math.max(s[1]-y,0,y-s[3])),clear=(k,c,r)=>(Z(k).solid||[]).filter(s=>rd2(s,c.x,c.y)<=r),
 base=k=>k.replace(/_[nswe]$/,'').replace(/\d+[a-z]?$/,''),kin=k=>new Set(P(k).map(p=>base(p.k)).filter(q=>!/_hang_/.test(q))),own=k=>new Set([...kin(k)].filter(q=>/^xa_/.test(q))),C={x:30.5,y:30.5},ang=p=>Math.atan2(p.y-C.y,p.x-C.x);
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS.slice(-3));
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1636/r1636-cpu-check.cjs'));
// ---- 아홉 곳이 저마다 다른 장소 -----------------------------------------------------------------------
ok('아홉 구역이 모두 꾸며졌다(조형물 열둘 넘게, 일흔 아래)',N.every(k=>P(k).length>=12&&P(k).length<=70),N.map(k=>[k,P(k).length]));
{const every=Object.entries(D.look),mine=N.map(k=>D.look[Z(k).look]?.file);ok('바닥·벽 그림이 서로도, 다른 모든 구역과도 다르다',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const w=[];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=own(N[i]),c=[...a].filter(q=>own(N[j]).has(q));if(!a.size||c.length)w.push([N[i],N[j],c]);}ok('아홉 곳은 새 조형물을 하나도 나눠 쓰지 않는다(겉모습이 같은 덧구역 없음)',!w.length,w.slice(0,6));}
{const all=Object.keys(D.zone),w=N.map(k=>[k,[...own(k)].filter(q=>!all.some(z=>z!==k&&kin(z).has(q))).length]).filter(([,c])=>c<4);ok('구역마다 다른 어디에도 없는 새 조형물 갈래가 넷 넘게',!w.length,w);}
{const w=N.map(k=>[k,P(k).filter(p=>!/^xa_/.test(p.k)).length,P(k).length]).filter(([,a,b])=>!b||a/b>.35);ok('다른 구역에서 빌린 물건은 셋에 하나 아래',!w.length,w);}
{const mood=k=>{const s=[0,0,0];let t=0;for(const g of Z(k).glow||[]){const w=g[2]*g[3]*g[5],c=rgb(g[4]);t+=w;c.forEach((v,i)=>s[i]+=v*w);}const m=Math.max(...s)||1;return s.map(v=>v/m*255);},w=[];
 for(const c of['RA','RC','RD']){const q=N.filter(k=>k.includes('-'+c+'-'));for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=mood(q[i]),b=mood(q[j]),d=Math.hypot(...a.map((v,h)=>v-b[h]));if(!(d>=42))w.push([q[i],q[j],Math.round(d)]);}}
 ok('같은 장의 세 곳은 빛깔이 서로 다르다',!w.length,w);}
{const w=[];for(const k of N){const c={};for(const p of P(k)){const q=p.k.replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}for(const[q,v]of Object.entries(c))if(v>8)w.push([k,q,v]);}ok('같은 그림을 한 구역에 여덟 넘게 늘어놓지 않았다',!w.length&&P(N[0]).length>0,w);}
{const w=N.map(k=>{const g=Z(k).glow||[];return[k,g.length,Math.max(0,...g.map(q=>Math.max(q[2],q[3]))),Math.max(0,...g.map(q=>q[5]))];}).filter(([,c,r,a])=>c<6||c>16||r>8||a>.5);ok('빛은 여섯에서 열여섯까지, 반지름 8칸·세기 .5 아래',!w.length,w);}
ok('장에 맞지 않는 물건이 없다(중세 화로·오벨리스크·기계병·피의 제단·육망성)',N.every(k=>P(k).length&&!P(k,/crate_|obelisk|torch|brazier|drone|turret|hexagram|bloodaltar/).length));
// ---- 싸우는 자리와 길 -------------------------------------------------------------------------------
{const w=[];for(const k of LANE){const c=X(k).core,h=(Z(k).solid||[]).filter(s=>{for(let t=0;t<=1;t+=.01){const x=4+(c.x-4)*t,y=4+(c.y-4)*t;if(rd2(s,x,y)<5)return true;}return false;});if(!P(k).length||h.length)w.push([k,h.slice(0,4)]);}ok('코어 길: 쏟아지는 끝에서 코어까지 곧은 길 양쪽 다섯 칸이 비었다',!w.length,w);}
{const w=LANE.map(k=>[k,P(k).length?clear(k,X(k).core,6.5).length:-1]).filter(q=>q[1]);ok('코어 둘레 여섯 칸 반이 비었다',!w.length,w);}
{const w=[];for(const k of LANE){const f=L(k).floorCells,m=Math.min(...f.map(([a,b])=>a+b)),t=f.filter(([a,b])=>a+b<=m+5),hit=t.filter(([a,b])=>(Z(k).solid||[]).some(s=>rd2(s,a+.5,b+.5)<.4));if(!P(k).length||hit.length)w.push([k,hit.length,t.length]);}ok('몹이 솟는 위쪽 끝 자리를 하나도 막지 않았다',!w.length,w);}
{const w=[];for(const k of B){const s=(Z(k).solid||[]).filter(q=>{const d=rd2(q,C.x,C.y);return d<20;}),area=s.reduce((a,q)=>a+(q[2]-q[0])*(q[3]-q[1]),0),ring=s.filter(q=>{const d=rd2(q,C.x,C.y);return d>6&&d<15;});if(!P(k).length||area>75||ring.length>6)w.push([k,Math.round(area),ring.length]);}ok('광장: 가운데 주인공 말고는 싸우는 고리(6~15칸)에 막는 것이 여섯 아래',!w.length,w);}
{const w=[];for(const k of N){if(!P(k).length){w.push([k,'빈 구역']);continue;}const lay=L(k),sol=Z(k).solid||[],no=(x,y)=>W.wall(lay,x,y,.45)||sol.some(s=>x>s[0]-.45&&x<s[2]+.45&&y>s[1]-.45&&y<s[3]+.45),S=lay.entry,key=(x,y)=>x+','+y,q=[[Math.round(S.x*2),Math.round(S.y*2)]],seen=new Set([key(...q[0])]);
 while(q.length){const[a,b]=q.pop();for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=a+i,v=b+j;if(!seen.has(key(u,v))&&!no(u/2,v/2)){seen.add(key(u,v));q.push([u,v]);}}}
 const goal=k.endsWith('-B')?[['출구',X(k).exit],['가운데 둘레',{x:C.x+9,y:C.y}],['서쪽',{x:7,y:C.y}]]:[['코어',X(k).core],['위쪽 끝',{x:14.06,y:14.06}]];for(const[m,g]of goal){let hit=false;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)hit=hit||seen.has(key(Math.round(g.x*2)+i,Math.round(g.y*2)+j));if(!hit)w.push([k,m]);}}
 ok('들어온 곳에서 나가는 곳·코어·위쪽 끝까지 걸어서 닿는다',!w.length,w);}
{const w=[];for(const k of N)for(const m of W.marks(k)){if(clear(k,m,m.r*.6).length)w.push([k,m.k]);}ok('들고 나는 자리·코어·조각 자리를 막은 물건이 없다',!w.length&&P(N[0]).length>0,w);}
// 길은 리듬: 위·가운데·아래가 서로 다른 장면
{const w=[];for(const k of LANE){const t=[[],[],[]];for(const p of P(k,/^xa_/)){const s=(p.x+p.y)/2;t[s<24?0:s<44?1:2].push(base(p.k));}const u=t.map(q=>new Set(q)),sole=u.map((q,i)=>[...q].filter(v=>u.every((o,j)=>j===i||!o.has(v))).length);if(u.some(q=>q.size<2)||sole.filter(v=>v>=1).length<2)w.push([k,u.map(q=>[...q]),sole]);}ok('길: 위·가운데·아래 세 토막이 저마다 다른 장면이다',!w.length,w);}
// ---- R-01 어제의 승강장 ------------------------------------------------------------------------------
{const k='sz162-RA-B',t=decal(k,/xa_turntable/),r=decal(k,/xa_track/),h=P(k,/^xa_turnhut/),d=P(k,/^ra_door\d/);
 ok('전차대: 한가운데 둥근 전차대가 하나, 지름 열두 칸 넘게',t.length===1&&far(mid(t[0]),C)<=1&&t[0][3]-t[0][1]>=12,t);
 ok('전차대: 선로가 여섯 갈래 넘게 뻗고, 갈래마다 끝이 다르다',r.length>=6&&new Set(r.map(q=>Math.round(Math.atan2(mid(q).y-C.y,mid(q).x-C.x)*4/Math.PI))).size>=6,r.map(mid));
 ok('전차대: 여섯 세계의 문이 서로 다른 문으로 둘레에 섰다',new Set(d.map(q=>q.k)).size===6&&d.every(q=>far(q,C)>=20),d.map(q=>[q.k,q.x,q.y]));
 ok('전차대: 조종실은 하나, 가운데 둘레에. 신호기·선로전환기·역 이름판이 있다',h.length===1&&far(h[0],C)<=9&&P(k,/^xa_semaphore/).length>=2&&P(k,/^xa_ptlever/).length>=3&&P(k,/^xa_yestersign/).length>=1);
 ok('전차대: 열차는 어디에도 없다',P(k).length>0&&!P(k,/train|car\d|loco|engine/).length);}
{const k='sz162-RA-D',s=decal(k,/xa_teal(bend|stream)/),u=P(k,/^xa_upsidepic/);
 ok('도화지 길: 청록 물감이 위에서 코어까지 이어 흐른다(토막 넷 넘게, 틈 없이)',s.length>=4&&(()=>{const o=[...s].sort((a,b)=>mid(a).x+mid(a).y-mid(b).x-mid(b).y),q=o.map(mid);return o.every((d,i)=>!i||(o[i-1][3]-d[1]>=1.5&&o[i-1][4]-d[2]>=1.5))&&q[0].x<20&&q[q.length-1].x>42;})(),s.map(mid));
 ok('도화지 길: 거꾸로 걸린 그림이 여섯 넘게, 그림 세 가지가 섞였다',u.length>=6&&u.every(q=>q.o.w)&&new Set(u.map(q=>q.k.replace(/_[nw]$/,''))).size>=3,u.length);
 ok('도화지 길: 쓰러진 물감 드럼에서 물이 시작되고, 커다란 붓과 종이 두루마리가 있다',P(k,/^xa_tipdrum/).some(q=>q.x+q.y<50)&&P(k,/^xa_giantbrush/).length>=1&&P(k,/^xa_paperroll/).length>=2);
 ok('도화지 길: 바닥 조명이 그림을 비춘다(넷 넘게)',P(k,/^xa_picspot/).length>=4&&P(k,/^xa_picspot/).every(q=>light(k,q,3)));}
{const k='sz173-RA-G',d=P(k,/^xa_ghdoor/),b=P(k,/^xa_bloombed/);
 ok('온실: 열린 온실 문은 하나, 오르는 길 끝에서 가장 따뜻하게 빛난다',d.length===1&&d[0].x+d[0].y<40&&light(k,d[0],4,warm),d);
 ok('온실: 해바라기가 자란 병원 침대가 둘 넘게, 해바라기 화단이 다섯 넘게',b.length>=2&&P(k,/^xa_sunbox/).length>=5,[b.length,P(k,/^xa_sunbox/).length]);
 ok('온실: 도겸이 그려 넣은 흰 의자 하나, 옮겨심기 작업대',P(k,/^xa_whitechair/).length===1&&P(k,/^xa_potbench/).length>=1);
 ok('온실: 아래는 눈이 남고 위는 없다(봄으로 오른다)',decal(k,/snow/).length>=2&&decal(k,/snow/).every(q=>mid(q).x+mid(q).y>66),decal(k,/snow/).map(mid));}
// ---- R-03 관람석·판결·푸른 물감 ------------------------------------------------------------------------
{const k='sz162-RC-B',c=P(k,/^xa_bigchand/),g=P(k,/^xa_giltchair/);
 ok('무너진 관람석: 떨어진 거대한 샹들리에가 한가운데 하나, 바닥이 둘레로 갈라졌다',c.length===1&&far(c[0],C)<=3&&decal(k,/xa_impact/).length===1&&light(k,c[0],3,warm),c);
 ok('무너진 관람석: 쏟아진 금박 의자가 꼭 열여섯',g.length===16,g.length);
 ok('무너진 관람석: 의자는 샹들리에 둘레에 흩어졌고 한 줄로 서지 않았다',g.length===16&&g.every(q=>far(q,C)>=5&&far(q,C)<=25)&&new Set(g.map(q=>Math.round((ang(q)+Math.PI)/(Math.PI/4))%8)).size>=6&&new Set(g.map(q=>Math.round(far(q,C)))).size>=6);
 ok('무너진 관람석: 텅 빈 특별석이 북쪽·서쪽 벽에 셋 넘게, 밀랍과 수정 조각',P(k,/^xa_opbox/).length>=3&&P(k,/^xa_opbox/).some(q=>/_n$/.test(q.k))&&P(k,/^xa_opbox/).some(q=>/_w$/.test(q.k))&&P(k,/^xa_waxlump/).length>=2&&P(k,/^xa_crystal/).length>=2);}
{const k='sz162-RC-D',f=P(k,/^xa_papercascade/),s=P(k,/^xa_stamppress/);
 ok('판결문 서고: 열린 서랍에서 종이가 폭포로 쏟아지는 곳이 셋 넘게, 벽에 붙었다',f.length>=3&&f.every(q=>/_[nw]$/.test(q.k)),f.map(q=>q.k));
 ok('판결문 서고: 도장 찍는 기계는 하나, 붉은 빛',s.length===1&&light(k,s[0],3,c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;}),s);
 ok('판결문 서고: 문서 수레·바퀴 사다리·서기 책상·묶음 더미',['doccart','shelfladder','clerkdesk','docbundle'].every(q=>P(k,new RegExp('^xa_'+q)).length>=1),['doccart','shelfladder','clerkdesk','docbundle'].map(q=>P(k,new RegExp('^xa_'+q)).length));
 ok('판결문 서고: 초록 갓등이 셋 넘게 켜졌다',(Z(k).glow||[]).filter(g=>{const[r,q,b]=rgb(g[4]);return q>r*1.08&&q>b*1.08;}).length>=3);}
{const k='sz173-RC-G',w=P(k,/^xa_paperwit/);
 ok('푸른 골목: 종이 증인 셋은 저마다 다른 곳을 본다',w.length>=3&&new Set(w.map(q=>q.k)).size>=3,w.map(q=>q.k));
 ok('푸른 골목: 면이 어긋난 집이 넷 넘게, 앞모습·옆모습 두 장 병풍이 하나 넘게',P(k,/^xa_cubehouse/).length>=4&&P(k,/^xa_twinscreen/).length>=1);
 ok('푸른 골목: 매듭 끈 달린 푸른 물감 통이 셋 넘게, 꺾인 가로등이 넷 넘게',P(k,/^xa_bluepail/).length>=3&&P(k,/^xa_bentlamp/).length>=4);
 ok('푸른 골목: 빛은 열에 일곱이 푸르다',(Z(k).glow||[]).length>0&&Z(k).glow.filter(g=>cold(g[4])).length/Z(k).glow.length>=.7);}
// ---- R-04 원고지·공방·옛집 ---------------------------------------------------------------------------
{const k='sz162-RD-B',p=P(k,/^xa_fountainpen/);
 ok('원고지 광장: 만년필 하나가 한가운데 꽂혔고 잉크가 번졌다',p.length===1&&far(p[0],C)<=2.5&&decal(k,/xa_inkburst/).length===1,p);
 ok('원고지 광장: 마지막 빈칸은 하나, 붉은 테두리로 비어 있고 그 위에 아무것도 없다',decal(k,/xa_lastbox/).length===1&&!clear(k,mid(decal(k,/xa_lastbox/)[0]),1.5).length,decal(k,/xa_lastbox/));
 ok('원고지 광장: 구겨진 원고·엎어진 잉크병·말려 올라온 종이·활자',['crumple','inkwell','pagecurl','typeblock'].every(q=>P(k,new RegExp('^xa_'+q)).length>=2),['crumple','inkwell','pagecurl','typeblock'].map(q=>P(k,new RegExp('^xa_'+q)).length));}
{const k='sz162-RD-D',f=P(k,/^xa_furnace/);
 ok('검은 공방: 입 벌린 화로가 셋 넘게 벽에 붙어 주황빛으로 탄다',f.length>=3&&f.every(q=>/_[nw]$/.test(q.k)&&light(k,q,3.2,warm)),f);
 ok('검은 공방: 무너진 길바닥 조각이 화로로 쏟아진다. 톱니·풀무·쇳물 바가지',P(k,/^xa_roadslab/).length>=3&&P(k,/^xa_gearwall/).length>=2&&P(k,/^xa_bellows/).length>=1&&P(k,/^xa_ladle/).length>=1);}
{const k='sz173-RD-G',g=P(k,/^xa_homegate/),t=P(k,/^xa_lowtable/),w=P(k,/^xa_openwindow/);
 ok('옛집: 열린 대문은 하나, 오르는 길 끝에',g.length===1&&g[0].x+g[0].y<40&&light(k,g[0],4,warm),g);
 ok('옛집: 낮은 밥상 하나에 가장 따뜻한 빛, 봄바람 드는 열린 창이 둘 넘게',t.length===1&&light(k,t[0],2.4,warm)&&w.length>=2&&w.every(q=>q.o.w),[t,w.length]);
 ok('옛집: 장독대·빨랫줄·수돗가·개나리·세발자전거',['jars','clothesline','yardtap','forsythia','tricycle'].every(q=>P(k,new RegExp('^xa_'+q)).length>=1),['jars','clothesline','yardtap','forsythia','tricycle'].map(q=>P(k,new RegExp('^xa_'+q)).length));
 ok('옛집: 매와 회초리, 붉은 빛은 없다',P(k).length>0&&!P(k,/cane|whip/).length&&!(Z(k).glow||[]).some(q=>{const[r,h,b]=rgb(q[4]);return r>h*1.9&&r>b*1.9;}));}
// ---- 회귀: 그 장의 본 구역은 그대로 ----------------------------------------------------------------------
{const min={'sz115-RD-4':24,'sz115-RD-7':24,'sz115-RD-1':35,'sz115-RD-2':31,'sz115-RD-3':39,'sz115-RD-5':43,'sz115-RD-6':28,'sz115-RC-1':34,'sz115-RC-2':23,'sz115-RC-3':26,'sz115-RC-4':32,'sz115-RC-5':31,'sz115-RC-6':23,'sz115-RA-1':35,'sz115-RA-2':52,'sz115-RA-3':31,'sz115-RA-4':38,'sz115-RA-5':33},w=Object.entries(min).filter(([k,v])=>P(k).length<v).map(([k,v])=>[k,P(k).length,v]);ok('회귀: 세 장의 본 구역 꾸밈이 줄지 않았다',!w.length,w);}
ok('회귀: 본 구역에는 덧구역의 새 조형물이 섞이지 않았다',!Object.keys(D.zone).filter(k=>!N.includes(k)).some(k=>own(k).size));
console.log((bad?'FAIL':'PASS')+' r1636 '+(n-bad)+'/'+n);process.exit(bad?1:0);
