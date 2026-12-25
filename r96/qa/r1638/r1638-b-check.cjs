// R1638-b 사몽 S-03·S-04 의 광장(B)·정화의 코어 길(D)·호위 길(G) 여섯 구역 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 함께 본다. 여기서는 '여섯 곳이 서로 다른 곳으로 보이는가', '그 장의 정본에 나온 장면이 실제로 놓였는가', '코어가 흐르는 길과 싸움터가 비었는가'를 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1638-b.js',N=['S-03-B','S-03-D','S-03-G','S-04-B','S-04-D','S-04-G'],ID=k=>(/-G$/.test(k)?'sz173-':'sz162-')+k,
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
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1638/r1638-b-check.cjs'));
ok('여섯 구역이 실제 게임에 있는 구역이고 모두 꾸며졌다',N.every(k=>W.zones.has(ID(k))&&all(k)>=14),N.map(k=>[k,W.zones.has(ID(k)),all(k)]));
// ---- 서로 다른 곳 ---------------------------------------------------------------------------------
{const every=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('여섯 구역의 바닥·벽 그림이 서로도, 다른 모든 구역과도 다르다',mine.every(Boolean)&&mine.every(f=>every.filter(([,l])=>l.file===f).length===1),mine);}
{const cap=N.map(k=>Z(k).cap?.color??Z(k).cap);ok('벽 윗면 빛깔도 모두 다르다',cap.every(c=>c!==undefined)&&new Set(cap).size===6,cap);}
const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,'');
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.34)w.push([N[i],N[j],c]);}
 ok('두 구역을 어떻게 짝지어도 물건 갈래가 셋에 하나 넘게 겹치지 않는다(광장끼리·길끼리 포함)',!w.length,w);}
{const own=N.map(k=>[k,[...new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>/^xd_/.test(q)))].filter(q=>N.every(j=>j===k||!P(j,/./).some(p=>base(p.k)===q)))]);ok('구역마다 그곳에만 있는 새 조형물이 셋 넘게 있다',own.every(([,v])=>v.length>=3),own.map(([k,v])=>[k,v.length]));}
{const hue=N.map(k=>{const g=[...glow(k)].sort((a,b)=>b[2]*b[3]*b[5]-a[2]*a[3]*a[5]).slice(0,4).map(g=>rgb(g[4]));return g.length?[0,1,2].map(i=>Math.round(g.reduce((s,c)=>s+c[i],0)/g.length/24)).join():null;}),c={};hue.forEach(h=>c[h]=(c[h]||0)+1);
 ok('같은 장의 세 구역은 빛의 색조가 서로 다르다',[0,3].every(i=>hue[i]&&new Set(hue.slice(i,i+3)).size===3),hue);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}for(const[q,v]of Object.entries(c))if(v>8)w.push([k,q,v]);}ok('같은 조형물을 여덟 넘게 늘어놓지 않았다',!w.length&&all('S-03-B')>0,w);}
{const w=N.map(k=>[k,glow(k).length,Math.max(0,...glow(k).map(g=>Math.max(g[2],g[3]))),Math.max(0,...glow(k).map(g=>g[5]))]).filter(([,c,r,a])=>c<4||c>16||r>8||a>.5);ok('빛은 구역마다 넷에서 열여섯까지, 반지름 8칸·세기 .5 아래',!w.length,w);}
ok('장면에 맞지 않는 물건이 없다(오벨리스크·나무 상자·횃불·벽걸이 불·소용돌이), 피분수·육망성·악마화 나무는 1부에만',N.every(k=>all(k)&&!P(k,/crate_|workbench|:tree|:well|obelisk|torch|brazier|_fire\d|bloodfount|hexagram|demontree/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('계단은 맵을 옮기는 자리에만: 여섯 곳에는 계단 조형물이 없다',N.every(k=>all(k)&&!P(k,/stair/).length));
ok('첨단 기계는 없다. 승강기 기계는 S-04 갱도에만',N.every(k=>all(k)&&!P(k,/drone|turret|holo|server|quantum/).length)&&N.filter(k=>P(k,/^xd_(winch|buffer)/).length).join()==='S-04-D');
// ---- 싸움터와 길 -------------------------------------------------------------------------------------
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){for(let t=12;t<=61;t+=.5){const d=near(k,{x:t,y:t});if(d<2.6){w.push([k,t,+d.toFixed(2)]);break;}}}ok('코어가 흐르고 호위하는 길: 가운데 줄에서 두 칸 반 안에 막는 물건이 없다(위 끝~코어)',!w.length&&all('S-03-D')>0,w);}
{const w=[];for(const k of N.filter(k=>/-B$/.test(k))){const s=[];for(let a=0;a<360;a+=10){const p={x:C.x+17*Math.cos(a/57.3),y:C.y+17*Math.sin(a/57.3)};if(near(k,p)>=1.2)s.push(a);}if(s.length<28)w.push([k,s.length]);const e=entry(k);for(let t=0;t<=1;t+=.05){const p={x:e.x+(40-e.x)*t,y:e.y+(40-e.y)*t};if(near(k,p)<1.1){w.push([k,'들어오는 길',+t.toFixed(2)]);break;}}}ok('광장: 열일곱 칸 둘레를 한 바퀴 돌 수 있고 들어오는 길이 트였다',!w.length&&all('S-03-B')>0,w);}
{const w=N.map(k=>[k,(Z(k).solid||[]).reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0)/(/-B$/.test(k)?2781:2170)]).filter(([k,v])=>v>.10||!all(k));ok('막는 자리는 바닥의 열에 하나를 넘지 않는다(싸울 자리)',!w.length,w.map(([k,v])=>[k,+v.toFixed(3)]));}
{const w=[];for(const k of N)for(const p of [entry(k),L(k).samongR103?.exit,L(k).samongR103?.core].filter(Boolean))if(near(k,p)<1.2||!all(k))w.push([k,p.x,p.y]);ok('경계: 들어온 곳·나가는 곳·코어 자리 곁 1.2칸은 비었다',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const b=[[12,28],[28,44],[44,64]].map(([a,c])=>(Z(k).props||[]).filter(p=>(p[1]+p[2])/2>=a&&(p[1]+p[2])/2<c&&!/_hang_/.test(p[0])));if(b.some(v=>v.length<3)||new Set(b.map(v=>[...new Set(v.map(p=>base(p[0])))].sort().join())).size<3)w.push([k,b.map(v=>v.length)]);}ok('길은 위·가운데·아래 세 토막의 장면이 서로 다르다(한 줄 되풀이 없음)',!w.length,w);}
{const w=[];for(const k of N.filter(k=>/-[DG]$/.test(k))){const s=(Z(k).props||[]).filter(p=>/_[nw]$/.test(p[0]));if(!s.some(p=>/_n$/.test(p[0]))||!s.some(p=>/_w$/.test(p[0])))w.push(k);}ok('길 양쪽 벽에 모두 장면이 있다',!w.length&&all('S-03-D')>0,w);}
const run=(k,re)=>decal(k,re).map(d=>(d[1]+d[3])/2).sort((a,b)=>a-b),W2=(k,re)=>new Set(P(k,re).map(q=>q.k.slice(-1))).size===2;
// ---- S-03 시합이 끝나지 않는 도장 --------------------------------------------------------------------------
{const k='S-03-B',r=P(k,/^xd_cutring/),p=P(k,/^xd_post\d/),a=p.map(q=>(Math.atan2(q.y-C.y,q.x-C.x)*57.3+360)%360).sort((x,y)=>x-y);
 ok('S-03 광장: 한가운데에 베어 끊긴 검은 고리 하나, 끊긴 자리에 흰빛',r.length===1&&far(r[0],C)<=5&&light(k,r[0],4),r);
 ok('S-03 광장: 수련 기둥이 여덟 넘게 고리를 둥글게 에워싸고(빈틈 80도 아래), 세 가지 넘게 다르다',p.length>=8&&p.every(q=>far(q,C)>=9&&far(q,C)<=23)&&a.every((v,i)=>((a[(i+1)%a.length]-v+360)%360)<80)&&new Set(p.map(q=>q.k)).size>=3,a.map(Math.round));
 ok('S-03 광장: 발길에 닳은 원과 칼이 지나간 한 줄이 바닥에 있다',decal(k,/xd_footring/).length===1&&far(mid(decal(k,/xd_footring/)[0]),C)<=1&&decal(k,/xd_slash/).length===1);}
{const k='S-03-D',m=run(k,/xd_blackmat/),g=P(k,/^xd_entrygate/);
 ok('S-03 길: 선수 입장 문이 위 끝에 하나, 거기서 검은 매트가 끊기지 않고 아래 링까지 내려간다',g.length===1&&far(g[0],T)<=12&&m.length>=5&&m[0]<=17&&m.at(-1)>=44&&m.slice(1).every((t,i)=>t-m[i]<=8.05),[g,m]);
 ok('S-03 길: 양쪽에 난간 두른 빈 관람석, 아래 끝에 링 자국과 들것',P(k,/^xd_stand/).length>=4&&W2(k,/^xd_stand/)&&decal(k,/xd_ringmark/).length===1&&mid(decal(k,/xd_ringmark/)[0]).x>=46&&P(k,/^xd_stretcher/).length>=1,P(k,/^xd_stand/).map(q=>q.k));
 ok('S-03 길: 도복에서 번진 먹이 매트를 물들이고, 아래로 갈수록 짙다',(()=>{const v=decal(k,/xd_inkbleed/).map(d=>[mid(d).x,(d[5]||{}).a??1]).sort((a,b)=>a[0]-b[0]);return v.length>=3&&v.every((q,i)=>!i||q[1]>=v[i-1][1])&&v.at(-1)[1]>v[0][1];})(),decal(k,/xd_inkbleed/));}
{const k='S-03-G',d=P(k,/^xd_dojogate/),t=P(k,/^xd_maple/),b=run(k,/xd_bandage/);
 ok('S-03 호위: 도장 문이 위 끝에 하나 열려 있고 그 빛이 가장 밝다',d.length===1&&far(d[0],T)<=12&&light(k,d[0],4)&&glow(k).every(g=>far({x:g[0],y:g[1]},d[0])<=5||g[5]<=.42),d);
 ok('S-03 호위: 단풍나무가 양쪽에 다섯 넘게, 두 가지 넘게, 나무마다 떨어진 잎이 있다',t.length>=5&&W2(k,/^xd_maple/)&&new Set(t.map(q=>q.k.replace(/_[nw]$/,''))).size>=2&&t.every(q=>decal(k,/xd_leaves/).some(d=>far(mid(d),q)<=4.5)),t.map(q=>q.k));
 ok('S-03 호위: 무너진 장막 사이로 흰 붕대 한 줄이 문까지 이어진다',P(k,/^s3_fallencurtain|^xd_fallveil/).length>=1&&b.length>=5&&b[0]<=17&&b.slice(1).every((t,i)=>t-b[i]<=8.05),b);}
