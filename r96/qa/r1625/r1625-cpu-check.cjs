// R1625 사몽역행 R-03(수직으로 선 대련장·빗속 골목의 면들·재판관·샹들리에 계단·종이 왕) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(R-05·R-06)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1625-rc.js',N=[1,2,3,4,6],ID=k=>'sz115-RC-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),covers=(d,p,m=0)=>p.x>=d[1]-m&&p.x<=d[3]+m&&p.y>=d[2]-m&&p.y<=d[4]+m,
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,,b]=rgb(c);return r>b*1.25;},red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 band=(k,x0,x1,y0,y1)=>(Z(k).solid||[]).filter(s=>s[2]>x0&&s[0]<x1&&s[3]>y0&&s[1]<y1);
const pts=l=>{const f=(l&&l[3])||[],r=[];for(let i=0;i+1<f.length;i+=2)r.push({x:f[i],y:f[i+1]});return r;};   // 선 = [색, 폭, 진하기, [x,y,x,y…]]
const blue=c=>{const[r,g,b]=rgb(c);return b>r*1.35;},wallN=(q,r)=>Math.abs(q.y-r.y)<=1.9,D0=k=>{const d=W.layoutOf(ID(k)).samongR103?.dais;return d?{x:d.x??d[0],y:d.y??d[1]}:{x:17.25,y:17.25};};
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1625/r1625-cpu-check.cjs'));
ok('다섯 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>(Z(k).props||[]).length));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('다섯 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>p[0].replace(/_[nswecab]$|\d(_[nw])?$/,'')).filter(q=>!/lamp|chand/.test(q)))),w=[];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.35)w.push([N[i],N[j],c]);}ok('구역끼리 같은 물건을 돌려쓰지 않는다(등 빼고 35% 이하)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(rf_(?!hang_lamp)|re_|rg_|rd_)/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('옛 악마 나무·우물·고사리·화로·돌기둥 그림을 새로 놓지 않았다',N.every(k=>(Z(k).props||[]).length&&!P(k,/tree|well|fern|brazier|obelisk|statue/).length));
// 맘몬의 금고(RC-5)는 사용자가 2026-12-24 02:06Z 에 넣으라고 정했다(그 전에는 '손대지 않음'을 검사했다). 12:32Z 에는 맘몬 맵을 손대지 말라던 규칙 전체를 풀어, R-02 구역(RB)도 제 그림을 갖는다(R1635)
ok('맘몬의 금고(RC-5)는 제 바닥·벽·조형물을 갖고, R-02 구역(RB)의 그림과 섞이지 않는다',!!D.zone[ID(5)]&&!!D.look[ID(5)]&&Object.keys(D.zone).filter(k=>/-RB-/.test(k)).length===9&&!Object.entries(D.look).some(([k,l])=>/-RB-/.test(k)&&l.file===D.look[ID(5)].file)&&!(D.zone[ID(5)].props||[]).some(p=>/^rb_/.test(p[0])));

// ---- RC-1 수직으로 선 대련장 -----------------------------------------------------------------------
{const[a,b,c]=rooms(1),slab=P(1,/^rc_slab\d_[nw]$/),gal=P(1,/^rc_gallery_[nw]$/),ver=P(1,/^rc_verdict\d?_[nw]$/),vs=decal(1,/verdicts/),wd=P(1,/^rc_dobokw_/),bd=P(1,/^rc_dobokb_/),st=P(1,/^rc_chainstone\d$/),two=decal(1,/twofaces/),jar=P(1,/^rc_bluejar/),crater=decal(1,/wallcrater/),win=decal(1,/flatwindow/),c2=clueAt(1,/감정의 분열/),wait=P(1,/^rc_waitbench/);
 ok('대련장: 마룻바닥이 절벽처럼 솟은 판이 방마다 있다',[a,b,c].every(r=>slab.some(q=>inRoom(q,r))),slab.map(q=>[q.k,q.x,q.y]));
 ok('대련장: 발밑은 부서진 벽면이다(움푹 부서진 자국과 누운 창틀)',crater.length>=1&&win.length>=2&&/dojowall/.test(D.look[ID(1)]?.file||''),[crater.length,win.length]);
 ok('대련장: 천장에서 추락한 관람석이 둘 넘게 있다',gal.length>=2,gal.length);
 ok('대련장: 갈라진 틈에서 판결문이 폭포처럼 쏟아지고, 그 밑바닥에 쌓였다',ver.length>=3&&ver.every(q=>vs.some(d=>covers(d,q,1.2))),ver.map(q=>[q.x,q.y]));
 ok('대련장: 흰 도복(무죄)과 검게 물든 도복(유죄)이 나란히 짝지어 있다',wd.length>=2&&wd.length===bd.length&&wd.every(q=>bd.some(e=>far(e,q)<3.6)),[wd.length,bd.length]);
 ok('대련장: 사슬에 묶여 허공에 멈춘 돌조각이 넷 넘게, 바닥에서 떠 있다',st.length>=4&&st.every(q=>(q.o.up||0)>=20),st.map(q=>q.o.up));
 ok('대련장: 도겸의 두 얼굴 종이는 하나로 겹치지 않았고, 틈에서 푸른빛이 샌다',two.length===1&&light(1,{x:(two[0][1]+two[0][3])/2,y:(two[0][2]+two[0][4])/2},.9,blue));
 ok('대련장: 그 종이는 두 목소리 이야기를 듣는 자리 곁에 있고, 매듭을 못 연 푸른 물감 통이 옆에 있다',two.length===1&&!!c2&&far({x:(two[0][1]+two[0][3])/2,y:(two[0][2]+two[0][4])/2},c2)<5.5&&jar.length===1&&far(jar[0],{x:(two[0][1]+two[0][3])/2,y:(two[0][2]+two[0][4])/2})<3);
 ok('대련장: 숨어 있던 이의 대기석이 있다',wait.length>=1);
 ok('대련장: 방 가운데 싸울 자리는 비었다(반지름 4.2칸)',(Z(1).solid||[]).length>=8&&[{x:15.5,y:56},{x:43.5,y:34},{x:71.5,y:10.5}].every(q=>!clear(1,q,4.2).length),[{x:15.5,y:56},{x:43.5,y:34},{x:71.5,y:10.5}].map(q=>clear(1,q,4.2)));}
// ---- RC-2 빗속 골목의 면들 -------------------------------------------------------------------------
{const R=rooms(2),y=[R[2],R[4],R[6]],pan=P(2,/^rc_face[012]_[nw]$/),pole=P(2,/^rc_upole/),sh=P(2,/^rc_shutter\d?_n$/),gate=P(2,/^rc_irongate_n$/),pud=decal(2,/rainpuddle/),gl=P(2,/^rc_glasses$/),um=P(2,/^rc_umbrella$/),gap=decal(2,/bluegap/),br=P(2,/^rc_briquette/);
 ok('골목: 세 장면(쓰러진 아버지·칠흑의 두 눈·처음 열린 사몽)이 서로 다른 면에 따로 서 있다',[0,1,2].every(i=>pan.filter(q=>q.k.startsWith('rc_face'+i)).length===1)&&pan.every((q,i)=>pan.every((e,j)=>i===j||far(q,e)>9)),pan.map(q=>[q.k,q.x,q.y]));
 ok('골목: 면마다 작은 마당 하나씩 차지한다',y.every(r=>pan.filter(q=>inRoom(q,r)).length===1));
 ok('골목: 전봇대가 넷 넘게, 저마다 등을 켰다',pole.length>=4&&pole.every(q=>light(2,q,2.2)),pole.length);
 ok('골목: 큰길 뒷벽에 셔터 내린 가게와 쇠대문이 늘어섰다',sh.length>=3&&gate.length>=2&&[...sh,...gate].every(q=>inRoom(q,R[0])&&wallN(q,R[0])),[sh.length,gate.length]);
 ok('골목: 빗물이 여섯 군데 넘게 고였다',pud.length>=6,pud.length);
 ok('골목: 도겸이 벌린 푸른 틈이 골목 어귀마다 새어 나온다',gap.length>=3&&gap.every(d=>light(2,{x:(d[1]+d[3])/2,y:(d[2]+d[4])/2},2.4,blue)),gap.length);
 ok('골목: 박살 난 안경은 하나, 마지막 마당의 빗물 속에 그대로 놓였다',gl.length===1&&inRoom(gl[0],y[2])&&pud.some(d=>covers(d,gl[0],.3)),gl);
 ok('골목: 나뒹구는 우산과 연탄 더미로 스물세 해 전 골목임을 알린다',um.length>=1&&br.length>=1);
 ok('골목: 큰길 가운데 폭 5칸은 비었다',(Z(2).solid||[]).length>=10&&!band(2,8,64,6.2,11.2).length,band(2,8,64,6.2,11.2));}
// ---- RC-3 재판관 ---------------------------------------------------------------------------------
{const[a,,,f]=rooms(3),d=D0(3),bench=P(3,/^rc_judgebench_n$/),gav=P(3,/^rc_gavel_[nw]$/),hg=P(3,/^rc_hanggallery_[nw]$/),nail=P(3,/^rc_nails\d?$/),kn=P(3,/^rc_knives\d?(_[nw])?$/),dock=P(3,/^rc_dock_/),mir=P(3,/^rc_mirror_/),fold=decal(3,/bookfold/),gc=P(3,/^rc_fallchair\d?$/),str=P(3,/^rc_stretcher/);
 ok('재판정: 비어 있는 심판자의 권좌가 뒷벽 가운데 있다',bench.length===1&&Math.abs(bench[0].x-(a.x+a.w/2))<1.5&&bench[0].y<a.y+3.6,bench);
 ok('재판정: 눈금 새긴 거대한 망치가 바닥에 떨어져 있다',gav.length===1&&inRoom(gav[0],a));
 ok('재판정: 관람석이 천장에 거꾸로 매달렸고(둘 넘게) 뽑힌 대못이 그 밑에 흩어졌다',hg.length>=2&&hg.every(q=>(q.o.up||0)>=50)&&nail.length>=2&&nail.every(q=>hg.some(e=>far(e,q)<5)),[hg.length,nail.length]);
 ok('재판정: 종이칼이 왼쪽(보지 못하는 쪽)에 셋 넘게 꽂혔다',kn.length>=3&&kn.filter(q=>q.x<d.x).length>=3,kn.map(q=>[q.x,q.y]));
 ok('재판정: 바닥이 책장처럼 접힌 골이 단상을 비켜 가로지른다',fold.length>=1&&fold.every(e=>!covers(e,d,-.2)),fold);
 ok('재판정: 피고 난간과 금 간 거울이 있다',dock.length===1&&mir.length===1);
 ok('재판정: 금박 의자가 셋 넘게 떨어져 나뒹군다',gc.length>=3);
 ok('앞방: 부상자를 기다리는 들것이 있다',str.some(q=>inRoom(q,f)));
 ok('재판정: 단상 둘레 5.5칸에는 막는 물건이 없다',(Z(3).solid||[]).length>=8&&!clear(3,d,5.5).length,clear(3,d,5.5));}
// ---- RC-4 매달린 탑 샹들리에 계단 --------------------------------------------------------------------
{const[a,b,c]=rooms(4),ch=P(4,/^rc_chandelier\d$/),n=r=>ch.filter(q=>inRoom(q,r)).length,wax=P(4,/^rc_waxhands\d$/),gc=P(4,/^rc_goldchair\d$/),po=P(4,/^rc_portrait_n$/),tw=P(4,/^rc_hangtower_[nw]$/),L=(Z(4).line||[]);
 ok('계단: 샹들리에가 내려갈수록 늘어난다',n(a)>=1&&n(b)>n(a)&&n(c)>n(b),[n(a),n(b),n(c)]);
 ok('계단: 샹들리에는 모두 허공에 매달렸고 밑바닥이 밝다',ch.length>=6&&ch.every(q=>(q.o.up||0)>=20&&light(4,q,1.4)),ch.filter(q=>!light(4,q,1.4)).map(q=>[q.x,q.y]));
 ok('계단: 처형장 탑이 천장에 거꾸로 매달렸다',tw.length>=2&&tw.every(q=>(q.o.up||0)>=40),tw.length);
 ok('계단: 박수 치던 손이 갇힌 밀랍 덩어리가 셋 넘게 있다',wax.length>=3,wax.length);
 ok('계단: 금박 의자는 꼭 열여섯, 높낮이가 네 가지 넘게 다르다',gc.length===16&&new Set(gc.map(q=>q.k)).size>=4&&gc.every(q=>inRoom(q,c)),[gc.length,new Set(gc.map(q=>q.k)).size]);
 ok('계단: 후원자의 초상은 하나, 마지막 방 뒷벽에 걸렸다',po.length===1&&inRoom(po[0],c)&&wallN(po[0],c));
 {const w=gc.filter(q=>!L.some(l=>{const p=pts(l),A=p[0],B=p[p.length-1];return A&&po[0]&&Math.min(far(A,q),far(B,q))<.9&&Math.min(far(A,po[0]),far(B,po[0]))<2.2;}));ok('계단: 의자 열여섯에서 나온 유리관이 모두 초상의 심장으로 모인다',gc.length===16&&po.length===1&&!w.length,w.map(q=>[q.x,q.y]));}
 ok('계단: 방 가운데 싸울 자리는 비었다(반지름 3.6칸)',(Z(4).solid||[]).length>=10&&[{x:13,y:45},{x:35,y:27},{x:58,y:10}].every(q=>!clear(4,q,3.6).length),[{x:13,y:45},{x:35,y:27},{x:58,y:10}].map(q=>clear(4,q,3.6)));}
// ---- RC-5 맘몬의 금고 -----------------------------------------------------------------------------
{const[v,f]=rooms(5),da=P(5,/^rc_vaultdoor[ab]_w$/),gm=P(5,/^rc_gild[012]_[nw]$/),rc=P(5,/^rc_raincoat_/),bf=P(5,/^rc_breakfast$/),ec=P(5,/^rc_emptychairs_/),leaf=decal(5,/goldleaf/),c2=clueAt(5,/어린 시절/),L=(Z(5).line||[]),EN=W.layoutOf(ID(5)).entry;
 ok('금고: 문짝 둘이 승강장 문처럼 통로 양옆으로 벌어졌다',da.length===2&&new Set(da.map(q=>q.k)).size===2&&da.every(q=>Math.abs(q.x-f.x)<1.6)&&Math.min(...da.map(q=>q.y))<23&&Math.max(...da.map(q=>q.y))>28.5,da);
 ok('금고: 납작하게 눌려 금박을 입은 사람들이 여덟 넘게, 세 가지 역할로 줄지어 섰다',gm.length>=8&&new Set(gm.map(q=>q.k.slice(0,8))).size===3&&gm.every(q=>inRoom(q,v)),gm.length);
 ok('금고: 노란 우비와 앞치마는 하나, 입구에서 가장 먼 구석에 있다',rc.length===1&&inRoom(rc[0],v)&&far(rc[0],EN)>38,rc);
 ok('금고: 우비의 가슴에서 유리관이 뻗어 나간다',rc.length===1&&L.some(l=>{const p=pts(l);return p.length>=2&&[p[0],p[p.length-1]].some(q=>far(q,rc[0])<1.4);}));
 ok('금고: 탄 토스트를 나누던 아침 식탁이 있고 유리관이 그것을 빨아 간다',bf.length===1&&L.some(l=>pts(l).some(q=>far(q,bf[0])<1.6)));
 ok('금고: 어린 시절 이야기를 듣는 자리 곁에 꾸밈없는 빈 의자 둘이 있다',ec.length===1&&!!c2&&far(ec[0],c2)<5);
 ok('금고: 금박 조각이 네 군데 넘게 흩날렸다',leaf.length>=4);
 ok('금고: 입구에서 문까지 이어지는 통로는 비었다',(Z(5).solid||[]).length>=12&&!band(5,36.5,52,24,28).length,band(5,36.5,52,24,28));}
// ---- RC-6 종이 왕 --------------------------------------------------------------------------------
{const[a,,,f]=rooms(6),d=D0(6),th=P(6,/^rc_paperthrone_n$/),rig=P(6,/^rc_tuberig_[nw]$/),stp=P(6,/^rc_stamp$/),dr=decal(6,/exitdoor/),ct=decal(6,/contract/),cr=P(6,/^rc_papercrown$/),sh=P(6,/^rc_gildshell\d_[nw]$/),rcpt=decal(6,/receipt/),w=decal(6,/goldlily/);
 ok('종이 왕: 구겨진 종이를 겹겹이 접은 옥좌가 뒷벽 가운데 있다',th.length===1&&Math.abs(th[0].x-(a.x+a.w/2))<1.6&&th[0].y<a.y+4.2,th);
 ok('종이 왕: 도겸이 그린 작은 탈출구가 꼭 열여섯, 단상을 둥글게 둘러쌌다',dr.length===16&&dr.every(e=>{const q=far({x:(e[1]+e[3])/2,y:(e[2]+e[4])/2},d);return q>6&&q<13;}),dr.length);
 ok('종이 왕: 열린 첫 문이 하나, 그 틈으로 빛이 샌다',dr.filter(e=>/open/.test(e[0])).length===1&&dr.filter(e=>/open/.test(e[0])).every(e=>light(6,{x:(e[1]+e[3])/2,y:(e[2]+e[4])/2},1.2)));
 ok('종이 왕: 부서진 천장 지지대에서 유리관이 늘어졌다(둘 넘게)',rig.length>=2&&rig.every(q=>(q.o.up||0)>=20),rig.length);
 ok('종이 왕: 재주문 도장이 배달 영수증 위 허공에 멈췄다',stp.length===1&&(stp[0].o.up||0)>=20&&rcpt.some(e=>covers(e,stp[0],.6)));
 ok('종이 왕: 서명란이 빈 계약서가 옥좌 앞에 있고 종이 왕관이 떨어져 있다',ct.length===1&&th.length===1&&far({x:(ct[0][1]+ct[0][3])/2,y:(ct[0][2]+ct[0][4])/2},th[0])<6&&cr.length===1);
 ok('종이 왕: 뜯어낸 금박 껍데기가 셋 넘게 있다',sh.length>=3,sh.length);
 ok('앞방: 바닥이 검은 물로 바뀌며 금박 조각이 수련 잎처럼 떠 있다',w.some(e=>covers(e,{x:f.x+f.w/2,y:f.y+f.h/2},4)));
 ok('종이 왕: 단상 둘레 5.5칸에는 막는 물건이 없다',(Z(6).solid||[]).length>=8&&!clear(6,d,5.5).length,clear(6,d,5.5));}

console.log(bad?'R1625 '+bad+'/'+n+' 실패':'R1625 '+n+'/'+n+' 통과');process.exit(bad?1:0);
