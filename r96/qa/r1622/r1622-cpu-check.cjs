// R1622 사몽역행 R-06(선생님의 빈 얼굴·종이 아이들의 통로·그림을 그리지 않을 권리) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1622-rf.js',ID=k=>'sz115-RF-'+k,W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone[ID(k)]||{},
 P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 rooms=k=>W.zones.get(ID(k)).z.rooms,inRoom=(p,r)=>p.x>=r.x-.6&&p.x<=r.x+r.w+.6&&p.y>=r.y-.6&&p.y<=r.y+r.h+.6,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r)),
 clueAt=(k,re)=>{const c=W.zones.get(ID(k)).z.clues.find(c=>re.test(c.label));if(!c)return null;const r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1]};},
 decal=(k,re)=>(Z(k).decal||[]).filter(d=>re.test(d[0])),covers=(d,p)=>p.x>=d[1]&&p.x<=d[3]&&p.y>=d[2]&&p.y<=d[4],litNear=(k,p,d)=>[...(Z(k).glow||[]),...(Z(k).lamp||[])].some(g=>{const q=Array.isArray(g)?{x:g[0],y:g[1]}:{x:g.x,y:g.y};return Number.isFinite(q.x)&&far(q,p)<=d;});

// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<html.indexOf(tag('samong-set-r1620.js')));
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1622/r1622-cpu-check.cjs'));
ok('세 구역이 모두 꾸며졌다',[1,2,3].every(k=>(Z(k).props||[]).length>=12),[1,2,3].map(k=>(Z(k).props||[]).length));
{const all=Object.entries(D.look),mine=[1,2,3].map(k=>D.look[ID(k)]?.file);ok('세 구역의 바닥·벽 그림이 서로도, 다른 구역과도 다르다(같은 맵 되풀이 없음)',mine.every(Boolean)&&mine.every(f=>all.filter(([,l])=>l.file===f).length===1),mine);}
{const t=[1,2,3].map(k=>new Set((Z(k).props||[]).map(p=>p[0].replace(/_[nswec]$/,'')).filter(q=>!/lamp/.test(q)))),w=[];for(const[i,j]of[[0,1],[0,2],[1,2]]){const c=[...t[i]].filter(q=>t[j].has(q));if(!t[i].size||c.length/Math.min(t[i].size,t[j].size)>.35)w.push([i+1,j+1,c]);}ok('구역끼리 같은 물건을 돌려쓰지 않는다(등 빼고 35% 이하)',!w.length,w);}
ok('다른 장의 물건(R-07 rg_)이 섞이지 않았다',[1,2,3].every(k=>(Z(k).props||[]).length&&!P(k,/^rg_/).length));
ok('교실·미술관에는 불꽃 등이 없다(등갓 달린 전등만)',[1,2,3].every(k=>P(k,/lamp/).length>=3&&!P(k,/torch|brazier|candle|fire/).length),[1,2,3].map(k=>P(k,/lamp/).length));

// ---- RF-1 선생님의 빈 얼굴 --------------------------------------------------------------------
{const r=rooms(1)[0],c={x:r.x+r.w/2,y:r.y+r.h/2},ch=P(1,/^rf_trapchair/)[0],desk=P(1,/^rf_sdesk/);
 ok('빈 얼굴: 천장의 설계도가 벽마다 펼쳐진다(셋 이상)',P(1,/^rf_blueprint/).length>=3);
 ok('빈 얼굴: 낚싯바늘이 넷 넘게 드리우고, 하나는 은재의 실내화를, 하나는 지현의 사진을 꿰었다',P(1,/^rf_hang_(hook|twin|shoe|photo)/).length>=6&&P(1,/^rf_hang_shoe/).length===1&&P(1,/^rf_hang_photo/).length===1,P(1,/^rf_hang_/).map(q=>q.k));
 ok('빈 얼굴: 저울은 하나, 방석 깔린 작은 의자도 하나이고 그 앞이 밝다',P(1,/^rf_scale/).length===1&&P(1,/^rf_trapchair/).length===1&&!!ch&&litNear(1,ch,1.6));
 ok('빈 얼굴: 작은 의자는 학생 책상들과 떨어져 혼자 있다(가장 가까운 책상까지 4칸 넘게)',!!ch&&desk.length>=4&&Math.min(...desk.map(q=>far(q,ch)))>4,ch&&desk.map(q=>+far(q,ch).toFixed(1)));
 ok('빈 얼굴: 회초리 걸이는 교실에 하나',P(1,/^rf_canerack/).length===1);
 ok('빈 얼굴: 싸움터 가운데 반지름 4.5칸에는 막는 물건이 없다',(Z(1).solid||[]).length>=6&&(Z(1).solid||[]).every(s=>Math.hypot(Math.max(s[0]-c.x,0,c.x-s[2]),Math.max(s[1]-c.y,0,c.y-s[3]))>4.5));
 const s=P(1,/^rf_shoerack/)[0];ok('앞방: 신발장은 싸움터 앞방(마지막 방)에',!!s&&roomOf(1,s)===3);}
