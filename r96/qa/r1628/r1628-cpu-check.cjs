// R1628 사몽 S-06 뒤 열두 구역(23 → 12) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-06)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1628-s06.js',N=[12,13,14,15,16,17,18,19,20,21,22,23],ID=k=>'sz115-S06-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r,0)),
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},green=c=>{const[r,g,b]=rgb(c);return g>r*1.3&&g>b*1.1;},cyan=c=>{const[r,g,b]=rgb(c);return b>r*1.4&&g>r*1.2;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 back=(k,q)=>rooms(k).some(r=>inRoom(q,r,1)&&(/_n$/.test(q.k)?Math.abs(q.y-r.y)<=2.2:/_w$/.test(q.k)?Math.abs(q.x-r.x)<=2.2:false));
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1628/r1628-cpu-check.cjs'));
ok('열두 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=14),N.map(k=>[k,(Z(k).props||[]).length]));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('열두 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){if(N[i]===20||N[j]===20)continue;const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.55)w.push([N[i],N[j],c]);}
 ok('구역마다 물건 갈래가 다르다(되돌아온 방들이 토막 난 20 은 뺀다, 겹침 절반 남짓까지)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(r[a-g]|g|s7)_/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('기계의 시대에 맞지 않는 옛 물건이 없다(나무·우물·화로·촛불·나무 상자·장식장·오벨리스크)',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate_|cabinet|workbench|tree|well|fern|brazier|obelisk|candle|flame|torch/).length&&(Z(k).hide||[]).includes('r117:scene')));
{const w=N.filter(k=>k!==18&&P(k,/_hang_/).length<3);ok('실내 열한 구역은 매단 등·늘어진 선으로 밝히고 불꽃이 없다',!w.length,w);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nw]$/,'');c[q]=(c[q]||0)+1;}const big=rooms(k).length>12?9:6;for(const[q,v]of Object.entries(c))if(v>big)w.push([k,q,v]);}ok('같은 조형물을 한 구역에 여섯 번 넘게(미로는 아홉 번 넘게) 늘어놓지 않았다',!w.length,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.55).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length,w);}
// ---- 23 무너진 중앙 통제실 ------------------------------------------------------------------------------
{const D0={x:17.5,y:17},a=rooms(23)[0],sc=P(23,/^s6_bigscreen_n/),co=P(23,/^s6_console\d_n/).filter(q=>inRoom(q,a)),tr=P(23,/^s6_truss[012]$/),cm=decal(23,/cmdlines/),pr=P(23,/./).filter(p=>!/_hang_/.test(p.k));
 ok('통제실: 단상 둘레 여덟 칸은 비어 있다',(Z(23).solid||[]).length>=8&&!clear(23,D0,8).filter(s=>s[2]-s[0]>.8).length&&!pr.filter(p=>far(p,D0)<8).length,[clear(23,D0,8),pr.filter(p=>far(p,D0)<8)]);
 ok('통제실: 커다란 화면이 뒷벽 가운데, 단과 나란하다',sc.length===1&&Math.abs(sc[0].x-D0.x)<=1.6&&sc[0].o.w==='n',sc);
 ok('통제실: 화면 앞에 관제 책상이 왼쪽 둘·오른쪽 둘',co.filter(q=>q.x<D0.x-3).length>=2&&co.filter(q=>q.x>D0.x+3).length>=2,co);
 ok('통제실: 왼쪽 기계는 푸르게, 오른쪽 기계는 붉게(내 편과 거부당한 편)',light(23,{x:13.2,y:8.2},2,cyan)&&light(23,{x:21.8,y:8.2},2,red));
 ok('통제실: 검은 명령선이 단에서 바닥으로 뻗는다',cm.length>=1&&far(mid(cm[0]),D0)<=1.2&&cm[0][3]-cm[0][1]>=12,cm);
 ok('통제실: 들보가 세 토막으로 부러져 한 줄로 떨어졌다',tr.length===3&&tr.every(q=>Math.abs(q.y-tr[0].y)<=.6)&&new Set(tr.map(q=>q.k)).size===3,tr);
 ok('통제실: 끊긴 굵은 선이 천장에서 셋 늘어졌다',P(23,/^s6_hang_cable/).filter(q=>inRoom(q,a)).length>=3);}
