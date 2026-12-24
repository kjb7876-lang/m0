// R1631 사몽 S-04 열네 구역(14 → 1) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-04 창 없는 탑)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1631-s04.js',N=[1,2,3,4,5,6,7,8,9,10,11,12,13,14],ID=k=>'sz115-S04-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r,0)),
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.3&&g>b*1.1;},cyan=c=>{const[r,g,b]=rgb(c);return b>r*1.4&&g>r*1.2;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 back=(k,q)=>rooms(k).some(r=>inRoom(q,r,1)&&(/_n$/.test(q.k)?Math.abs(q.y-r.y)<=2.2:/_w$/.test(q.k)?Math.abs(q.x-r.x)<=2.2:false));
const mk=(id,extra={})=>({id:'dist04',layer:'DREAM',samongR103:{zone:id},samongR115:{zone:id},enemies:[],exploration:{...W.layoutOf(id),surface:{art:{path:'a.png',wallRect:[0,0,85,291]}}},props:[],...extra});
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1631/r1631-cpu-check.cjs'));
ok('열네 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>[k,(Z(k).props||[]).length]));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('열네 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.55)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(겹침 절반 남짓까지)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(r[a-g]|g|s5|s6|s7)_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('현대 콘크리트 탑에 맞지 않는 물건이 없다(중세·기계병·오벨리스크·옛 나무 상자·횃불)',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate_|workbench|:tree|:well|fern|brazier|obelisk|candle|torch|drone|turret|tank_/).length&&(Z(k).hide||[]).includes('r117:scene')));
{ok('바깥 공터와 불의 층에는 매단 등이 없다',[1,13].every(k=>(Z(k).props||[]).length&&!P(k,/_hang_/).length));}
{const w=N.filter(k=>k!==13&&P(k,/_fire\d/).length);ok('불길은 15층에만 있다',!w.length&&P(13,/^s4_fire\d/).length>=8,w);}
{const no=[[2,4],[3,4],[4,2],[5,3],[6,5],[7,6],[8,7],[11,13],[12,14],[14,16]],w=no.filter(([k,f])=>{const q=P(k,/^s4_fl\d/);return q.length!==1||!new RegExp('^s4_fl'+f+'_').test(q[0].k)||!back(k,q[0]);}).filter(([k])=>k!==2);ok('층 글자가 층마다 하나, 벽에, 제 층의 숫자다',!w.length,w.map(([k])=>[k,P(k,/^s4_fl/)]));ok('8·9층과 10~12층은 층마다 글자가 있다',[8,9].every(f=>P(9,new RegExp('^s4_fl'+f+'_')).length===1)&&[10,11,12].every(f=>P(10,new RegExp('^s4_fl'+f+'_')).length===1));ok('로비에는 층 글자가 없다(번호 없는 탑)',(Z(2).props||[]).length>0&&!P(2,/^s4_fl\d/).length);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_|_fire\d|_c16_|cushion|seats/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}const lim=q=>rooms(k).length>12?(/memshelf/.test(q)?34:/homeshoes|house|planks|drawing/.test(q)?24:16):/boltchair|maneat/.test(q)?26:10;for(const[q,v]of Object.entries(c))if(v>lim(q))w.push([k,q,v]);}ok('같은 조형물을 지나치게 늘어놓지 않았다(미로의 서가·작은 집, 식당의 의자는 서사대로 여럿)',!w.length&&(Z(2).props||[]).length>0,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length&&(Z(1).props||[]).length>0,w);}
// ---- 14 의자 열여섯(16층) ------------------------------------------------------------------------------
const flat=c=>{const[r,g,b]=rgb(c);return Math.max(r,g,b)-Math.min(r,g,b)<70;},warm=c=>{const[r,g,b]=rgb(c);return r>b*1.5;},entry=k=>W.layoutOf(ID(k)).entry,exit=k=>W.layoutOf(ID(k)).samongR103.exit,big=(k,n)=>new Set((Z(k).props||[]).map(q=>roomOf(k,{x:q[1],y:q[2]}))).size>=n;
{const D0={x:17.25,y:17.25},c=P(14,/^s4_c16_\d\d/),an=c.map(q=>Math.atan2(q.y-D0.y,q.x-D0.x)).sort((a,b)=>a-b),mi=P(14,/^s4_tallmirror/),bag=P(14,/^s4_bag/),so=P(14,/^s4_soup/);
 ok('16층: 의자가 꼭 열여섯, 모두 다른 그림이고 단에서 같은 거리',c.length===16&&new Set(c.map(q=>q.k)).size===16&&c.every(q=>Math.abs(far(q,D0)-11)<=.6),c.length);
 ok('16층: 의자 사이가 고르다(한 자리도 비지 않은 원)',c.length===16&&an.every((a,i)=>Math.abs((i?a-an[i-1]:a-an[15]+Math.PI*2)-Math.PI/8)<=.06));
 ok('16층: 단 둘레 네 칸은 비었고 의자 원이 바닥에도 그려졌다',(Z(14).solid||[]).length>=16&&!clear(14,D0,4).length&&decal(14,/chairring/).length===1&&far(mid(decal(14,/chairring/)[0]),D0)<=1);
 ok('16층: 정면 북쪽 벽의 거울은 하나, 붉은 문장의 빛',mi.length===1&&back(14,mi[0])&&Math.abs(mi[0].x-D0.x)<=1.5&&light(14,mi[0],2.4,red),mi);
 ok('16층: 앞방에 배달 가방과 온기 남은 국 그릇이 나란히, 따뜻한 빛 속에',bag.length===1&&so.length===1&&far(bag[0],so[0])<=2.2&&so[0].x>45&&light(14,so[0],1.6,warm),[bag,so]);
 ok('16층: 의자가 새겨진 승강기가 앞방에',P(14,/^s4_lift1/).length===1&&P(14,/^s4_lift1/)[0].x>45);}