// ---- S-04 창 없는 탑 -------------------------------------------------------------------------------------
{const k='S-04-B',c=P(k,/^xd_liftcab/),f=decal(k,/xd_floordial/);
 ok('S-04 광장: 바닥에 열여섯 층 원판 하나, 그 한가운데에 멈춘 승강기',f.length===1&&far(mid(f[0]),C)<=1&&f[0][3]-f[0][1]>=20&&c.length===1&&far(c[0],C)<=4&&light(k,c[0],4),[f,c]);
 ok('S-04 광장: 잘린 기둥과 끊긴 줄, 떨어진 도르래',P(k,/^xd_stump\d/).length>=6&&new Set(P(k,/^xd_stump\d/).map(q=>q.k)).size>=2&&P(k,/^xd_sheave/).length>=1&&P(k,/^xd_cablecoil/).length>=2);}
{const k='S-04-D',r=run(k,/xd_shaftrail/),n=[...Array(16)].map((_,i)=>decal(k,new RegExp('xd_fnum'+(i+1)+'\\.')).map(d=>mid(d).x)[0]).map(v=>v??null),h=n.map((v,i)=>[v,i+1]).filter(v=>v[0]!==null);
 ok('S-04 길: 굵은 줄과 안내 레일이 위에서 아래까지 끊기지 않는다',r.length>=6&&r[0]<=14&&r.at(-1)>=52&&r.slice(1).every((t,i)=>t-r[i]<=8.05),r);
 ok('S-04 길: 층 번호가 여섯 넘게, 내려갈수록 작아진다',h.length>=6&&h.slice().sort((a,b)=>a[0]-b[0]).every((v,i,A)=>!i||v[1]<A[i-1][1]),h);
 ok('S-04 길: 위 끝에 권상기 하나, 벽마다 층 문, 아래 끝에 완충 스프링',P(k,/^xd_winch/).length===1&&far(P(k,/^xd_winch/)[0],T)<=13&&P(k,/^xd_shaftdoor/).length>=6&&W2(k,/^xd_shaftdoor/)&&P(k,/^xd_buffer/).length>=1&&P(k,/^xd_buffer/).every(q=>(q.x+q.y)/2>=46));}
{const k='S-04-G',w=P(k,/^xd_wind\d/).map(q=>[(q.x+q.y)/2,+q.k.match(/wind(\d)/)[1]]).sort((a,b)=>b[0]-a[0]),m=P(k,/^xd_mail\d/).map(q=>[(q.x+q.y)/2,+q.k.match(/mail(\d)/)[1]]).sort((a,b)=>b[0]-a[0]),up=v=>v.every((q,i)=>!i||q[1]>=v[i-1][1])&&v[0][1]===0&&v.at(-1)[1]===2;
 ok('S-04 호위: 막혔던 창이 위로 갈수록 열린다(막힘 → 금 → 활짝)',w.length>=6&&up(w)&&w.every(q=>true)&&P(k,/^xd_wind\d/).every(q=>q.o.w),w);
 ok('S-04 호위: 번호 없는 우편함도 위로 갈수록 열려 불이 든다',m.length>=4&&up(m),m);
 ok('S-04 호위: 열린 창 아래마다 새벽빛이 바닥에 닿고, 위 끝에 밖으로 난 문과 스쿠터',P(k,/^xd_wind2/).every(q=>decal(k,/moonpatch|xd_dawnpatch/).some(d=>far(mid(d),q)<=8))&&P(k,/^xd_wind2/).length>=2&&P(k,/^xd_frontdoor/).length===1&&far(P(k,/^xd_frontdoor/)[0],T)<=12&&P(k,/scooter/).length===1);
 ok('S-04 호위: 위로 갈수록 밝다',(()=>{const s=f=>glow(k).filter(f).reduce((a,g)=>a+g[2]*g[3]*g[5],0);return s(g=>(g[0]+g[1])/2<26)>s(g=>(g[0]+g[1])/2>44);})());}
