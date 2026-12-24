// R1627 사몽 S-07(손님 자리 하나뿐인 식탁·여섯 물건이 비추는 길·페르소나) 장면 검사 + 사몽역행 심사 권고 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-07)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1627-s07.js',N=[1,2,3],ID=k=>'sz115-S07-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),covers=(d,p,m=0)=>p.x>=d[1]-m&&p.x<=d[3]+m&&p.y>=d[2]-m&&p.y<=d[4]+m,
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.3&&g>b*1.1;},yellow=c=>{const[r,g,b]=rgb(c);return r>200&&g>180&&b<r*.72;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 band=(k,x0,x1,y0,y1)=>(Z(k).solid||[]).filter(s=>s[2]>x0&&s[0]<x1&&s[3]>y0&&s[1]<y1),wallN=(q,r)=>Math.abs(q.y-r.y)<=1.9;
const pts=l=>{const f=(l&&l[3])||[],r=[];for(let i=0;i+1<f.length;i+=2)r.push({x:f[i],y:f[i+1]});return r;};   // 선 = [색, 폭, 진하기, [x,y,x,y…]]
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1627/r1627-cpu-check.cjs'));
ok('세 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>(Z(k).props||[]).length));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('세 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>p[0].replace(/_[nswecab]$|\d(_[nw])?$/,'')).filter(q=>!/_hang_/.test(q)))),w=[];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.35)w.push([N[i],N[j],c]);}ok('구역끼리 같은 물건을 돌려쓰지 않는다(등 빼고 35% 이하)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(r[a-g]|g)_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('옛 나무 상자·장식장·작업대·우물·화로를 새로 놓지 않았고, 옛 큰 그림은 숨겼다',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate|cabinet|workbench|tree|well|fern|brazier|obelisk/).length&&(Z(k).hide||[]).includes('r117:scene')));
ok('세 구역 모두 불꽃 없는 등으로 밝힌다',N.every(k=>P(k,/_hang_/).length>=3&&!P(k,/candle|flame|torch/).length),N.map(k=>P(k,/_hang_/).length));
// ---- S07-1 손님 자리 하나뿐인 식탁 -------------------------------------------------------------------
{const[a,b]=rooms(1),tb=P(1,/^s7_table_\d$/).sort((p,q)=>p.x-q.x),gs=P(1,/^s7_guest/),ho=P(1,/^s7_host/),em=P(1,/^s7_empty/),dr=P(1,/^s7_door0_/),cu=P(1,/^s7_curtain/),e=W.layoutOf(ID(1)).entry,lamps=P(1,/_hang_/),any=P(1,/chair|stool|bench|sofa|throne/);
 ok('식탁: 여덟 토막이 한 줄로 틈 없이 이어진 열일곱 칸짜리 식탁',tb.length===8&&new Set(tb.map(q=>q.k)).size===8&&tb.every(q=>Math.abs(q.y-tb[0].y)<.02&&inRoom(q,a))&&tb.every((q,i)=>!i||Math.abs(q.x-tb[i-1].x-2.225)<.06&&+q.k.slice(-1)===i),tb.map(q=>[q.k,q.x,q.y]));
 {const S=band(1,a.x,a.x+a.w,tb[0]?tb[0].y-.4:0,tb[0]?tb[0].y+.4:0).filter(s=>s[2]-s[0]>1).sort((p,q)=>p[0]-q[0]);ok('식탁: 막힘 상자도 끊기지 않고 열여섯 칸이 넘는다(영웅이 식탁을 가로지르지 못한다)',S.length>=1&&S[S.length-1][2]-S[0][0]>=16&&S.every((s,i)=>!i||s[0]<=S[i-1][2]+.05),S);}
 ok('식탁: 손님 의자는 단 하나, 다른 앉을 것은 없다',gs.length===1&&!em.length&&!any.length,[gs,em,any]);
 ok('식탁: 상석에는 가면 쓴 주인이 먼저 앉았고, 손님 자리와 식탁 양 끝에서 마주 본다',ho.length===1&&gs.length===1&&Math.abs(ho[0].y-gs[0].y)<.5&&Math.abs(ho[0].x-gs[0].x)>=17&&tb.length&&Math.abs(ho[0].y-tb[0].y)<.5,[ho,gs]);
 ok('식탁: 손님 자리가 문 쪽, 상석이 안쪽이다',gs.length===1&&ho.length===1&&Math.abs(gs[0].x-e.x)<Math.abs(ho[0].x-e.x));
 ok('식탁: 의자를 빼고 앉을 자리(손님 의자 둘레)로 걸어갈 수 있다',gs.length===1&&!W.wall({...W.layoutOf(ID(1)),...{}},gs[0].x+1.2,gs[0].y,.3)&&!clear(1,{x:gs[0].x+1.3,y:gs[0].y},.35).length);
 ok('문 안: 육중한 문이 뒷벽에 하나, 등 뒤로 닫혔다',dr.length===1&&inRoom(dr[0],b)&&wallN(dr[0],b),dr);
 ok('장막: 다섯 넘게, 모두 벽에 붙었다',cu.length>=5&&cu.every(q=>/_n$/.test(q.k)?Math.min(...rooms(1).map(r=>Math.abs(q.y-r.y)))<=.8:Math.min(...rooms(1).map(r=>Math.abs(q.x-r.x)))<=.8),cu);
 ok('어둠: 등은 여섯을 넘지 않고, 둘 넘게 식탁 위에 매달렸다',lamps.length>=3&&lamps.length<=6&&tb.length&&lamps.filter(q=>Math.abs(q.y-tb[0].y)<2.2&&inRoom(q,a)).length>=2,lamps);
 ok('상석의 가면에 따로 빛이 떨어진다',ho.length===1&&light(1,ho[0],2.2));}
// ---- S07-2 여섯 물건이 비추는 길 ---------------------------------------------------------------------
{const REL=['doll','roll','dobok','receipt','glass','vial'],R=REL.map(r=>P(2,new RegExp('^s7_big'+r+'(_[nw])?$'))),M=REL.map((r,i)=>P(2,new RegExp('^s7_mirror'+i+'_[nw]$'))),L=W.layoutOf(ID(2)),X=L.samongR103||{},cells=new Set((L.floorCells||L.cells||[]).map(c=>Array.isArray(c)?c.join():c.x+','+c.y));
 const dist=(p=>{const s=[Math.floor(p.x),Math.floor(p.y)],D=new Map([[s.join(),0]]),Q=[s];while(Q.length){const c=Q.shift(),d=D.get(c.join());for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=[c[0]+i,c[1]+j],k=t.join();if(cells.has(k)&&!D.has(k)){D.set(k,d+1);Q.push(t);}}}return q=>{let b=1e9;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const v=D.get((Math.floor(q.x)+i)+','+(Math.floor(q.y)+j));if(v!==undefined)b=Math.min(b,v);}return b;};})(L.entry),one=R.every(r=>r.length===1),q=R.map(r=>r[0]);
 ok('길: 바닥 칸 자료를 읽었다',cells.size>1500&&dist(X.exit)<1e9,[cells.size,dist(X.exit)]);
 ok('길: 식탁 위 유품 여섯이 커다란 모습으로 꼭 하나씩 섰다',one,R.map(r=>r.length));
 ok('길: 여섯은 저마다 다른 방에 있다',one&&new Set(q.map(p=>Math.floor((p.x-3)/9)+','+Math.floor((p.y-3)/9))).size===6);
 ok('길: 인형이 맨 처음, 약병이 맨 마지막에 나온다',one&&q.every((p,i)=>!i||dist(p)>dist(q[0]))&&q.every((p,i)=>i===5||dist(p)<dist(q[5])),one&&q.map(dist));
 ok('길: 출석부와 술잔은 그 본문이 열리는 단서 곁에 있다',one&&far(q[1],clueAt(2,/출석부/))<=4.2&&far(q[4],clueAt(2,/술잔/))<=4.2);
 ok('길: 유품마다 그 물건이 비춘 나의 모습(검은 거울)이 같은 방에 하나씩 있다',one&&M.every((m,i)=>m.length===1&&far(m[0],q[i])<=5.4&&Math.floor((m[0].x-3)/9)===Math.floor((q[i].x-3)/9)&&Math.floor((m[0].y-3)/9)===Math.floor((q[i].y-3)/9)),M.map((m,i)=>[m.length,m[0]&&q[i]&&+far(m[0],q[i]).toFixed(1)]));
 ok('길: 유품마다 빛이 떨어진다',one&&q.every(p=>light(2,p,2.4)));
 ok('길: 술잔 방 다음에는 시꺼먼 두 눈동자만 남은 거울이 있다',P(2,/^s7_mirror6_/).length>=1&&P(2,/^s7_mirror6_/).some(p=>far(p,clueAt(2,/나는 그것이/))<=4.6));
 ok('길: 바닥이 식탁보라 커다란 식기도 한 벌뿐이다(포크·나이프·접시 하나씩)',['fork','knife','plate'].every(t=>P(2,new RegExp('^s7_big'+t+'(_[nw])?$')).length===1));
 {const L2=N=>N;const ks=(Z(2).props||[]).map(p=>p[0].replace(/_[nw]$/,'')).filter(k=>!/_hang_/.test(k)),c={};ks.forEach(k=>c[k]=(c[k]||0)+1);ok('길: 같은 조형물은 다섯 번을 넘지 않는다',ks.length>=20&&Object.values(c).every(v=>v<=5),c);}
 {const rs=rooms(2).filter(r=>(Z(2).props||[]).some(p=>!/_hang_/.test(p[0])&&inRoom({x:p[1],y:p[2]},r,.9)));ok('길: 갈림길을 기억할 수 있게 방의 열에 일곱 넘게 볼거리가 있다',rs.length>=rooms(2).length*.7,[rs.length,rooms(2).length]);}}