// ---- 13 감정을 태우는 불(15층) ---------------------------------------------------------------------------
{const F=P(13,/^s4_fire\d/),py=P(13,/^s4_pyre/),bx=P(13,/^s4_firebox/),ir=P(13,/^s4_burniron/),cl=zone(13).clues.map(c=>({x:rooms(13)[c.room].x+c.at[0],y:rooms(13)[c.room].y+c.at[1]})).sort((a,b)=>far(a,{x:30.5,y:30.5})-far(b,{x:30.5,y:30.5}))[0],A=D.art;
 ok('15층: 큰 불은 하나, 한가운데 단서 자리를 비켜 그 뒤에서 탄다',py.length===1&&far(py[0],cl)>=3&&far(py[0],cl)<=8&&F.filter(f=>far(f,py[0])<=1.4).length===3&&light(13,py[0],1.6,warm),[py,cl]);
 ok('15층: 이름 잊은 상자가 넷 넘게 둘러서 타고, 저마다 불길과 불빛이 있다',bx.length>=4&&bx.every(q=>F.some(f=>far(f,q)<=.4)&&light(13,q,1,warm)),bx.length);
 ok('15층: 불마다 여섯 칸이 있고 칸의 크기·밑자리가 같다',F.length>=8&&F.every(q=>{const L=q.o.seq||[];return L.length===6&&new Set(L).size===6&&L[0]===q.k&&L.every(k=>A[k])&&new Set(L.map(k=>A[k].slice(3).join())).size===1;}),F[0]);
 ok('15층: 이웃한 불은 서로 다른 칸에서 시작한다',new Set(F.map(q=>q.k.slice(-1))).size>=4);
 ok('15층: 불붙은 철문은 나가는 길 곁 북쪽 벽에',ir.length===1&&back(13,ir[0])&&far(ir[0],exit(13))<=4,[ir,exit(13)]);
 ok('15층: 장작 대신 앨범과 탄 사진이 흩어졌고, 들어온 자리 곁에 배달 가방',P(13,/^s4_album/).length>=3&&decal(13,/burnphotos/).length>=4&&P(13,/^s4_bag/).some(q=>far(q,entry(13))<=5));}