// ---- 22 스무 살의 원룸 --------------------------------------------------------------------------------
{const g=P(22,/^s6_irondoor/),dk=P(22,/^s6_roomdesk/),fu=P(22,/^s6_futon/),fr=P(22,/^s6_fridge/),i=dk[0]?roomOf(22,dk[0]):-1;
 ok('원룸: 복도에 똑같은 철문이 넷 넘게 늘어섰다',g.length>=5&&g.filter(q=>Math.abs(q.y-g[1].y)<.1).length>=4&&g.every(q=>back(22,q)),g);
 ok('원룸: 좁은 방 하나에 책상·이부자리·냉장고가 모두 있다',dk.length===1&&fu.length===1&&fr.length===1&&i>=0&&[fu[0],fr[0]].every(q=>roomOf(22,q)===i),[dk,fu,fr]);
 ok('원룸: 책상 위 약병에 빛이 떨어진다',dk.length===1&&light(22,dk[0],2.6));
 ok('원룸: 문마다 벗어 둔 신과 깔개가 있다',P(22,/^s6_shoes/).length>=3&&decal(22,/shoemat/).length>=4);
 ok('원룸: 이부자리는 벽 구석에 깔렸고 떠 있지 않다',fu.length===1&&!fu[0].o.up&&i>=0&&Math.min(fu[0].x-rooms(22)[i].x,rooms(22)[i].y+rooms(22)[i].h-fu[0].y)<=4.4,fu);}
// ---- 21 코어 파편 -----------------------------------------------------------------------------------
{const h=P(21,/^s6_holotable/),c=P(21,/^s6_coreshard/);
 ok('기록: 도약 발판 설계가 뜬 투사대가 넓은 홀에, 설계 고리가 그 밑 바닥에 새겨졌다',h.length===1&&decal(21,/planrings/).length===1&&far(mid(decal(21,/planrings/)[0]),h[0])<=.8&&light(21,h[0],1.6,cyan),h);
 ok('기록: 적의 코어 파편은 하나뿐이고 다른 방에서 붉게 남아 있다',c.length===1&&h.length===1&&roomOf(21,c[0])!==roomOf(21,h[0])&&light(21,c[0],1.6,red),c);
 ok('기록: 저장 장치 선반이 열두 넘게 벽을 채운다',P(21,/^s6_rack/).length>=12&&P(21,/^s6_rack/).every(q=>back(21,q)),P(21,/^s6_rack/).length);}
// ---- 20 무수한 시간 도약 ------------------------------------------------------------------------------
{const p=P(20,/^s6_pad\d$/),e=P(20,/^s6_farecho\d$/),rs=rooms(20).filter(r=>(Z(20).props||[]).some(q=>!/_hang_/.test(q[0])&&inRoom({x:q[1],y:q[2]},r,.9))),t=new Set(P(20,/^s6_(medchair|irondoor|ammorack|warboard|cot|medshelf|vaultdoor|partition|canshelf|console|target|fridge|bunk)/).map(q=>q.k.replace(/\d?_[nw]$/,'')));
 ok('도약: 발판이 일곱 넘게, 멀쩡한 것부터 다 닳은 것까지 네 상태가 다 있다',p.length>=7&&new Set(p.map(q=>q.k)).size===4,p.map(q=>q.k));
 ok('도약: 발판마다 시간의 금이 바닥에 벌어졌다',p.length&&p.every(q=>decal(20,/timecrack/).some(d=>far(mid(d),q)<=2.4)));
 ok('도약: 발판은 서로 두 방 넘게 떨어졌다',p.length>=7&&p.every((a,i)=>p.every((b,j)=>i===j||Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>=17)));
 ok('도약: 스쳐 가는 두 사람의 잔상이 다섯 넘게, 세 자세로',e.length>=5&&new Set(e.map(q=>q.k)).size>=3,e.length);
 ok('도약: 다시 들른 방(대기실·창고·원룸·대피소…)의 토막이 여덟 갈래 넘게 겹친다',t.size>=8,[...t]);
 ok('도약: 갈림길을 기억할 수 있게 방의 열에 일곱 넘게 볼거리가 있다',rs.length>=rooms(20).length*.7,[rs.length,rooms(20).length]);}