// ---- 앞 심사(#1647) 권고 -------------------------------------------------------------------------------------
{const z=D.zone['sz115-S03-2'],K={x:32.5,y:32.5},o=(z.props||[]).filter(p=>/^(xd_audience|s3_waitrow)/.test(p[0])).map(p=>({x:p[1],y:p[2],k:p[0]})),far2=o.filter(q=>far(q,K)>=20),a=far2.map(q=>Math.atan2(q.y-K.y,q.x-K.x)*57.3);
 ok('S03-2: 둥근 시험장 바깥에 대기 줄·관객 흔적이 서로 떨어진 세 곳 넘게 있고 곁이 밝다',far2.length>=5&&(()=>{let c=0;const s=[...a].sort((x,y)=>x-y);s.forEach((v,i)=>{const d=i?v-s[i-1]:v-s.at(-1)+360;if(d>25)c++;});return c>=3;})()&&far2.filter(q=>(z.glow||[]).some(g=>Math.hypot(g[0]-q.x,g[1]-q.y)<=5)).length>=3,far2.map(q=>[q.k,q.x,q.y]));}
{const z=D.zone['sz115-S03-7'],red=(z.glow||[]).filter(g=>{const[r,g1,b]=rgb(g[4]);return r>g1*1.25&&b>g1*1.02;});ok('S03-7: 흑백 장면에 분홍 빛이 없다(빛·깔개 물들임 모두)',!!(z.glow||[]).length&&!red.length&&(z.decal||[]).every(d=>{const c=d[5]&&d[5].color;if(c===undefined)return true;const[r,g1,b]=rgb(c);return !(r>g1*1.2&&b>g1*1.0);}),red);}
// ---- 심사 앞 다듬기 -------------------------------------------------------------------------------------------
{const k='S-04-G',p=decal(k,/xd_dawnpatchb/).map(mid),w=P(k,/^xd_wind2/),l=decal(k,/xd_lettertrail/).map(d=>({t:mid(d).x,h:(d[3]-d[1])/2})).sort((a,b)=>a.t-b.t);
 ok('다듬기 S-04-G: 열린 창마다 창살 그림자가 누운 새벽빛이 길게 든다(5칸 넘게)',w.length>=3&&w.every(q=>p.some(m=>far(m,q)<=8))&&decal(k,/xd_dawnpatchb/).every(d=>Math.min(d[3]-d[1],d[4]-d[2])>=5),[w.length,p.length]);
 ok('다듬기 S-04-G: 금 간 창에서는 널 틈으로 가는 빛만 샌다',P(k,/^xd_wind1/).every(q=>decal(k,/xd_dawnslit/).some(d=>far(mid(d),q)<=8))&&!decal(k,/s2_moonpatch/).length,decal(k,/xd_dawnslit/).length);
 ok('다듬기 S-04-G: 흩어진 편지가 아래에서 현관 앞까지 한 줄로 이어진다',l.length>=3&&l.slice(1).every((v,i)=>v.t-l[i].t<=16.6)&&l[0].t<=20&&l.at(-1).t>=46,l);
 ok('다듬기 S-04-G: 새벽빛이 벽을 따라 눕지 않고 길 쪽으로 여섯 칸 넘게 뻗는다',w.every(q=>p.some(m=>far(m,q)<=8&&(/_n$/.test(q.k)?m.y-q.y:m.x-q.x)>=6)),[w,p]);}
{const k='S-03-B',s=[...P(k,/^xd_yardgate/),...P(k,/^s3_dobokline/),...P(k,/^s3_weights/)],c=s.filter(q=>glow(k).some(v=>warm(v[4])&&v[5]>=.2&&far({x:v[0],y:v[1]},q)<=5));
 ok('다듬기 S-03-B: 둘레의 문 둘·도복 줄·역기 자리에 따뜻한 등불이 또렷하다(넷 다)',s.length===4&&c.length===4,[s.length,c.length]);}
{const k='S-03-D',g=P(k,/^xd_entrygate/)[0],s=glow(k).filter(v=>far({x:v[0],y:v[1]},g)<=5);
 ok('다듬기 S-03-D: 문 앞 바닥에 닳은 결이 있고, 빛이 결을 덮지 않는다(문빛 깔개 .2 아래, 웅덩이 세기 합 .24 아래)',decal(k,/xd_matfoot/).some(d=>far(mid(d),g)<=7)&&decal(k,/xb_spill/).every(d=>((d[5]||{}).a??1)<=.2)&&s.length>=1&&s.reduce((a,v)=>a+v[5],0)<=.24,[s,decal(k,/xb_spill/)]);}
console.log(bad?'R1638-b '+bad+'/'+n+' 실패':'R1638-b '+n+'/'+n+' 통과');process.exit(bad?1:0);