// ---- 12 벽 너머 신호(14층) -------------------------------------------------------------------------------
{const kn=P(12,/^s4_knock/),kr=decal(12,/knockring/);
 ok('14층: 두드린 자국이 일곱 넘게 벽에 있고, 저마다 바닥으로 물결이 번진다',kn.length>=7&&kn.every(q=>back(12,q)&&kr.some(d=>far(mid(d),q)<=3.4)),[kn.length,kr.length]);
 ok('14층: 두드린 자국은 들어온 곳에서 나가는 곳까지 이어진다',kn.some(q=>far(q,entry(12))<=14)&&kn.some(q=>far(q,exit(12))<=14));
 ok('14층: 짓다 만 층의 자취(시멘트·철근·작업등·배관)가 있고 방의 열에 여덟은 볼거리가 있다',['cement','rebar','worklamp','pipes'].every(q=>P(12,new RegExp('^s4_'+q)).length>=2)&&big(12,Math.ceil(rooms(12).length*.75)),rooms(12).length);
 ok('14층: 켜진 휴대전화는 들어온 방에 하나',P(12,/^s4_phone/).length===1&&far(P(12,/^s4_phone/)[0],entry(12))<=6);}
// ---- 11 후원자(13층) ------------------------------------------------------------------------------------
{const D0={x:17.25,y:17.25},w=P(11,/^s4_bigwedding/),d=P(11,/^s4_bigdesk/),c=P(11,/^s4_bosschair/),pw=P(11,/^s4_power\d/);
 ok('13층: 결혼사진 아래 사내의 의자와 책상이 한 줄로 놓였다',w.length===1&&d.length===1&&c.length===1&&back(11,w[0])&&[d[0],c[0]].every(q=>Math.abs(q.x-w[0].x)<=.3)&&w[0].y<c[0].y&&c[0].y<d[0].y,[w,c,d]);
 ok('13층: 거둬들인 능력의 유리통이 넷, 책상 양쪽에 둘씩, 보랏빛',pw.length===4&&d.length===1&&pw.filter(q=>q.x<d[0].x).length===2&&pw.every(q=>light(11,q,2.4)),pw);
 ok('13층: 탑의 모형은 하나, 마주 앉은 두 의자 사이에',P(11,/^s4_towermodel/).length===1&&P(11,/^s4_chester/).filter(q=>far(q,P(11,/^s4_towermodel/)[0])<=2.4).length===2);
 ok('13층: 단 둘레 세 칸 반은 비었다',(Z(11).solid||[]).length>=8&&!clear(11,D0,3.5).length,clear(11,D0,3.5));
 ok('13층: 앞방에 멈춘 승강기',P(11,/^s4_lift/).some(q=>q.x>45&&back(11,q)));}
// ---- 10 10~12층 ----------------------------------------------------------------------------------------
{const db=P(10,/^s4_debate/),le=P(10,/^s4_lectern/),al=P(10,/^s4_altar/),tw=P(10,/^s4_twochairs/),wr=P(10,/^s4_wreath/),st=P(10,/^s4_stage/),se=P(10,/^s4_seats/);
 ok('10층: 둥근 탁자를 발언대 넷이 둘러싼다',db.length===1&&le.length===4&&le.every(q=>far(q,db[0])<=3)&&new Set(le.map(q=>q.k.slice(-1))).size===4,[db,le]);
 ok('11층: 제단은 하나, 양쪽으로 화환이 둘씩, 가장 밝다',al.length===1&&back(10,al[0])&&wr.filter(q=>q.x<al[0].x).length===2&&wr.filter(q=>q.x>al[0].x).length===2&&light(10,al[0],2),[al,wr]);
 ok('11층: 나란히 앉은 두 의자는 따뜻한 빛 속에 따로',tw.length===1&&light(10,tw[0],1,warm)&&far(tw[0],al[0])>=6,tw);
 ok('12층: 객석이 열 넘게 모두 무대를 본다(북쪽 무대, 등은 남쪽)',st.length===1&&se.length>=10&&se.every(q=>q.y>st[0].y+3&&/_n$/.test(q.k)),se.length);
 ok('12층: 무대 위 마이크 하나와 막',P(10,/^s4_mic/).length===1&&far(P(10,/^s4_mic/)[0],st[0])<=1&&P(10,/^s4_curtain/).length===2);}