// ---- 19 무인도 벙커 ----------------------------------------------------------------------------------
{const v=P(19,/^s6_vaultdoor/),se=P(19,/^s6_seapic/),en=W.layoutOf(ID(19)).entry,b=P(19,/^s6_bunk/),dn=P(19,/^s6_dinette/);
 ok('벙커: 밖에서만 열리는 두꺼운 문이 들어온 자리 뒤에 있다',v.length>=1&&v.some(q=>far(q,en)<=6)&&v.every(q=>back(19,q)),[v,en]);
 ok('벙커: 창 대신 바다 그림이 다섯 넘게 벽에 걸렸다',se.length>=5&&se.every(q=>q.o.w),se.length);
 ok('벙커: 문 옆에 눌러 닳은 통신기가 있다',P(19,/^s6_intercom/).some(q=>v.some(d=>far(d,q)<=6.5)),P(19,/^s6_intercom/));
 ok('벙커: 식탁은 한 벌뿐, 돗자리 위에 놓이고 따뜻한 빛이 떨어진다',dn.length===1&&decal(19,/reedmat/).some(d=>far(mid(d),dn[0])<=.6)&&light(19,dn[0],1.6),dn);
 ok('벙커: 침대가 부모 방과 동생 방에 따로 있다',new Set(b.map(q=>rooms(19).findIndex(r=>inRoom(q,r,.9)))).size>=2,b);
 ok('벙커: 통조림 선반과 물통으로 버틴 나날',P(19,/^s6_canshelf/).length>=3&&P(19,/^s6_waterdrum/).length>=2);}
// ---- 18 눈밭의 지휘 기체 -------------------------------------------------------------------------------
{const m=P(18,/^s6_warmech/),t=P(18,/^s6_snowturret/),s=P(18,/^s6_snowprone/);
 ok('눈밭: 흉갑이 열린 기체 하나, 붉은 코어와 초록빛이 함께 비친다',m.length===1&&light(18,m[0],1.6,red)&&light(18,m[0],3,green),m);
 ok('눈밭: 눈 밑에서 솟은 포탑이 넷 넘게 기체를 둘러쌌다',m.length===1&&t.length>=4&&t.every(q=>far(q,m[0])>=8&&far(q,m[0])<=20)&&new Set(t.map(q=>(q.x>m[0].x)+','+(q.y>m[0].y))).size>=3,t);
 ok('눈밭: 겨눈 자리(엎드린 눈 둔덕과 총)가 기체와 마주 보고, 기어 온 자국이 이어진다',s.length===1&&m.length===1&&Math.abs(s[0].x-m[0].x)<=1.5&&m[0].y-s[0].y>=10&&decal(18,/snowdrag/).some(d=>Math.abs(mid(d).x-s[0].x)<=1.5&&d[4]<=s[0].y&&s[0].y-d[4]<=4),s);
 ok('눈밭: 방사능 계수기가 초록빛 속에 하나',P(18,/^s6_meter/).length===1&&light(18,P(18,/^s6_meter/)[0],1.6,green));
 ok('눈밭: 하늘의 초록 장막이 바닥에 셋 넘게 어린다',decal(18,/auroraveil/).length>=3);
 ok('눈밭: 바깥이라 매단 등이 없다',!P(18,/_hang_/).length&&(Z(18).props||[]).length>5);}
