// R1623 사몽역행 R-05(객차가 지나는 플랫폼·무너진 계단의 생존자·승전식·마지막 객차) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1623-re.js',ID=k=>'sz115-RE-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 rooms=k=>W.zones.get(ID(k)).z.rooms,inRoom=(p,r)=>p.x>=r.x-.6&&p.x<=r.x+r.w+.6&&p.y>=r.y-.6&&p.y<=r.y+r.h+.6,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r)),
 clueAt=(k,re)=>{const c=W.zones.get(ID(k)).z.clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),covers=(d,p)=>p.x>=d[1]&&p.x<=d[3]&&p.y>=d[2]&&p.y<=d[4],litNear=(k,p,d)=>[...(Z(k).glow||[]),...(Z(k).lamp||[])].some(g=>{const q=Array.isArray(g)?{x:g[0],y:g[1]}:{x:g.x,y:g.y};return Number.isFinite(q.x)&&far(q,p)<=d;});

// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1623/r1623-cpu-check.cjs'));
ok('네 구역이 모두 꾸며졌다',[1,2,3,4].every(k=>(Z(k).props||[]).length>=12),[1,2,3,4].map(k=>(Z(k).props||[]).length));
{const all=Object.entries(D.look),mine=[1,2,3,4].map(k=>D.look[ID(k)]?.file);ok('네 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const t=[1,2,3,4].map(k=>new Set((Z(k).props||[]).map(p=>p[0].replace(/_[nswec]$|_\d$/,'')).filter(q=>!/lamp/.test(q)))),w=[];for(const[i,j]of[[0,1],[0,2],[1,2],[0,3],[1,3],[2,3]]){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.35)w.push([i+1,j+1,c]);}ok('구역끼리 같은 물건을 돌려쓰지 않는다(등 빼고 35% 이하)',!w.length,w);}
ok('다른 장의 물건(R-06 rf_·R-07 rg_)이 섞이지 않았다',[1,2,3,4].every(k=>(Z(k).props||[]).length&&!P(k,/^(rg_|rf_(?!hang_lamp))/).length));
ok('승강장·객차에는 불꽃 등이 없다(전등만)',[1,2,3,4].every(k=>P(k,/lamp|spot/).length>=3&&!P(k,/torch|brazier|candle|fire/).length),[1,2,3,4].map(k=>P(k,/lamp|spot/).length));

// ---- RE-1 객차가 지나는 플랫폼 -------------------------------------------------------------------
{const cars=k=>{const m={};for(const q of P(k,/^re_car\d_\d$/)){const c=q.k.slice(0,7);(m[c]=m[c]||[]).push(q);}return m;},c=cars(1),track=rooms(1)[2],hall=rooms(1)[1],mid=o=>o.reduce((a,q)=>a+q.x,0)/o.length;
 ok('승강장: 찌그러진 객차 네 칸이 저마다 다른 시대를 싣고 한 번씩만 있다',Object.keys(c).sort().join()==='re_car0,re_car1,re_car2,re_car3'&&Object.values(c).every(o=>o.length===6),Object.fromEntries(Object.entries(c).map(([k,o])=>[k,o.length])));
 ok('승강장: 객차는 모두 선로 쪽 방에 있고 이야기 순서(호텔·고가도로·벙커·경성)로 늘어섰다',Object.values(c).length===4&&Object.values(c).flat().every(q=>inRoom(q,track))&&[0,1,2].every(i=>mid(c['re_car'+i])<mid(c['re_car'+(i+1)])));
 ok('승강장: 객차끼리 2칸 넘게 떨어져 겹치지 않는다',Object.values(c).length===4&&[0,1,2].every(i=>mid(c['re_car'+(i+1)])-mid(c['re_car'+i])>9.2),Object.values(c).map(o=>+mid(o).toFixed(1)));
 ok('승강장: 객차마다 막는 자리가 있다',Object.values(c).length===4&&Object.values(c).every(o=>(Z(1).solid||[]).some(s=>s[0]<mid(o)-2.5&&s[2]>mid(o)+2.5)));
 const R=decal(1,/rails/);ok('승강장: 객차 밑으로 선로가 끊기지 않고 이어진다',R.length>=6&&(()=>{const b=R.map(d=>[d[1],d[3]]).sort((a,b)=>a[0]-b[0]);let e=b[0][1];for(const q of b.slice(1)){if(q[0]>e+.02)return false;e=Math.max(e,q[1]);}return b[0][0]<=track.x+2&&e>=track.x+track.w-2;})(),R.length);
 ok('승강장: 노란 안내줄이 선로와 나란하다',decal(1,/tactile/).length>=6&&R.length>0&&decal(1,/tactile/).every(d=>d[2]>=Math.max(...R.map(r=>r[4]))-.8));
 ok('승강장: 역명판·안내판·시계·매표소·개찰구가 있다',P(1,/^re_sign/).length>=1&&P(1,/^re_timetable/).length>=1&&P(1,/^re_clock/).length>=1&&P(1,/^re_booth/).length===1&&P(1,/^re_gate/).length===1);
 const g=P(1,/^re_gate/)[0],b=P(1,/^re_booth/)[0];ok('승강장: 매표소와 개찰구는 대합실에 있다',!!g&&!!b&&inRoom(g,hall)&&inRoom(b,hall));
 ok('승강장: 두고 간 짐이 두 곳 넘게',P(1,/^re_bags/).length>=2);}
// ---- RE-2 무너진 계단의 생존자 -----------------------------------------------------------------
{const st=P(2,/^re_stairrub/),rl=P(2,/^re_railing/),ct=P(2,/^re_cart/),gun=P(2,/^re_guncar_\d$/),ab=decal(2,/abyss/),c1=clueAt(2,/그 충격으로/),car=P(2,/^re_car1_\d$/);
 ok('무너진 계단: 끊긴 층계가 있고 외투가 걸린 난간은 하나',st.length>=1&&rl.length===1,[st.length,rl.length]);
 ok('무너진 계단: 난간은 선로 아래 시꺼먼 구멍 가장자리에 있다',rl.length===1&&ab.length>=1&&ab.some(d=>rl[0].x>=d[1]-1&&rl[0].x<=d[3]+1&&rl[0].y>=d[2]&&rl[0].y<=d[4]+1.6));
 ok('무너진 계단: 구멍은 걸어 들어갈 수 없게 막혔다',ab.length>=1&&ab.every(d=>{const m={x:(d[1]+d[3])/2,y:(d[2]+d[4])/2};return(Z(2).solid||[]).some(s=>s[0]<m.x-1&&s[2]>m.x+1&&s[1]<m.y&&s[3]>m.y);}));
 ok('무너진 계단: 포탑 달린 객차가 탈선해 있고 떨어진 포탑도 있다',gun.length===6&&P(2,/^re_turret/).length>=1,gun.length);
 ok('무너진 계단: 푸른 등의 운반 대차가 둘째 객차 앞을 받쳤다',car.length===6&&ct.some(q=>car.some(k=>far(k,q)<4.2)),ct.map(q=>[q.x,q.y]));
 ok('무너진 계단: 둘째 객차 단서가 그 객차 옆에 있다',!!c1&&car.length===6&&car.some(q=>far(q,c1)<8.5),c1&&car.map(q=>+far(q,c1).toFixed(1)));
 ok('무너진 계단: 숨을 기둥마다 붉은 조준선이 먼저 닿아 있다',P(2,/^re_cpillar/).length>=4&&P(2,/^re_cpillar/).filter(q=>(Z(2).line||[]).some(l=>{const v=l[3],x=v[v.length-2],y=v[v.length-1];return far({x,y},q)<1.3;})).length>=3);
 ok('무너진 계단: 철갑탄에 부서진 기둥이 하나',P(2,/^re_cpillarb/).length===1);
 ok('무너진 계단: 금 간 바닥과 그을음',decal(2,/cracks/).length>=2&&decal(2,/scorch/).length>=2);}
// ---- RE-3 승전식 -------------------------------------------------------------------------------
{const r=rooms(3)[0],c={x:17.25,y:17.25},band=P(3,/^re_band/).filter(q=>inRoom(q,r)),desk=P(3,/^re_onedesk/)[0],cab=P(3,/^re_cables/)[0];
 ok('승전식: 마네킹 군악대가 열둘 넘게 줄지어 섰고 네 가지 차림이다',band.length>=12&&new Set(band.map(q=>q.k.slice(0,8))).size===4,[band.length,new Set(band.map(q=>q.k.slice(0,8))).size]);
 ok('승전식: 악대는 무대 가운데를 바라보며 벽을 등진다(북쪽 줄은 _a, 서쪽 줄은 _b)',band.length>0&&band.every(q=>q.k.endsWith(q.y<q.x?'_a':'_b')),band.filter(q=>!q.k.endsWith(q.y<q.x?'_a':'_b')));
 ok('승전식: 훈장을 든 이가 둘 넘게 있다',P(3,/^re_band2/).length>=2);
 ok('승전식: 금실 깃발이 벽마다 걸렸다',P(3,/^re_banner_n/).length>=3&&P(3,/^re_banner_w/).length>=3);
 ok('승전식: 기운 조명 틀이 하나, 바닥 조명이 넷 넘게',P(3,/^re_rig/).length===1&&P(3,/^re_spot/).length>=4);
 ok('승전식: 원룸 책상은 하나이고 밝다',P(3,/^re_onedesk/).length===1&&!!desk&&litNear(3,desk,2.2));
 ok('승전식: 바닥에서 뜯겨 나온 명령선 다발이 하나, 그 밑에 금 간 타일',!!cab&&P(3,/^re_cables/).length===1&&decal(3,/cracks/).some(d=>covers(d,cab)));
 ok('승전식: 가운데로 흰 융단이 놓였다',decal(3,/runner/).length>=1);
 ok('승전식: 싸움터 가운데 반지름 5칸에는 막는 물건이 없다',(Z(3).solid||[]).length>=10&&(Z(3).solid||[]).every(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))>5));}