// ---- 9 기록실·계산실(8~9층) ------------------------------------------------------------------------------
{const rd9=P(9,/^s4_recorddesk/),dr=P(9,/^s4_drip/),ch=P(9,/^s4_chalk/),la=P(9,/^s4_lattice/),r=rooms(9);
 ok('8층: 판결의 책상은 하나, 검은 비가 네 곳에서 새고 바닥에 고인다',rd9.length===1&&light(9,rd9[0],1.6)&&dr.length===4&&dr.every(q=>roomOf(9,q)===roomOf(9,rd9[0]))&&decal(9,/rainturn/).length===1,[rd9,dr]);
 ok('8층: 장부 책장이 두 벽을 채운다',P(9,/^s4_ledger/).length>=5&&new Set(P(9,/^s4_ledger/).map(q=>q.k.slice(-1))).size===2);
 ok('9층: 칠판이 넷 넘게 벽을 따라, 바닥에도 점과 선',ch.length>=4&&ch.every(q=>back(9,q))&&decal(9,/dotlines/).length>=2,ch.length);
 ok('9층: 유리 격자 모형이 둘, 저마다 푸른 빛',la.length===2&&la.every(q=>light(9,q,1)));}
// ---- 8 지수의 집들(7층) ----------------------------------------------------------------------------------
{const h=P(8,/^s4_house/),sh=P(8,/^s4_homeshoes/),pr=P(8,/^s4_perfectroom/),co=P(8,/^s4_collapsed/),ga=P(8,/^s4_garlicpot/);
 ok('7층: 판자로 지은 작은 집이 열넷 넘게, 세 모양',h.length>=14&&new Set(h.map(q=>q.k.slice(0,9))).size===3,h.length);
 ok('7층: 집집마다 문 앞에 신발 한 켤레',h.length>0&&sh.length===h.length&&h.every(q=>sh.some(s=>far(s,q)<=1.6)),[h.length,sh.length]);
 ok('7층: 무너진 집과 짓는 자리가 사이사이에',co.length>=5&&P(8,/^s4_sawhorse/).length>=4&&decal(8,/sawdust/).length>=8,co.length);
 ok('7층: 완벽한 방은 하나, 나가는 방 바로 앞에, 가장 밝다',pr.length===1&&back(8,pr[0])&&far(pr[0],exit(8))<=12&&(Z(8).glow||[]).every(g=>far({x:g[0],y:g[1]},pr[0])<=4||g[5]<=.44),[pr,exit(8)]);
 ok('7층: 마늘 화분은 나가는 방에',ga.length===1&&far(ga[0],exit(8))<=6);}