// ---- 17 만년설 아래 벙커 -------------------------------------------------------------------------------
{const cr=P(17,/^s6_cradle/),tg=P(17,/^s6_target/),r1=rooms(17).findIndex(r=>cr[0]&&inRoom(cr[0],r));
 ok('얼음 벙커: 탄약 상자로 만든 요람이 하나, 돗자리와 따뜻한 빛 위에 있다',cr.length===1&&decal(17,/reedmat/).some(d=>far(mid(d),cr[0])<=1)&&light(17,cr[0],1.6),cr);
 ok('얼음 벙커: 요람 곁에 부모 침대가 있다',P(17,/^s6_bunk/).some(q=>far(q,cr[0])<=8.5),P(17,/^s6_bunk/));
 ok('얼음 벙커: 똑같이 쪼갠 배급 탁자 하나와 잠긴 해치 하나',P(17,/^s6_ration_/).length===1&&P(17,/^s6_hatch/).length===1&&back(17,P(17,/^s6_hatch/)[0]));
 ok('사격장: 건넌방 뒷벽에 과녁이 넷 넘게 나란하고, 요람은 그 방에 없다',tg.length>=4&&tg.every(q=>Math.abs(q.y-tg[0].y)<.1&&inRoom(q,rooms(17)[1],1))&&r1!==1,tg);
 ok('사격장: 총 손질대와 탄피',P(17,/^s6_riflebench/).length===1&&decal(17,/casings/).length>=1);}
// ---- 16 되풀이되는 사흘 -------------------------------------------------------------------------------
{const w=P(16,/^s6_warboard/),ws=P(16,/^s6_worldscreen/),wr=new Set(w.map(q=>rooms(16).findIndex(r=>inRoom(q,r,.9))));
 ok('사흘: 똑같은 칠판이 세 방에 하나씩(같은 사흘의 되풀이)',w.length>=3&&wr.size>=3,w);
 ok('사흘: 꺼져 가는 도시의 세계지도가 지휘 본부에 하나, 앞에 책상 셋, 붉은 빛',ws.length===1&&P(16,/^s6_console\d_n/).filter(q=>Math.abs(q.x-ws[0].x)<=4&&q.y-ws[0].y>0&&q.y-ws[0].y<=4).length>=3&&light(16,ws[0],5.5,red),ws);
 ok('사흘: 격추된 무인기가 두 방에 하나씩',P(16,/^s6_deaddrone/).length===2&&new Set(P(16,/^s6_deaddrone/).map(q=>roomOf(16,q))).size===2);
 ok('사흘: 마지막 방공호 문이 붉은 빛 아래 있다',P(16,/^s6_finalhatch/).length>=1&&P(16,/^s6_finalhatch/).every(q=>light(16,q,3.6,red)));}
// ---- 15 제3 대피소 ----------------------------------------------------------------------------------
{const b=P(15,/^s6_blastdoor/),h=P(15,/^s6_partition1/),f=clueAt(15,/./)&&zone(15).clues.map(c=>{const r=rooms(15)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};}),bd=P(15,/^s6_rationdrop/);
 ok('대피소: 안쪽에서 열린 방폭문은 하나, 단서 곁이다',b.length===1&&f.some(c=>far(c,b[0])<=4.6),[b,f]);
 ok('대피소: 구멍 난 칸막이는 오직 하나, 그 방에 단서가 있다',h.length===1&&f.some(c=>far(c,h[0])<=4.6),h);
 ok('대피소: 그 방 문턱에 떨어진 배급 꾸러미와 탄피',bd.length===1&&h.length===1&&far(bd[0],h[0])<=6&&decal(15,/casings/).some(d=>far(mid(d),h[0])<=5),bd);
 ok('대피소: 말짱한 간이침대와 칸막이가 수십',P(15,/^s6_cot/).length+P(15,/^s6_partition0/).length>=14);
 ok('대피소: 입구에서 방폭문까지 대피 화살표가 이어진다',decal(15,/evacarrow/).length>=3);}