// ---- S07-3 페르소나 ----------------------------------------------------------------------------------
{const[a,b,c,d]=rooms(3),D0={x:17.5,y:17.5},tb=P(3,/^s7_masktable/),em=P(3,/^s7_empty/),mk=P(3,/^s7_maskrow\d_[nw]$/),ec=P(3,/^s7_echo\d/),sp=P(3,/^s7_split\d/),dr=P(3,/^s7_door1_/),sk=P(3,/^s7_speaker/),sh=decal(3,/myshadow/),cut=decal(3,/swordcut/),pr=(Z(3).props||[]).map(p=>({k:p[0],x:p[1],y:p[2]}));
 ok('결전: 단상 둘레 여덟 칸은 비어 있다',(Z(3).solid||[]).length>=8&&!clear(3,D0,8).length&&pr.filter(p=>!/_hang_/.test(p.k)&&far(p,D0)<8).length===0,[clear(3,D0,8),pr.filter(p=>!/_hang_/.test(p.k)&&far(p,D0)<8)]);
 ok('결전: 벗어 내려놓은 가면이 있는 식탁 하나, 그 옆자리에 끌어당긴 빈 의자 하나',tb.length===1&&inRoom(tb[0],a)&&em.length===1&&far(tb[0],em[0])<=2.6,[tb,em]);
 ok('결전: 벽의 가면이 갈수록 크고 거룩해진다(세 단계가 차례로)',(()=>{const n=mk.filter(q=>/_n$/.test(q.k)).sort((p,q)=>p.x-q.x).map(q=>+q.k.match(/row(\d)/)[1]);return n.length>=3&&new Set(n).size>=3&&n.every((v,i)=>!i||v>=n[i-1]);})(),mk.map(q=>[q.k,q.x,q.y]));
 {const H=[0,1,2].map(i=>D.art['s7_maskrow'+i+'_n']?.[4]);ok('결전: 뒤 단계 가면 그림이 실제로 더 크다',H.every(Boolean)&&H[0]<H[1]&&H[1]<H[2],H);}
 ok('결전: 두 동강 난 가면이 둘 넘게 떨어졌다',sp.length>=2&&sp.every(q=>inRoom(q,a)),sp);
 ok('결전: 구원하는 영웅의 환영이 셋, 저마다 다른 자세다',ec.length===3&&new Set(ec.map(q=>q.k.replace(/_[nw]$/,''))).size===3&&ec.every(q=>inRoom(q,a)),ec);
 ok('결전: 헛벤 칼자국이 둘 넘게 남았다',cut.length>=2);
 ok('결전: 되돌아온 시꺼먼 그림자가 식탁 옆에 있다',sh.length===1&&tb.length===1&&far(mid(sh[0]),tb[0])<=4.5,sh);
 ok('앞방: 육중한 문이 열려 승강장의 찬 빛이 샌다',dr.length===1&&inRoom(dr[0],d)&&light(3,dr[0],3.2,c=>{const[r,g,b]=rgb(c);return b>r;}),dr);
 ok('앞방: 깨진 스피커가 그 문 곁에 있다',sk.length===1&&dr.length===1&&far(sk[0],dr[0])<=5,sk);}

console.log(bad?'R1627 '+bad+'/'+n+' 실패':'R1627 '+n+'/'+n+' 통과');process.exit(bad?1:0);
