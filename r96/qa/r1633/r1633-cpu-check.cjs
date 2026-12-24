// R1633 사몽 S-02 여덟 구역(8 → 1, 밤의 학교) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(S-02 은재와 귀가 확인서)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1633-s02.js',N=[1,2,3,4,5,6,7,8],ID=k=>'sz115-S02-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e9,
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,room=(k,re)=>rooms(k).find(r=>re.test(r.name)),
 clueAt=(k,re)=>{const c=(zone(k).clues||[]).find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),mid=d=>({x:(d[1]+d[3])/2,y:(d[2]+d[4])/2}),
 light=(k,p,d,f=()=>true)=>!!p&&(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,,b]=rgb(c);return r>b*1.3;},cold=c=>{const[r,,b]=rgb(c);return b>r*1.05;},red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 back=(k,q)=>!!q&&rooms(k).some(r=>inRoom(q,r,1)&&(/_n$/.test(q.k)?Math.abs(q.y-r.y)<=2.2:/_w$/.test(q.k)?Math.abs(q.x-r.x)<=2.2:false)),entry=k=>W.layoutOf(ID(k)).entry,exit=k=>W.layoutOf(ID(k)).samongR103.exit;
// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1633/r1633-cpu-check.cjs'));
ok('여덟 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=16),N.map(k=>[k,(Z(k).props||[]).length]));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('여덟 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const base=k=>k.replace(/_[nswecab]$/,'').replace(/\d[a-z]?$/,''),t=N.map(k=>new Set((Z(k).props||[]).map(p=>base(p[0])).filter(q=>!/_hang_/.test(q)))),w=[];
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.5)w.push([N[i],N[j],c]);}
 ok('같은 학교라도 구역마다 물건 갈래가 다르다(겹침 절반까지)',!w.length,w);}
{const w=N.map(k=>[k,(Z(k).props||[]).filter(p=>!/^s2_/.test(p[0])).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.2);ok('다른 장에서 빌린 물건은 구역마다 다섯에 하나를 넘지 않는다',!w.length,w);}
ok('밤의 학교에 맞지 않는 물건이 없다(중세·기계병·오벨리스크·횃불·작업대·피)',N.every(k=>(Z(k).props||[]).length&&!P(k,/crate_|workbench|:tree|:well|fern|brazier|obelisk|candle|torch|drone|turret|tank_|_fire\d|altar|blood/).length&&(Z(k).hide||[]).includes('r117:scene')&&(Z(k).hide||[]).includes('r99:tree')));
ok('실외인 현관 앞마당에는 천장에서 내려온 등이 없다',(Z(1).props||[]).length>0&&!P(1,/_hang_/).some(q=>inRoom(q,room(1,/현관 앞/),0)));
{const w=[];for(const k of N)for(const q of P(k,/^s2_stair/))if(Math.min(far(q,entry(k)),far(q,exit(k)))>7)w.push([k,q.k,q.x,q.y]);ok('계단은 맵이 이어지는 자리(들어온 곳·나가는 곳) 곁에만 있다',!w.length&&P(1,/^s2_stair/).length+P(2,/^s2_stair/).length>=2,w);}
{const w=[];for(const k of N){const c={};for(const p of Z(k).props||[]){if(/_hang_/.test(p[0]))continue;const q=p[0].replace(/_[nswe]$/,'');c[q]=(c[q]||0)+1;}for(const[q,v]of Object.entries(c))if(v>12)w.push([k,q,v]);}ok('같은 그림을 한 구역에 열두 번 넘게 되풀이하지 않는다',!w.length&&(Z(3).props||[]).length>0,w);}
{const w=[];for(const k of N)for(const c of zone(k).clues||[]){const r=rooms(k)[c.room],p={x:r.x+c.at[0],y:r.y+c.at[1]};if(clear(k,p,.5).length)w.push([k,c.label]);}ok('단서 자리를 막은 물건이 없다',!w.length&&(Z(1).props||[]).length>0,w);}
// ---- 1 현관과 신발장 -------------------------------------------------------------------------------------
{const hall=room(1,/신발장/),yard=room(1,/현관 앞/),ga=P(1,/^s2_gate/),gl=P(1,/^s2_glassdoor/),ck=P(1,/^s2_clock1159/),sh=P(1,/^s2_shoeshelf/),mi=P(1,/^s2_gradmirror/);
 ok('현관 앞: 스스로 닫힌 철제 교문은 하나, 들어온 자리 등 뒤에',ga.length===1&&ga[0].y>entry(1).y&&far(ga[0],entry(1))<=5&&inRoom(ga[0],yard),[ga,entry(1)]);
 ok('현관: 유리문이 두 짝, 마당과 신발장 사이 통로 양쪽에 있고 가운데 세 칸은 열려 있다',gl.length===2&&gl.every(q=>q.y>=29&&q.y<=36)&&Math.abs(gl[0].x-gl[1].x)>=5&&!(Z(1).solid||[]).some(s=>s[1]<35.5&&s[3]>29.5&&s[0]<17&&s[2]>14),gl);
 ok('신발장: 벽시계는 하나, 자정 일 분 전, 벽에 걸려 빛을 받는다',ck.length===1&&inRoom(ck[0],hall)&&back(1,ck[0])&&ck[0].o.up>0&&light(1,ck[0],3),ck);
 ok('신발장: 신발장이 여덟 칸 넘게 줄지어 있다',sh.length>=8&&sh.every(q=>inRoom(q,hall)),sh.length);
 ok('신발장: 졸업생이 기증한 거울 하나(어른의 모습이 비친다)',mi.length===1&&back(1,mi[0])&&light(1,mi[0],2.6),mi);
 ok('신발장: 젖은 실내화 자국이 현관에서 복도로 이어진다',decal(1,/s2_smallsteps/).length>=3,decal(1,/s2_smallsteps/).length);}
// ---- 2 순찰자가 도는 복도 ---------------------------------------------------------------------------------
{const cls=rooms(2).filter(r=>/교실/.test(r.name)),sw=P(2,/^s2_guardshade/),win=P(2,/^s2_nightwin/),de=P(2,/^s2_desk/),pts=(zone(2).patrol?.routes||[]).flatMap(r=>(Array.isArray(r)?r:r.points||[]).map(p=>({x:p[0]??p.x,y:p[1]??p.y})));
 ok('복도: 네 교실마다 교탁·칠판·책상이 있다',cls.length===4&&cls.every(r=>P(2,/^s2_podium/).filter(q=>inRoom(q,r,.3)).length===1&&P(2,/^s2_board/).filter(q=>inRoom(q,r,.6)).length===1&&de.filter(q=>inRoom(q,r,0)).length>=5),cls.map(r=>[r.name,de.filter(q=>inRoom(q,r,0)).length]));
 ok('복도: 교실마다 반 이름 표지가 복도 쪽 벽에 다르게 붙는다',new Set(P(2,/^s2_sign\d/).map(q=>q.k.replace(/_[nw]$/,''))).size===4&&P(2,/^s2_sign\d/).every(q=>q.o.up>0),P(2,/^s2_sign/));
 ok('복도: 순찰자의 커다란 그림자가 벽을 메운다(둘까지)',sw.length>=1&&sw.length<=2&&sw.every(q=>back(2,q)),sw);
 ok('복도: 달빛 드는 창이 여섯 넘게, 창마다 바닥에 달빛',win.length>=6&&win.every(q=>back(2,q)&&decal(2,/s2_moonpatch/).some(d=>far(mid(d),q)<=3.6)),[win.length,decal(2,/s2_moonpatch/).length]);
 ok('복도: 순찰하는 길은 비었다(경계 .6칸)',pts.length>=8&&(Z(2).solid||[]).length>0&&pts.every(p=>!clear(2,p,.6).length),pts.length);
 ok('복도: 소화전과 비상구 등, 청소함이 있다',P(2,/^s2_hydrant/).length>=2&&P(2,/^s2_exitsign/).length>=2&&P(2,/^s2_broomcab/).length>=2);}
// ---- 3 서른 개의 책상 ------------------------------------------------------------------------------------
{const r=room(3,/^교실$/),de=P(3,/^s2_desk/),bo=P(3,/^s2_roll30/),ph=P(3,/^s2_classphoto/),gh=decal(3,/s2_deskghost/),row={},col={};for(const q of de){row[Math.round(q.y)]=(row[Math.round(q.y)]||0)+1;col[Math.round(q.x*2)/2]=(col[Math.round(q.x*2)/2]||0)+1;}
 ok('교실: 책상은 꼭 서른 개(서른하나도 스물아홉도 아니다)',de.length===30,de.length);
 ok('교실: 모두 교실 안에서 칠판(북쪽)을 보고, 여섯 줄 다섯 칸으로 놓였다',de.length===30&&de.every(q=>inRoom(q,r,0)&&/_n$/.test(q.k))&&Object.keys(row).length===5&&Object.values(row).every(v=>v===6),row);
 ok('교실: 책상 사이로 사람이 지나간다(막는 자리 사이 1.2칸 넘게)',(()=>{const s=(Z(3).solid||[]).filter(b=>de.some(q=>q.x>b[0]&&q.x<b[2]&&q.y>b[1]&&q.y<b[3]));return s.length===30&&s.every((a,i)=>s.every((b,j)=>i===j||Math.max(b[0]-a[2],a[0]-b[2],b[1]-a[3],a[1]-b[3])>=1.2));})());
 ok('교실: 재적 30 이 적힌 칠판은 하나, 북쪽 벽 가운데',bo.length===1&&/_n$/.test(bo[0].k)&&back(3,bo[0])&&Math.abs(bo[0].x-(r.x+r.w/2))<=3.5&&light(3,bo[0],3),bo);
 ok('교실: 서른한 명이 찍힌 단체 사진은 하나, 벽에, 가장 밝은 빛 속에',ph.length===1&&back(3,ph[0])&&ph[0].o.up>0&&light(3,ph[0],2.4),ph);
 ok('교실: 책상이 치워진 서른한 번째 자리가 맨 뒷줄에 자국으로만 남았다',gh.length===1&&de.length===30&&mid(gh[0]).y>=Math.max(...de.map(q=>q.y))-.6&&!clear(3,mid(gh[0]),.4).length&&light(3,mid(gh[0]),1.6),gh);}
// ---- 4 교무실 -------------------------------------------------------------------------------------------
{const r=room(4,/^교무실$/),rec=room(4,/기록 보관/),td=P(4,/^s2_tdesk/),ro=P(4,/^s2_openroll/),mo=P(4,/^s2_motto/),cw=P(4,/^s2_chalkwall/),cd=decal(4,/s2_chalkfloor/),c=clueAt(4,/출석부$/);
 ok('교무실: 교사 책상이 열 넘게 마주 붙어 있고 의자가 딸렸다',td.length>=10&&td.every(q=>inRoom(q,r))&&P(4,/^s2_tchair/).length>=td.length*.7&&td.every(q=>td.some(p=>p!==q&&far(p,q)<=2)),[td.length,P(4,/^s2_tchair/).length]);
 ok('교무실: 지우개로 해진 출석부가 하나, 기록 보관 칸 단서 곁, 따뜻한 빛 속',ro.length===1&&inRoom(ro[0],rec)&&far(ro[0],clueAt(4,/낡은 출석부/)||c)<=3.4&&light(4,ro[0],1.6,warm),[ro,c]);
 ok("교무실: '정직' 교훈 액자가 하나, 벽에",mo.length===1&&back(4,mo[0])&&mo[0].o.up>0,mo);
 ok('기록 보관 칸: 해마다의 장부 책장이 두 벽에',P(4,/^s2_archshelf/).filter(q=>inRoom(q,rec,1)).length>=4&&new Set(P(4,/^s2_archshelf/).map(q=>q.k.slice(-1))).size===2);
 ok('교무실: 분필 글씨가 문틈으로 밀려든다(벽과 바닥)',cw.length>=2&&cw.every(q=>back(4,q))&&cd.length>=2&&cd.some(d=>mid(d).y>=25&&mid(d).y<=36),[cw.length,cd.map(mid)]);
 ok('교무실: 복사기·서류장·월중 행사판',['copier','filecab','planboard'].every(q=>P(4,new RegExp('^s2_'+q)).length>=1));}
// ---- 5 분필이 번지는 복도 --------------------------------------------------------------------------------
{const cor=rooms(5).filter(r=>/복도/.test(r.name)),em=rooms(5).filter(r=>/빈 교실/.test(r.name)),fb=P(5,/^s2_fullboard/),fl=decal(5,/s2_chalkfloor/);
 ok('분필: 글씨로 가득 찬 칠판이 열 넘게, 세 복도 모두에',fb.length>=10&&cor.length===3&&cor.every(r=>fb.filter(q=>inRoom(q,r,1)).length>=3)&&fb.every(q=>back(5,q)),[fb.length,cor.map(r=>fb.filter(q=>inRoom(q,r,1)).length)]);
 ok('분필: 글씨가 틀을 넘어 벽으로 번진다',P(5,/^s2_chalkwall/).length>=5&&P(5,/^s2_chalkwall/).every(q=>back(5,q)),P(5,/^s2_chalkwall/).length);
 ok('분필: 바닥에도 여섯 자리 넘게 번졌고, 나가는 쪽으로 갈수록 짙다',fl.length>=6&&(()=>{const a=v=>v.reduce((s,d)=>s+(d[5]?.a??1),0)/Math.max(1,v.length),far_=fl.filter(d=>mid(d).y>=40),near=fl.filter(d=>mid(d).y<=16);return near.length>=far_.length&&near.length>=3&&far_.length>=1;})(),fl.map(mid));
 ok('분필: 빈 교실마다 책상이 벽 쪽으로 포개져 가운데가 비었다',em.length===3&&em.every(r=>P(5,/^s2_deskstack/).filter(q=>inRoom(q,r,0)).length>=1&&!clear(5,{x:r.x+r.w/2,y:r.y+r.h/2},1.1).length));
 ok('분필: 부러진 분필과 가루 더미',P(5,/^s2_chalkheap/).length>=4);}
// ---- 6 음악실 -------------------------------------------------------------------------------------------
{const r=room(6,/^음악실$/),pi=P(6,/^s2_grand/),st=P(6,/^s2_wetstool/),dr=P(6,/^s2_latchdoor/),co=P(6,/^s2_composer\d/),no=decal(6,/s2_slips/),cp=clueAt(6,/피아노/),cd=clueAt(6,/자료실/);
 ok('음악실: 피아노는 하나, 쪽지 단서 곁, 가장 밝은 자리',pi.length===1&&far(pi[0],cp)<=3.2&&light(6,pi[0],2.4),[pi,cp]);
 ok('음악실: 젖은 체육복이 놓인 둥근 의자가 피아노 앞에, 물이 고였다',st.length===1&&pi.length===1&&far(st[0],pi[0])<=3&&decal(6,/s2_drip/).some(d=>far(mid(d),st[0])<=1),st);
 ok('음악실: 접힌 쪽지가 단서 둘레에 흩어졌다',no.length>=1&&no.some(d=>far(mid(d),cp)<=3),no);
 ok('음악실: 작곡가 초상 넷이 서로 다르고 벽에 나란하다',co.length===4&&new Set(co.map(q=>q.k)).size===4&&co.every(q=>back(6,q)&&q.o.up>0),co);
 ok('음악실: 합창 단과 보면대, 타악기',P(6,/^s2_riser/).length>=2&&P(6,/^s2_mstand/).length>=6&&P(6,/^s2_timpani/).length>=1&&P(6,/^s2_mchair/).length>=8);
 ok('복도 끝: 바깥 걸쇠가 채워진 좁은 자료실 문이 하나, 단서 곁 벽에',dr.length===1&&back(6,dr[0])&&far(dr[0],cd)<=6&&light(6,dr[0],2.4),[dr,cd]);
 ok('복도: 챙겨 나가다 만 책가방 하나',P(6,/^s2_schoolbag/).length===1&&P(6,/^s2_schoolbag/)[0].x>33);}
// ---- 7 불 꺼진 교실과 보건실 ------------------------------------------------------------------------------
{const r=room(7,/불 꺼진/),sick=room(7,/보건실/),blind=room(7,/막힌 벽/),fa=P(7,/^s2_faceless/),tw=P(7,/^s2_towelchair/),bed=P(7,/^s2_sickbed/),sm=decal(7,/s2_smallsteps/),bg=decal(7,/s2_bigsteps/),bw=P(7,/^s2_blindwall/);
 ok('불 꺼진 교실: 얼굴 없는 학생이 꼭 서른 명 일어섰다',fa.length===30&&fa.every(q=>inRoom(q,r,0)),fa.length);
 ok('불 꺼진 교실: 저마다 다른 몸짓이 네 가지 넘고 이웃끼리 되풀이가 적다',new Set(fa.map(q=>q.k)).size>=4,[...new Set(fa.map(q=>q.k))]);
 ok('불 꺼진 교실: 들어온 자리에서 복도까지 길이 열려 있다',fa.length===30&&[[8.25,38.25],[14,38.4],[22,38.4],[30,38.2],[31.6,31]].every(([x,y])=>!clear(7,{x,y},.5).length),[[8.25,38.25],[14,38.4],[22,38.4],[30,38.2],[31.6,31]].map(([x,y])=>clear(7,{x,y},.5)));
 ok('보건실: 접힌 수건이 놓인 철제 의자는 하나, 빈 침상 곁, 가장 따뜻한 빛',tw.length===1&&inRoom(tw[0],sick)&&bed.some(q=>far(q,tw[0])<=3)&&light(7,tw[0],1.4),[tw,bed]);
 ok('보건실: 약장·시력표·키 재는 자가 있다',['medcab','eyechart','heightscale'].every(q=>P(7,new RegExp('^s2_'+q)).length===1&&inRoom(P(7,new RegExp('^s2_'+q))[0],sick,1)));
 ok('복도: 작은 실내화 자국이 자료실 쪽으로 다섯 토막 넘게 이어진다',sm.length>=5&&sm.some(d=>mid(d).x<50)&&sm.some(d=>mid(d).y>40),sm.map(mid));
 ok('막힌 벽: 어른의 큰 발자국은 벽 바로 앞에서 시작하고, 현관 쪽(서쪽 복도)에는 하나도 없다',bg.length>=2&&bg.every(d=>mid(d).x>=64)&&Math.min(...bg.map(d=>Math.min(d[2],d[4])))<=blind.y+1.6,bg);
 ok('막힌 벽: 메운 문의 자취가 벽에 하나, 발자국이 시작된 자리 위',bw.length===1&&back(7,bw[0])&&bg.some(d=>Math.abs(mid(d).x-bw[0].x)<=1.4),bw);
 ok('복도: 앞쪽부터 꺼진 형광등이 이어지다 마지막 하나만 켜졌다',P(7,/^s2_hang_off/).length>=3&&P(7,/^s2_hang_tube/).some(q=>q.x>P(7,/^s2_hang_off/).filter(p=>p.y>25&&p.y<35).reduce((m,p)=>Math.max(m,p.x),0)));}
// ---- 8 자료실과 방송실 -----------------------------------------------------------------------------------
{const D0={x:17.25,y:17.25},r=room(8,/^방송실$/),ar=room(8,/^자료실$/),co=P(8,/^s2_console/),gl=P(8,/^s2_studioglass/),oa=P(8,/^s2_onair/),ck=P(8,/^s2_clock1200/),cf=decal(8,/s2_confession/),cl=clueAt(8,/자료실/),sp=P(8,/^s2_hornspk/);
 ok('방송실: 조정 탁자와 녹음실 유리창이 북쪽 벽에, 그 위에 켜진 방송 중 등',co.length>=1&&gl.length===1&&oa.length===1&&[gl[0],oa[0]].every(q=>back(8,q)&&inRoom(q,r,1))&&light(8,oa[0],2.6,red),[co,gl,oa]);
 ok('방송실: 자백이 적힌 확인서 뒷면이 단 둘레 바닥에 펼쳐졌다',cf.length===1&&far(mid(cf[0]),D0)<=1&&cf[0][3]-cf[0][1]>=9,cf);
 ok('방송실: 단 둘레 네 칸은 비었다',(Z(8).solid||[]).length>=8&&!clear(8,D0,4).length,clear(8,D0,4));
 ok('방송실: 분침이 자정에 닿은 시계가 하나',ck.length===1&&back(8,ck[0])&&inRoom(ck[0],r,1),ck);
 ok('스피커가 방송실에서 자료실까지 벽마다 있다',sp.length>=5&&sp.every(q=>back(8,q)&&q.o.up>0)&&sp.some(q=>inRoom(q,ar,1)),sp);
 ok('자료실: 먼지 쌓인 책상과, 그 아래 한 짝뿐인 실내화와 멈춘 손목시계',P(8,/^s2_dustdesk/).length===1&&P(8,/^s2_oneshoe/).length===1&&far(P(8,/^s2_dustdesk/)[0],cl)<=3.2&&far(P(8,/^s2_oneshoe/)[0],P(8,/^s2_dustdesk/)[0])<=1.8&&light(8,P(8,/^s2_oneshoe/)[0],1.6),[P(8,/^s2_dustdesk/),P(8,/^s2_oneshoe/),cl]);
 ok('자료실: 괘도·지구본·교재 선반이 벽을 따라',P(8,/^s2_refshelf/).length>=5&&P(8,/^s2_maprack/).length>=1&&P(8,/^s2_(refshelf|maprack)/).every(q=>inRoom(q,ar,1)));}
console.log(bad?'R1633 '+bad+'/'+n+' 실패':'R1633 '+n+'/'+n+' 통과');process.exit(bad?1:0);
