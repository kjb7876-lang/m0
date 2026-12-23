// R1624 사몽역행 R-04(붉은 교각·문의 늪·기우는 집들·수업 방·문 위에 매달린 것들·결말을 먹는 도시·성당 제단) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본(R-07·R-08·R-09)에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1624-rd.js',N=[1,2,3,4,5,6,7],ID=k=>'sz115-RD-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 zone=k=>W.zones.get(ID(k)).z,rooms=k=>zone(k).rooms,inRoom=(p,r,m=.6)=>p.x>=r.x-m&&p.x<=r.x+r.w+m&&p.y>=r.y-m&&p.y<=r.y+r.h+m,
 clueAt=(k,re)=>{const c=zone(k).clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),covers=(d,p,m=0)=>p.x>=d[1]-m&&p.x<=d[3]+m&&p.y>=d[2]-m&&p.y<=d[4]+m,
 light=(k,p,d,f=()=>true)=>(Z(k).glow||[]).some(g=>far({x:g[0],y:g[1]},p)<=d&&f(g[4])),rgb=c=>{const v=typeof c==='number'?c:parseInt(String(c).slice(1),16);return[v>>16&255,v>>8&255,v&255];},
 warm=c=>{const[r,,b]=rgb(c);return r>b*1.25;},red=c=>{const[r,g,b]=rgb(c);return r>g*1.6&&r>b*1.6;},
 clear=(k,c,rad)=>(Z(k).solid||[]).filter(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))<=rad),
 band=(k,x0,x1,y0,y1)=>(Z(k).solid||[]).filter(s=>s[2]>x0&&s[0]<x1&&s[3]>y0&&s[1]<y1);

// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1624/r1624-cpu-check.cjs'));
ok('일곱 구역이 모두 꾸며졌다',N.every(k=>(Z(k).props||[]).length>=12),N.map(k=>(Z(k).props||[]).length));
{const all=Object.entries(D.look),mine=N.map(k=>D.look[ID(k)]?.file);ok('일곱 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const t=N.map(k=>new Set((Z(k).props||[]).map(p=>p[0].replace(/_[nswecab]$|\d(_[nw])?$/,'')).filter(q=>!/lamp/.test(q)))),w=[];for(let i=0;i<7;i++)for(let j=i+1;j<7;j++){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.35)w.push([i+1,j+1,c]);}ok('구역끼리 같은 물건을 돌려쓰지 않는다(등 빼고 35% 이하)',!w.length,w);}
{const w=N.map(k=>[k,P(k,/^(rf_(?!hang_lamp)|re_|rg_)/).length,(Z(k).props||[]).length]).filter(([,a,b])=>!b||a/b>.25);ok('다른 장에서 빌린 물건은 구역마다 네에 하나를 넘지 않는다',!w.length,w);}
ok('실내(수업 방·복도)에는 불꽃 등이 없다(전등만)',[4,5].every(k=>P(k,/lamp/).length>=3&&!P(k,/torch|brazier|candle|fire/).length),[4,5].map(k=>P(k,/lamp/).length));

// ---- RD-1 붉은 교각·병원 복도 다리 ---------------------------------------------------------------
{const[a,b,c,d]=rooms(1),lily=P(1,/^rd_lily\d$/),bed=P(1,/^rd_sleepbed\d_[nw]$/),eye=P(1,/^rd_eyebeam/),watch=P(1,/^rd_watch/),raf=P(1,/^rd_rafter/),wet=decal(1,/blackwater/);
 ok('다리: 건너온 다리 머리가 병원 복도로 바뀌어 있다(병동 문과 장판)',P(1,/^g_door_ward/).some(q=>inRoom(q,a))&&decal(1,/wardtile/).some(q=>covers(q,{x:a.x+a.w/2,y:a.y+a.h/2})));
 ok('다리: 거대한 수련이 여섯 넘게, 봉오리·반쯤 핀 것·마을을 품은 것이 모두 있다',lily.length>=6&&new Set(lily.map(q=>q.k)).size===3,lily.map(q=>q.k));
 const L=W.layoutOf(ID(1)),walls=L.walls.filter(w=>!w.decorative),near=q=>Math.min(...walls.map(w=>{const vx=w.depth>w.width?w.width:w.width,vy=w.depth;return Math.hypot(Math.max(Math.abs(q.x-w.x)-vx/2,0),Math.max(Math.abs(q.y-w.y)-vy/2,0));}));
 ok('다리: 수련은 난간에 들러붙어 있다(난간에서 1.6칸 안)',lily.length>0&&lily.every(q=>near(q)<=1.6),lily.map(q=>+near(q).toFixed(2)));
 ok('다리: 잠들지 못한 주민의 침상이 셋 넘게, 침상마다 바로 위 천장에 눈알이 매달렸다',bed.filter(q=>inRoom(q,c)).length>=3&&bed.filter(q=>inRoom(q,c)).every(q=>eye.some(e=>(e.o.up||0)>30&&far(e,q)<1.6)),[bed.length,eye.length]);
 ok('다리: 감시 장치가 둘 넘게, 붉은 빛을 켠 채 침상 옆에 있다',watch.length>=2&&watch.every(q=>light(1,q,2,red)&&bed.some(e=>far(e,q)<4.2)),watch.map(q=>[q.x,q.y]));
 ok('다리: 이웃집 서까래가 무너졌고, 그 방 침대에서 검은 늪물이 배어 나온다',raf.some(q=>inRoom(q,d))&&bed.some(q=>inRoom(q,d)&&wet.some(e=>covers(e,q,.6))));
 ok('다리: 가운데 다리 폭 3칸은 비었다',(Z(1).solid||[]).length>=8&&!band(1,36,62,28.2,31.2).length&&!band(1,16,25,55,58).length,[band(1,36,62,28.2,31.2),band(1,16,25,55,58)]);}
// ---- RD-2 사라지는 문들의 늪 --------------------------------------------------------------------
{const z=zone(2),L=W.layoutOf(ID(2)),cells=new Set([...L.floorCells].map(String)),g=(p)=>[Math.floor(p[0]),Math.floor(p[1])],S=g([L.entry.x,L.entry.y]),EX=(L.samongR103||{}).exit,X=g([EX.x,EX.y]),prev=new Map([[S+'',null]]),q=[S];
 for(let i=0;i<q.length;i++)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=[q[i][0]+a,q[i][1]+b];if(cells.has(c+'')&&!prev.has(c+'')){prev.set(c+'',q[i]);q.push(c);}}
 const way=[];for(let c=X;c;c=prev.get(c+''))way.push({x:c[0]+.5,y:c[1]+.5});const room=p=>rooms(2).findIndex(r=>inRoom(p,r,1.55)),route=new Set(way.map(room).filter(i=>i>=0)),
 st=decal(2,/plank[xy]/),fake=P(2,/^rd_fakedoor/),real=P(2,/^rd_waterdoor/),c1=clueAt(2,/손전등 불빛/),c3=clueAt(2,/쥐고 있던 붓/);
 ok('늪: 입구에서 출구까지 길이 있고 여러 방을 지난다',way.length>60&&route.size>=10,[way.length,route.size]);
 ok('늪: 닳은 발판이 진짜 길을 끊기지 않고 잇는다(지나는 방의 90% 넘게)',st.length>=10&&[...route].filter(i=>{const r=rooms(2)[i];return st.some(d=>covers(d,{x:r.x+r.w/2,y:r.y+r.h/2},.3));}).length/route.size>.9,st.length);
 ok('늪: 막다른 방에는 발판이 없다',st.length>0&&rooms(2).every((r,i)=>route.has(i)||!st.some(d=>covers(d,{x:r.x+r.w/2,y:r.y+r.h/2}))),rooms(2).map((r,i)=>i).filter(i=>!route.has(i)&&st.some(d=>covers(d,{x:rooms(2)[i].x+3,y:rooms(2)[i].y+3}))));
 ok('늪: 그려 놓은 가짜 문이 다섯 넘게, 모두 진짜 길에서 벗어난 방에 있다',fake.length>=5&&fake.every(p=>!route.has(room(p))&&room(p)>=0),fake.map(p=>[p.x,p.y,room(p)]));
 ok('늪: 가짜 문은 유혹하듯 밝다',fake.length>0&&fake.every(p=>light(2,p,2.6)),fake.filter(p=>!light(2,p,2.6)).map(p=>[p.x,p.y]));
 ok('늪: 진짜 문은 하나, 나가는 방에 있다',real.length===1&&room(real[0])===room(EX),real);
 ok('늪: 첫 단서 앞에 손전등 빛이 있고, 그 앞 방에 가짜 문이 보인다',!!c1&&light(2,c1,2.6)&&P(2,/^rd_torch/).some(p=>far(p,c1)<3)&&fake.some(p=>far(p,c1)<20),c1);
 ok('늪: 닳아 매끄러운 나무 턱이 도겸의 단서 곁에 있다',!!c3&&P(2,/^rd_mooring/).some(p=>far(p,c3)<4));
 ok('늪: 수련 잎과 갈대가 있고 불꽃은 없다',decal(2,/lilypads/).length>=4&&P(2,/^rd_reeds/).length>=6&&!P(2,/torchfire|brazier|candle/).length);}
// ---- RD-3 기우는 집들 --------------------------------------------------------------------------
{const h=P(3,/^rd_house\d/),w=P(3,/^rd_propwall/),lid=P(3,/^rd_lid\d/),hd=P(3,/^rd_hingedoor/),ch=P(3,/^rd_notchchair/),bed=P(3,/^rg_bed_/),c1=clueAt(3,/기울어지는 차가운 벽면/),c2=clueAt(3,/환도를 비틀어/);
 ok('기우는 집들: 버팀목을 댄 기운 집이 일곱 넘게, 세 가지다',h.length>=7&&new Set(h.map(q=>q.k.slice(0,9))).size===3,h.length);
 ok('기우는 집들: 주민들이 어깨로 받친 벽이 그 단서 곁에 있다',!!c1&&w.some(q=>far(q,c1)<4),c1&&w.map(q=>+far(q,c1).toFixed(1)));
 ok('기우는 집들: 바닥에 꽂힌 눈꺼풀 철창이 넷 넘게',lid.length>=4);
 ok('기우는 집들: 경첩을 끊어 열린 방문이 그 단서 곁에 하나',!!c2&&hd.length===1&&far(hd[0],c2)<7,c2&&hd.map(q=>+far(q,c2).toFixed(1)));
 ok('기우는 집들: 열네 홈이 팬 의자가 보건실 침상 바로 옆에 하나 있고 따뜻한 빛이 든다',ch.length===1&&bed.length===1&&far(ch[0],bed[0])<2.9&&light(3,ch[0],2.6,warm),[ch,bed]);
 ok('기우는 집들: 붉은 감시등이 둘 넘게',P(3,/^rd_watch/).length>=2&&P(3,/^rd_watch/).every(q=>light(3,q,2,red)));
 ok('기우는 집들: 빠져나가는 검은 물이 세 곳 넘게',decal(3,/blackwater/).length>=3);
 ok('기우는 집들: 큰길 가운데 5칸 폭은 처음부터 끝까지 비었다',(Z(3).solid||[]).length>=12&&!band(3,3,86,37.4,42.4).length,band(3,3,86,37.4,42.4));}
// ---- RD-4 스토리텔러의 수업 방 -------------------------------------------------------------------
{const[hall,ante]=rooms(4),desk=P(4,/^rd_biodesk/),ch=P(4,/^rd_tallchair/),door=P(4,/^rd_lockdoor/),tb=P(4,/^rg_lowtable/),win=P(4,/^rd_springwin/),c1=clueAt(4,/다리를 더/),c3=clueAt(4,/엄지와 검지/);
 ok('수업 방: 여섯 권의 위인전이 놓인 큰 책상이 하나, 큰 방 안쪽에',desk.length===1&&inRoom(desk[0],hall)&&desk[0].y<hall.y+hall.h*.45);
 ok('수업 방: 발이 닿지 않는 의자 여섯이 책상 양쪽에 나란하고, 도겸의 의자는 앞방 단서 곁에 있다',ch.filter(q=>inRoom(q,hall)).length===6&&!!c1&&ch.filter(q=>inRoom(q,ante)&&far(q,c1)<4).length===1,ch.map(q=>[q.x,q.y]));
 ok('수업 방: 쇠잠금 문이 하나, 문에서 회초리 든 긴 그림자가 의자 쪽으로 뻗는다',door.length===1&&decal(4,/caneshadow/).some(d=>covers(d,door[0],1.6))&&decal(4,/caneshadow/).length===1);
 ok('수업 방: 선생을 만나기 전의 앉은뱅이식탁과 봄 창이 함께 따뜻한 빛 속에 있다',tb.length===1&&win.length===1&&far(tb[0],win[0])<4&&light(4,tb[0],2.2,warm)&&!!c3&&far(tb[0],c3)<4,[tb,win]);
 ok('수업 방: 회초리 걸이와 수만 장의 종이 더미',P(4,/canerack/).length===1&&P(4,/paperstack|bookheap/).length>=4);
 ok('수업 방: 발끝에 걸린 붓 한 자루',P(4,/^rd_brush$/).length===1);
 ok('수업 방: 싸움터 가운데 반지름 5칸에는 막는 물건이 없다',(Z(4).solid||[]).length>=10&&!clear(4,{x:18,y:13.5},5).length,clear(4,{x:18,y:13.5},5));}
// ---- RD-5 문 위에 매달린 것들 --------------------------------------------------------------------
{const[cor,keyr,cls,kit,mon]=rooms(5),mass=P(5,/^rd_hangmass/),door=P(5,/^g_door_school/),sw=P(5,/^rd_swing\d/),c2=clueAt(5,/문손잡이/);
 ok('매달린 것들: 열쇠·식칼·감시등 뭉치는 하나, 교실 문 바로 위에 있다',mass.length===1&&door.some(q=>far(q,mass[0])<1.4),[mass,door]);
 ok('매달린 것들: 그 문은 문손잡이 단서가 있는 방에 있고 붉은 빛이 비친다',mass.length===1&&!!c2&&inRoom(mass[0],cls)&&inRoom(c2,cls)&&light(5,mass[0],2.6,red));
 ok('매달린 것들: 각도를 튼 액자 여섯이 복도에 한 번씩만 걸렸다',sw.length===6&&new Set(sw.map(q=>q.k.slice(0,9))).size===6&&sw.every(q=>q.o.w&&inRoom(q,cor)),sw.map(q=>q.k));
 ok('매달린 것들: 액자 사이로 세계의 이음매가 셋 넘게 벌어졌다',P(5,/^rd_seam/).length>=3&&P(5,/^rd_seam/).every(q=>inRoom(q,cor)));
 ok('매달린 것들: 순찰자의 열쇠방·총주방장의 칼걸이·통제자의 화면이 저마다 다른 방에 있다',P(5,/^rd_keyboard/).some(q=>inRoom(q,keyr))&&P(5,/^rd_cleaver/).some(q=>inRoom(q,kit))&&P(5,/^rd_monitor/).some(q=>inRoom(q,mon))&&!P(5,/^rd_(keyboard|cleaver|monitor)/).some(q=>inRoom(q,cor)));
 ok('매달린 것들: 복도에 다른 시대의 문이 넷 넘게 늘어섰다',new Set(P(5,/^g_door_/).filter(q=>inRoom(q,cor)).map(q=>q.k.replace(/_[nw]$/,''))).size>=4);
 ok('매달린 것들: 복도 가운데 5칸 폭은 비었다',(Z(5).solid||[]).length>=10&&!band(5,3,97,20,25).length,band(5,3,97,20,25));}
// ---- RD-6 결말을 먹는 도시 ----------------------------------------------------------------------
{const[st,al1,y1,al2,y2,al3,y3]=rooms(6),pop=P(6,/^rd_pop\d/),fu=P(6,/^rd_furnace/),flow=decal(6,/blackflow/),room=P(6,/^rd_oldroom/),rb=P(6,/^rd_rollbook/),c1=clueAt(6,/저 소음들/),c2=clueAt(6,/호외/),tu=P(6,/^re_turret/),sv=P(6,/^rg_survivor/);
 ok('결말의 도시: 팝업북에서 일어선 여섯 세계가 큰길에 한 번씩만 있다',pop.length===6&&new Set(pop.map(q=>q.k.slice(0,7))).size===6&&pop.every(q=>inRoom(q,st)),pop.map(q=>q.k));
 ok('결말의 도시: 세계마다 이음매에 작업 지시서 활자가 이어진다(다섯 줄 넘게)',decal(6,/orderseam/).length>=5);
 ok('결말의 도시: 검은 공방의 화로가 하나, 검은 물이 골목을 지나 화로까지 끊기지 않고 흐른다',fu.length===1&&inRoom(fu[0],y2)&&flow.length>=2&&flow.some(d=>covers(d,{x:al2.x+al2.w/2,y:al2.y+al2.h/2}))&&flow.some(d=>covers(d,fu[0],2)),flow);
 ok('결말의 도시: 네 경보가 한 기둥에서 우는 나팔이 그 단서 곁에 하나',!!c1&&P(6,/^rd_alarm/).length===1&&far(P(6,/^rd_alarm/)[0],c1)<5);
 ok('결말의 도시: 가장 오래된 단칸방의 골격이 끝 마당에 하나, 따뜻한 등이 켜져 있다',room.length===1&&inRoom(room[0],y3)&&light(6,room[0],2.6,warm));
 ok('결말의 도시: 호외가 달라붙은 출석부가 그 단서 곁에 하나',!!c2&&rb.length===1&&far(rb[0],c2)<4.5);
 ok('결말의 도시: 포구 둘이 한 생존자의 등을 겨눈다',tu.length===2&&sv.length===1&&(Z(6).line||[]).filter(l=>{const v=l[3],x=v[v.length-2],y=v[v.length-1];return far({x,y},sv[0]||{x:-9,y:-9})<1.5;}).length>=2,[tu,sv]);
 ok('결말의 도시: 큰길 가운데 5칸 폭은 비었다',(Z(6).solid||[]).length>=12&&!band(6,3,86,33,38).length,band(6,3,86,33,38));}
// ---- RD-7 발록 기둥과 성당 제단 ------------------------------------------------------------------
{const[hall,ante]=rooms(7),a0=P(7,/^rd_bal0$/),a1=P(7,/^rd_bal1$/),al=P(7,/^rd_manualtar/),crawl=P(7,/^rd_crawl\d/),hand=P(7,/^rd_inkhand/),gate=P(7,/^rd_idgate/),bal=[...a0,...a1];
 ok('성당: 발록의 불타는 기둥이 일곱이다',bal.length===7&&bal.every(q=>inRoom(q,hall)),bal.length);
 ok('성당: 매달린 명찰을 모두 세면 서른한 개다(다섯짜리 기둥과 넷짜리 기둥)',a0.length*5+a1.length*4===31,[a0.length,a1.length]);
 ok('성당: 기둥마다 불빛이 바닥에 번진다',bal.length===7&&bal.every(q=>light(7,q,1.6,warm)));
 ok('성당: 거대한 빈 원고지가 놓인 제단이 하나, 북쪽 벽 가운데에 밝게',al.length===1&&Math.abs(al[0].x-(hall.x+hall.w/2))<1.5&&al[0].y<hall.y+4&&light(7,al[0],3.2),al);
 ok('성당: 생존자 넷 넘게가 제단 앞에서 기어오른다',crawl.length>=4&&al.length===1&&crawl.every(q=>q.y>al[0].y+.8&&far(q,al[0])<7),crawl.map(q=>[q.x,q.y]));
 ok('성당: 원고지 뒤 그늘에 결말을 고쳐 쓰는 손이 하나(제단보다 뒤쪽)',hand.length===1&&al.length===1&&hand[0].y<al[0].y&&far(hand[0],al[0])<5,hand);
 ok('성당: 식별 번호를 대라는 검문 틀이 두 방 사이에 하나, 곁으로 지나갈 틈이 있다',gate.length===1&&gate[0].x>hall.x+hall.w-1&&gate[0].x<ante.x+2);
 ok('성당: 동료들의 투구가 기둥 사이를 메웠다',P(7,/^rd_helmets/).length>=2&&P(7,/^rd_helmets/).every(q=>bal.some(b=>far(b,q)<5)||inRoom(q,ante)));
 ok('성당: 싸움터 가운데 반지름 5칸에는 막는 물건이 없다',(Z(7).solid||[]).length>=10&&!clear(7,{x:19,y:13.5},4.8).length,clear(7,{x:19,y:13.5},4.8));}

console.log(bad?'R1624 '+bad+'/'+n+' 실패':'R1624 '+n+'/'+n+' 통과');process.exit(bad?1:0);