// ---- RF-2 종이 아이들의 통로 -------------------------------------------------------------------
{const kid=P(2,/^rf_paperkid/),c0=clueAt(2,/종이 아이들/),c1=clueAt(2,/바로 그때/),road=rooms(2)[0];
 ok('종이 아이들: 모습이 여섯 가지이고 열여섯 넘게 서 있다',new Set(kid.map(q=>q.k)).size===6&&kid.length>=16,[new Set(kid.map(q=>q.k)).size,kid.length]);
 ok('종이 아이들: 나란히 선 둘은 서로 다른 아이다',kid.length>0&&kid.every(a=>{const b=kid.filter(q=>q!==a).sort((p,q)=>far(a,p)-far(a,q))[0];return far(a,b)>3||a.k!==b.k;}));
 ok('종이 아이들: 단서 방에 아이들이 줄지어 섰다(여섯)',!!c0&&kid.filter(q=>roomOf(2,q)===1).length>=6);
 ok('식탁 그림은 하나뿐이고, 가벽이 통로 쪽에서 그것을 가려 준다',P(2,/^rf_tablepic/).length===1&&!!c1&&P(2,/^rf_partition/).some(w=>{const t=P(2,/^rf_tablepic/)[0];return roomOf(2,t)===2&&far(w,t)<=3.2&&w.y<t.y;})&&litNear(2,P(2,/^rf_tablepic/)[0],1.6));
 ok('회초리 걸이가 있는 방에서만 아이들이 차례를 기다린다',P(2,/^rf_canerack/).length>=1&&P(2,/^rf_canerack/).every(q=>kid.some(p=>roomOf(2,p)===roomOf(2,q))));
 ok('활자 장과 흩어진 활자 바닥',P(2,/^rf_typecase/).length>=2&&decal(2,/types/).length>=2&&decal(2,/strips/).length>=2);
 ok('통로 가운데 줄(너비 3칸)은 처음부터 끝까지 비어 있다',(Z(2).solid||[]).length>=8&&(Z(2).solid||[]).every(s=>s[3]<=road.y+road.h/2-1||s[1]>=road.y+road.h/2+2||s[2]<road.x||s[0]>road.x+road.w));}
// ---- RF-3 그림을 그리지 않을 권리 ---------------------------------------------------------------
{const e=P(3,/^rf_easelcloth/),g=P(3,/^rf_guestchair/)[0],b=P(3,/^rf_bigsheet/)[0],cc=clueAt(3,/손님의 의자/),t=P(3,/^rf_sixtubes/)[0];
 ok('빈 화실: 천을 씌운 이젤은 정확히 여섯이고 천 색이 모두 다르다',e.length===6&&new Set(e.map(q=>q.k)).size===6,e.map(q=>q.k));
 ok('빈 화실: 손님의 의자는 하나이고 큰 도화지 앞에 놓여 밝다',P(3,/^rf_guestchair/).length===1&&!!g&&!!b&&far(g,b)<7&&g.y>b.y&&litNear(3,g,1.4));
 ok('빈 화실: 여섯 이젤은 의자에서 물러서 있다(모두 4.5칸 넘게, 가장 가까운 것과 먼 것의 차이 6칸 이하)',!!g&&e.length===6&&e.every(q=>far(q,g)>4.5)&&Math.max(...e.map(q=>far(q,g)))-Math.min(...e.map(q=>far(q,g)))<=6,g&&e.map(q=>+far(q,g).toFixed(1)));
 ok('빈 화실: 놓아 버린 붓 하나가 도화지 앞 허공에 떠 있다',P(3,/^rf_hang_brush/).length===1&&!!b&&far(P(3,/^rf_hang_brush/)[0],b)<4.5);
 ok('빈 화실: 의자와 붓 밑에 물감막이 천이 깔렸다',!!g&&decal(3,/dropcloth/).some(d=>covers(d,g)));
 ok('빈 화실: 창마다 달빛이 바닥에 떨어진다(북쪽 창)',P(3,/^rf_swindow_n/).length>=2&&decal(3,/winlight/).length>=P(3,/^rf_swindow_n/).length);
 ok('이젤 뒤: 매듭 지은 물감 여섯 통이 그 방에 있고 밝다',!!t&&roomOf(3,t)===1&&litNear(3,t,1.4));
 ok('빈 화실: 회초리도 종이 아이도 들어오지 않았다',(Z(3).props||[]).length>0&&!P(3,/canerack|paperkid|hook|trapchair/).length);
 ok('손님 의자 단서와 도겸 서명 단서가 그 방에 남아 있다',!!cc&&!!clueAt(3,/도겸/));}

console.log(bad?'R1622 '+bad+'/'+n+' 실패':'R1622 '+n+'/'+n+' 통과');process.exit(bad?1:0);