// ---- 7 무너지는 복도(6층) --------------------------------------------------------------------------------
{const ho=decal(7,/floorhole/),rs=decal(7,/runsteps/);
 ok('6층: 꺼진 바닥이 다섯, 저마다 가운데로는 못 지나간다',ho.length===5&&ho.every(d=>(Z(7).solid||[]).some(s=>s[0]<mid(d).x&&s[2]>mid(d).x&&s[1]<mid(d).y&&s[3]>mid(d).y)),ho.length);
 ok('6층: 발자국은 구멍 앞까지 이어지다 끊긴다',rs.length>=4&&ho.filter(d=>rs.some(q=>far(mid(q),mid(d))<=10)).length>=3);
 ok('6층: 벗겨진 신발 한 짝은 하나, 빛 속에 홀로',P(7,/^s4_lostshoe/).length===1&&light(7,P(7,/^s4_lostshoe/)[0],.6));
 ok('6층: 비상구 표시가 둘 넘게 초록으로',P(7,/^s4_exitlight/).length>=2&&P(7,/^s4_exitlight/).every(q=>back(7,q)&&light(7,{x:q.x,y:q.y+1.2},1.4,green)),P(7,/^s4_exitlight/));}
// ---- 6 그림 복도(5층) -----------------------------------------------------------------------------------
{const po=P(6,/^s4_portrait/),ha=po.filter(q=>q.y<16&&q.y>13).sort((a,b)=>a.x-b.x);
 ok('5층: 복도에 초상이 여덟 넘게, 이웃한 둘은 다른 얼굴',ha.length>=8&&ha.every((q,i)=>!i||q.k!==ha[i-1].k)&&new Set(po.map(q=>q.k)).size>=5,ha.map(q=>q.k));
 ok('5층: 화실에 이젤 둘과 물감 탁자, 물감 자국',P(6,/^s4_easel/).filter(q=>q.y<12&&q.x<22).length===2&&P(6,/^s4_painttable/).length===1&&decal(6,/paintspots/).length>=2);
 ok('5층: 결혼사진 탁자는 하나, 앉던 의자와 따뜻한 빛',P(6,/^s4_wedtable/).length===1&&light(6,P(6,/^s4_wedtable/)[0],1,warm)&&P(6,/^s4_artstool/).some(q=>far(q,P(6,/^s4_wedtable/)[0])<=1.6));
 ok('5층: 유리벽이 셋',P(6,/^s4_glasspane/).length===3);}
// ---- 5 서고(3층) ---------------------------------------------------------------------------------------
{const sf=P(5,/^s4_memshelf/),sp=P(5,/^s4_splitcase/),em=P(5,/^s4_embframe/);
 ok('3층: 기억 병 서가가 예순 넘게, 방의 열에 아홉에',sf.length>=60&&sf.every(q=>back(5,q))&&rooms(5).filter(r=>sf.some(q=>inRoom(q,r,.9))).length>=rooms(5).length*.85,sf.length);
 ok('3층: 스스로 갈라진 책장은 하나, 나가는 방에',sp.length===1&&far(sp[0],exit(5))<=6&&light(5,sp[0],3.4),[sp,exit(5)]);
 ok('3층: 이름을 수놓던 수틀은 하나, 실패와 붉은 실이 곁에',em.length===1&&P(5,/^s4_spooltable/).some(q=>far(q,em[0])<=4)&&decal(5,/redthread/).length===1&&light(5,em[0],2.4),em);
 ok('3층: 읽던 책상과 사다리가 있다',P(5,/^s4_readdesk/).length>=4&&P(5,/^s4_libladder/).length>=3);}
// ---- 4 경비실(2층) --------------------------------------------------------------------------------------
{const sn=P(4,/^s4_lastsnack/),co=P(4,/^s4_cot/),fw=P(4,/^s4_facewall/),cd=P(4,/^s4_cctvdesk/);
 ok('2층: 꺼진 화면의 책상과 그 앞 의자',cd.length===1&&back(4,cd[0])&&P(4,/^s4_guardchair/).some(q=>far(q,cd[0])<=1.6));
 ok('2층: 숙직실 침상 곁에 마지막 과자, 따뜻한 빛',co.length===1&&sn.length===1&&far(co[0],sn[0])<=3&&light(4,sn[0],2,warm),[co,sn]);
 ok('2층: 안에서 잠근 철문과 쇠지레',P(4,/^s4_shutdoor/).length===1&&P(4,/^s4_crowbar/).length===1&&light(4,P(4,/^s4_crowbar/)[0],.6));
 ok('2층: 복도 벽에 부푼 얼굴이 넷 넘게',fw.length>=4&&fw.every(q=>back(4,q)&&q.o.up>0),fw);}