// ---- 14 의료 지원반 대기실 -----------------------------------------------------------------------------
{const s=P(14,/^s6_sorttable/),c=P(14,/^s6_medchair0/),tv=P(14,/^s6_tvset/),ws=P(14,/^s6_worldscreen/),r=p=>rooms(14).findIndex(q=>inRoom(p,q,.9));
 ok('대기실: 첫 방에 붕대 나누던 탁자와 점검 키트 놓인 의자',s.some(q=>r(q)===r(c.find(v=>r(v)===r(q))||{x:-9,y:-9})),[s,c]);
 ok('대기실: 약장이 셋 넘게, 하나는 문이 열렸다',P(14,/^s6_medshelf/).length>=3&&P(14,/^s6_medshelf1/).length>=1);
 ok('대기실: 끝난 전쟁을 떠드는 텔레비전이 벽에 걸렸다',tv.length>=1&&tv.every(q=>q.o.w),tv);
 ok('대기실: 폭격 좌표의 화면은 붉은 빛 아래 다른 방에 있다',ws.length===1&&light(14,ws[0],5,red)&&tv.length&&r(ws[0])!==r(tv[0]),ws);
 ok('대기실: 기다리던 의자가 복도와 방에 넷 넘게',P(14,/^s6_medchair/).length>=4);}
// ---- 13 폐쇄된 탄약 창고 -------------------------------------------------------------------------------
{const cal=P(13,/^s6_calendar/),co=decal(13,/coilring/),rp=P(13,/^s6_radiopack/);
 ok('창고: 떨어진 자리에 고리가 눌어붙었다(기억 조각 둘레, 붉은 빛)',co.length===1&&far(mid(co[0]),{x:11.5,y:9})<=1&&light(13,mid(co[0]),1.6,red),co);
 ok('창고: 사흘 전을 가리키는 전자 달력이 그 방 벽에 걸렸다',cal.some(q=>q.o.w&&inRoom(q,rooms(13).find(r=>inRoom({x:11.5,y:9},r)),1)),cal);
 ok('창고: 그녀의 목소리가 잡힌 통신기 하나에 따뜻한 빛',rp.length===1&&light(13,rp[0],3),rp);
 ok('창고: 탄약 선반과 상자가 열두 넘게, 모두 벽에 붙었다',P(13,/^s6_(ammorack|crates)/).length>=12&&P(13,/^s6_(ammorack|crates)/).every(q=>back(13,q)),P(13,/^s6_(ammorack|crates)/).filter(q=>!back(13,q)));
 ok('창고: 바닥 궤도에 손수레',P(13,/^s6_railcart/).length>=1);}
// ---- 12 위쪽 통로 -----------------------------------------------------------------------------------
{const c=P(12,/^s6_chaser/),f=P(12,/^s6_(dustfall|truss|bulkhead1)|^re_rubble/),bh=P(12,/^s6_bulkhead0/);
 ok('통로: 붉은 눈의 무인기가 다섯 넘게, 그 가운데 셋은 아직 빛난다',c.length>=5&&c.filter(q=>light(12,q,2,red)).length>=3,c);
 ok('통로: 내려앉은 천장이 열 넘게 흩어졌다',f.length>=10,f.length);
 ok('통로: 찢긴 격벽이 북쪽과 서쪽 벽에 셋씩 넘게',bh.filter(q=>/_n$/.test(q.k)).length>=3&&bh.filter(q=>/_w$/.test(q.k)).length>=3,bh);
 ok('통로: 끌린 자국과 그을음',decal(12,/dragmark/).length>=3&&decal(12,/scorch/).length>=3);
 ok('통로: 입구 앞방에서 출구까지 큰 물건이 한곳에 뭉치지 않는다',f.length&&f.every((a,i)=>f.filter((b,j)=>i!==j&&far(a,b)<3&&!/truss/.test(a.k+b.k)).length===0));}
console.log(bad?'R1628 '+bad+'/'+n+' 실패':'R1628 '+n+'/'+n+' 통과');process.exit(bad?1:0);