// ---- RE-4 마지막 객차 --------------------------------------------------------------------------
{const kit=P(4,/^re_kitbench/),sm=P(4,/^re_smudge/),hu=P(4,/^re_huddled/),seat=P(4,/^re_seat/),kc=clueAt(4,/열린 마지막 객차/),ec=clueAt(4,/비어 있는 의자/),aisle=rooms(4)[0];
 ok('마지막 객차: 점검 키트가 놓인 벤치는 하나이고 그 단서 옆에 있다',kit.length===1&&!!kc&&far(kit[0],kc)<4.6&&litNear(4,kit[0],1.8),kit[0]&&kc&&far(kit[0],kc));
 ok('마지막 객차: 살색 얼룩이 빈자리 위에 하나 떠 있다',sm.length===1&&!!ec&&far(sm[0],ec)<4.8&&P(4,/^re_(seat|kitbench|pbench)/).some(q=>far(q,sm[0])<1.2),sm[0]&&ec&&far(sm[0],ec));
 ok('마지막 객차: 웅크린 생존자는 한 사람, 자리 옆에',hu.length===1&&seat.some(q=>far(q,hu[0])<2.6));
 ok('마지막 객차: 마주 보는 자리가 줄지어 있다(여덟 넘게)',seat.filter(q=>inRoom(q,aisle)).length>=8);
 ok('마지막 객차: 붉은 손잡이가 달린 끝문이 있다',P(4,/^re_leverdoor/).length>=1);
 ok('마지막 객차: 창이 여섯 넘고 손잡이 줄이 통로 위에 드리웠다',P(4,/^re_trainwin/).length>=6&&P(4,/^re_strap/).length>=3);
 ok('마지막 객차: 가운데 통로(너비 2칸)는 처음부터 끝까지 비었다',(Z(4).solid||[]).length>=8&&(Z(4).solid||[]).every(s=>s[3]<=aisle.y+3.1||s[1]>=aisle.y+5.1||s[2]<aisle.x||s[0]>aisle.x+aisle.w||s[1]>aisle.y+aisle.h||s[3]<aisle.y),(Z(4).solid||[]).filter(s=>s[3]>aisle.y+3.1&&s[1]<aisle.y+5.1&&s[3]>aisle.y&&s[1]<aisle.y+aisle.h));}

console.log(bad?'R1623 '+bad+'/'+n+' 실패':'R1623 '+n+'/'+n+' 통과');process.exit(bad?1:0);