// ---- 3 식당(4층) ---------------------------------------------------------------------------------------
{const ma=P(3,/^s4_maneat/),bc=P(3,/^s4_boltchair/),dt=P(3,/^s4_dinetable/);
 ok('4층: 마네킹이 열여섯 넘게 상마다 앉았고 빈 의자도 있다',ma.length>=16&&dt.length>=9&&dt.every(t=>ma.some(q=>far(q,t)<=1.1)&&bc.some(q=>far(q,t)<=1.1)),[ma.length,bc.length,dt.length]);
 ok('4층: 규칙판이 셋, 방마다 하나씩 벽에',P(3,/^s4_ruleboard/).length===3&&new Set(P(3,/^s4_ruleboard/).map(q=>roomOf(3,{x:q.x,y:q.y+.4}))).size===3);
 ok('4층: 주방에 화구·개수대·냉장고가 벽에 붙어 있다',['range','sink','fridgebig'].every(q=>P(3,new RegExp('^s4_'+q)).length>=1&&P(3,new RegExp('^s4_'+q)).every(p=>back(3,p))));
 ok('4층: 배식대와 식판 수레, 안내대',P(3,/^s4_serve/).length>=4&&P(3,/^s4_traycart/).length===2&&P(3,/^s4_hoststand/).length===1);}
// ---- 2 로비 --------------------------------------------------------------------------------------------
{const li=P(2,/^s4_lift/),ma=P(2,/^s4_mailbank/),inf=P(2,/^s4_infodesk/),ra=P(2,/^s4_raincoat/);
 ok('로비: 승강기는 하나, 가장 밝고 북쪽 벽에',li.length===1&&back(2,li[0])&&(Z(2).glow||[]).every(g=>far({x:g[0],y:g[1]},li[0])<=3||g[5]<=.44),li);
 ok('로비: 번호 없는 우편함이 셋 넘게 나란히',ma.length>=4&&ma.every(q=>back(2,q)));
 ok('로비: 안내 데스크와 우비가 곁에',inf.length===1&&ra.length===1&&far(inf[0],ra[0])<=4&&light(2,inf[0],1),[inf,ra]);
 ok('로비: 시멘트로 막은 문이 셋, 바깥에서 들인 빗물',P(2,/^s4_sealdoor/).length===3&&decal(2,/lotpuddle/).length>=1);}
// ---- 1 공터 --------------------------------------------------------------------------------------------
{const tf=P(1,/^s4_towerfront/),sc=P(1,/^s4_scooter/);
 ok('공터: 창 없는 탑의 앞면은 하나, 나가는 길 정면에',tf.length===1&&far(tf[0],exit(1))<=8&&light(1,tf[0],3.2),[tf,exit(1)]);
 ok('공터: 배달 스쿠터는 들어온 자리 곁에, 따뜻한 등 아래',sc.length===1&&far(sc[0],entry(1))<=6&&light(1,sc[0],1.4,warm),[sc,entry(1)]);
 ok('공터: 가로등 넷, 넘어진 말뚝과 띠, 출입 금지 팻말',P(1,/^s4_lamp4/).length===4&&P(1,/^s4_stake/).length>=3&&decal(1,/tapefall/).length>=2&&P(1,/^s4_keepsign/).length===1);
 ok('공터: 빗물 웅덩이가 여섯 넘게, 잡초는 스무 포기 안쪽',decal(1,/lotpuddle/).length>=6&&P(1,/^s4_weeds/).length>=10&&P(1,/^s4_weeds/).length<=20);}
console.log(bad?'R1631 '+bad+'/'+n+' 실패':'R1631 '+n+'/'+n+' 통과');process.exit(bad?1:0);
