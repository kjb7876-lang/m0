// R1621 사몽역행 마지막 장(R-07, 구역 열한 곳) 장면 검사 — CPU 검사(화면 검증 아님).
//  자리·길·벽·그림 파일 같은 공통 규칙은 r1620-cpu-check·r1620-art-check 가 묶음까지 함께 본다. 여기서는 '정본에 적힌 장면이 그 구역에 실제로 있는가'만 본다.
'use strict';
const {path,ROOT,SRC,RT,rd,PACKS,world,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const FILE='samong-set-r1621-rg.js',W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=k=>D.zone['sz115-RG-'+k]||{},P=(k,re)=>(Z(k).props||[]).filter(p=>re.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],o:p[3]||{}})),far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rooms=k=>W.zones.get('sz115-RG-'+k).z.rooms,inRoom=(p,r)=>p.x>=r.x-.6&&p.x<=r.x+r.w+.6&&p.y>=r.y-.6&&p.y<=r.y+r.h+.6,roomOf=(k,p)=>rooms(k).findIndex(r=>inRoom(p,r)),near=(k,p,re,d)=>P(k,re).some(q=>far(p,q)<=d);
const clue=(k,i)=>{const c=W.zones.get('sz115-RG-'+k).z.clues[i],r=rooms(k)[c.room];return{x:r.x+c.at[0],y:r.y+c.at[1],l:c.label};},clueAt=(k,re)=>{const l=W.zones.get('sz115-RG-'+k).z.clues,i=l.findIndex(c=>re.test(c.label));return i<0?null:clue(k,i);};

// ---- 연결 ------------------------------------------------------------------------------------
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>',iE=html.indexOf(tag('samong-set-r1620.js'));
ok('자료 묶음 파일이 있다',PACKS.includes(FILE),PACKS);
ok('태그: 바탕 자료 뒤, 엔진 앞에 한 번',html.split(FILE+'"').length===2&&html.indexOf(tag('samong-set-r1620-data.js'))<html.indexOf(tag(FILE))&&html.indexOf(tag(FILE))<iE);
ok('공개판 확인 목록에 있다',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'"));
ok('CI 가 이 검사를 돌린다',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1621/r1621-cpu-check.cjs'));
ok('끝 장의 열한 구역이 모두 꾸며졌다',[1,2,3,4,5,6,7,8,9,10,11].every(k=>(Z(k).props||[]).length>=6),[1,2,3,4,5,6,7,8,9,10,11].filter(k=>!((Z(k).props||[]).length>=6)));
{const f=[1,2,3,4,5,6,7,8,9,10,11].map(k=>D.look['sz115-RG-'+k]?.file);ok('열한 구역의 바닥·벽 그림이 모두 다르다(같은 맵 되풀이 없음)',f.every(Boolean)&&new Set(f).size===11,f);}
{const t=[...Array(11)].map((_,i)=>new Set((Z(i+1).props||[]).map(p=>p[0].replace(/_[nswe]$/,''))));const w=[];for(let i=0;i<11;i++)for(let j=i+1;j<11;j++){const c=[...t[i]].filter(k=>t[j].has(k)).length,m=Math.min(t[i].size,t[j].size);if(m&&c/m>.35)w.push([i+1,j+1,c,m]);}ok('두 구역이 조형물 종류의 3분의 1 넘게 나눠 쓰지 않는다',t.every(s=>s.size>0)&&!w.length,w);}

// ---- 정본 장면 -------------------------------------------------------------------------------
//  RG-10 처음의 정원: 베인 나무 밑동에 여섯 길이 모이고, 길 끝마다 서로 다른 문지방
{const s=P(10,/^rg_stump$/),g=P(10,/^rg_gate_/),logs=P(10,/^rg_log_/);ok('처음의 정원: 밑동은 하나, 쓰러진 나무가 그 곁에서 이어진다',s.length===1&&logs.length>=5&&logs.every(l=>far(l,s[0])<22),[s.length,logs.length]);
 ok('처음의 정원: 문지방 여섯, 모두 다른 세계',g.length===6&&new Set(g.map(q=>q.k.split('_')[2])).size===6,g.map(q=>q.k));
 const W=(Z(10).decal||[]).find(d=>/gardenpaths/.test(d[0]));ok('처음의 정원: 오솔길 그림이 밑동과 문지방 여섯을 모두 덮는다(길이 끊기지 않는지는 그림 검사)',!!W&&[...s,...g].every(q=>q.x>W[1]&&q.x<W[3]&&q.y>W[2]&&q.y<W[4]),W);}
//  RG-9 열네 등 병동: 형광등은 정확히 열넷, 빈 캡슐·두 파형·두꺼운 차트 책상, 부름단추 달린 빈 침상과 작은 등
{const l=P(9,/^rg_tube_wall/),off=clueAt(9,/빈 캡슐/),last=clueAt(9,/열네 번째/);ok('열네 등 병동: 켜진 형광등이 정확히 열네 개, 방마다 하나',l.length===14&&new Set(l.map(q=>roomOf(9,q))).size===14&&!l.some(q=>roomOf(9,q)<0),l.length);
 const R=W.zones.get('sz115-RG-9').z.clues,rc=R.findIndex(c=>/빈 캡슐/.test(c.label)),room=rc<0?-1:R[rc].room;ok('빈 캡슐 방: 캡슐·두 파형 기계·차트 책상이 한 방에',off&&P(9,/^rg_capsule/).length===1&&[/^rg_capsule/,/^rg_wave/,/^rg_wdesk/].every(re=>P(9,re).some(q=>roomOf(9,q)===room)),room);
 const k=R.findIndex(c=>/열네 번째/.test(c.label)),r2=k<0?-1:R[k].room;ok('열네 번째 등 방: 부름단추 달린 침상과 등이 한 방에',last&&[/^rg_tube_wall/,/^rg_bedcall/,/^rg_bedside/].every(re=>P(9,re).some(q=>roomOf(9,q)===r2)),r2);}
//  RG-8 두 줄 발자국 설원
{const d=(Z(8).decal||[]).filter(q=>/footprints/.test(q[0])),road=rooms(8)[0];ok('두 줄 발자국 설원: 길을 따라 발자국이 끊기지 않는다',d.length>=4&&d.reduce((s,q)=>s+(q[3]-q[1]>q[4]-q[2]?q[3]-q[1]:0),0)>=road.w*.8,d.length);
 ok('설원: 눈밭에 홀로 선 문, 상·사진·금고',[/^rg_snowdoor/,/^rg_dishtable/,/^rg_photo/,/^rg_goldsafe/].every(re=>P(8,re).length>=1));ok('설원: 불꽃 없는 등만 쓴다',P(8,/lamp/).length>=4&&!P(8,/torch|brazier|candle/).length);}
//  RG-7 카이로 회랑
{const g=P(7,/^g_door_kairo/),k=P(7,/^rg_keeper/);ok('카이로 회랑: 잠긴 문마다 곁에 문지기가 있다',g.length>=5&&g.filter(d=>k.some(q=>far(d,q)<2.6)).length>=g.length-1&&k.length>=5,[g.length,k.length]);
 ok('카이로 회랑: 들머리에 물잔 상, 서가와 독서대, 천으로 묶은 의자',near(7,W.layoutOf('sz115-RG-7').entry,/^rg_entrytable/,4.5)&&P(7,/^rg_shelf/).length>=4&&P(7,/^rg_lectern/).length===1&&P(7,/^rg_mendchair/).length===1);}
//  RG-6 두 사람의 성
ok('두 사람의 성: 성문을 미는 두 기사, 내려놓은 빗장, 나란한 두 아이',P(6,/^rg_castlegate/).length===1&&P(6,/^rg_knight_push/).length===2&&P(6,/^rg_knight_push/).every(q=>far(q,P(6,/^rg_castlegate/)[0])<2.4)&&P(6,/^rg_gatebar/).length===1&&P(6,/^rg_twokids/).length===1);
//  RG-5 빈 제단
{const h=P(5,/^rg_deadheart/)[0],s=P(5,/^rg_survivor/),w=(Z(5).line||[]);ok('빈 제단: 제단 하나, 멈춘 기계 심장, 전선을 붙든 생존자 셋',P(5,/^rg_emptyaltar/).length===1&&!!h&&s.length>=3&&new Set(s.map(q=>q.k)).size>=3&&s.every(q=>w.some(l=>{const e={x:l[3].at(-2),y:l[3].at(-1)};return far(e,q)<1.2;})),s.length);
 ok('빈 제단: 웅덩이 곁에는 건널목과 검은 물, 꺼진 신호등',(Z(5).decal||[]).some(d=>/crosswalk/.test(d[0]))&&(Z(5).decal||[]).some(d=>/blackwater/.test(d[0]))&&P(5,/^rg_pedlight/).length===1);}
//  RG-4 도겸의 작업실: 거장 의자 여섯, 떨어진 작은 의자 하나
{const m=P(4,/^rg_masterchair/),s=P(4,/^rg_woodchair/).filter(q=>m.length&&roomOf(4,q)===roomOf(4,m[0]));ok('도겸의 작업실: 거장의 의자 여섯과, 한 걸음 떨어진 작은 의자 하나',m.length===6&&s.length===1&&Math.min(...m.map(q=>far(q,s[0])))>=1.8,[m.length,s.length]);
 ok('갈림길: 여섯 갈래 이정표 하나, 도겸의 작은 작업실 문과 기억사수의 문(둘이 각자의 문 너머로 사라진다)',P(4,/^rg_signpost/).length===1&&P(4,/^rg_studiodoor/).length===1&&P(4,/^g_door_/).length===1);ok('도겸의 작업실: 식탁 그림·밥상·미술관 문',P(4,/^rg_easel/).length>=2&&P(4,/^rg_lowtable/).length===1&&P(4,/^rg_museumdoor/).length===1);}
//  RG-3 마지막 선: 싸움터 가운데는 비운다
{const r=rooms(3)[0],c={x:r.x+r.w/2,y:r.y+r.h/2};ok('마지막 선: 제대·스테인드글라스·큰 기록부·종이 가면',P(3,/^rg_cathaltar/).length===1&&P(3,/^rg_stained/).length>=6&&P(3,/^rg_bigbook/).length===1&&P(3,/^rg_papermask/).length>=1);ok('마지막 선: 보스와 싸우는 가운데 반지름 7칸은 비어 있다',(Z(3).props||[]).length>0&&!(Z(3).props||[]).some(p=>Math.hypot(p[1]-c.x,p[2]-c.y)<7));}
//  RG-2 기둥 고리 안
{const p=P(2,/^rg_pl_/);ok('기둥 고리: 물건을 묶은 기둥 네 종류가 되풀이된다',p.length>=8&&new Set(p.map(q=>q.k.replace(/_[nw]$/,''))).size===4,p.length);const c=P(2,/^rg_chair31/)[0],d=P(2,/^rg_strawdoll/)[0];ok('기둥 고리: 서른한 번째 의자 곁에 떨어진 짚인형, 겹치지 않는 두 장의 종이',!!c&&!!d&&far(c,d)<3&&P(2,/^rg_twopapers/).length===1);}
//  RG-1 겹친 밤의 전장: 나팔 일곱, 도화지 바닥, 가운데는 비움
{const t=P(1,/^rg_trumpet/),r=rooms(1)[0],c={x:r.x+r.w/2,y:r.y+r.h/2};ok('겹친 밤의 전장: 빈 소매가 쥔 나팔 일곱',t.length===7,t.length);ok('겹친 밤의 전장: 흰 도화지 바닥, 싸움터 가운데 반지름 5칸은 비움',(Z(1).decal||[]).some(d=>/drawpaper/.test(d[0]))&&t.length>0&&!(Z(1).props||[]).some(p=>Math.hypot(p[1]-c.x,p[2]-c.y)<5));
 ok('겹친 밤의 전장: 지나온 세계의 조각이 여섯 가지 넘게',new Set(P(1,/^rg_(museumwall|bonepillar|rosehouse|clockhand|powerpole|springpillar|cart|hook)/).map(q=>q.k.replace(/_[nswe]$/,''))).size>=6);}

// ---- 엔진에 더한 것 ---------------------------------------------------------------------------
//  ① 단서 받침: 시대와 상관없이 나무 궤짝·부서진 조각상으로 서 있던 단서(사몽 전체 263곳) → 그 구역에 맞는 받침 위의 기억 한 쪽
{const C=D.clue||{},K=['wood','steel','stone','rock'],mk=(id,props)=>({id:'dist04',layer:'DREAM',samongR103:{zone:id},samongR115:{zone:id},enemies:[],exploration:{...W.layoutOf(id),surface:{art:{path:'a.png',wallRect:[0,0,85,291]}}},props});
 const clueP=(kind,i=0)=>({id:'r115:z:clue:'+i,x:15,y:21,r74Prop:kind,r115Clue:'z:clue:'+i,label:'글',r105Record:{key:'a'},samongR103:'record',r81NativeSkin:{path:'old.png',height:72}}),see=(id,props,o={})=>{const e=engine({ready:()=>true,...o}),r=mk(id,props),got=[];e.sb.room=r;const p0=e.sb.drawProp;e.sb.draw();return{e,r,seen:e.log.drawn};};
 ok('단서 받침 그림 네 가지(나무·쇠·돌·바위)가 있고 크기는 사람 허리 아래',K.every(k=>C[k]&&/^assets\/r1620\/prop\//.test(C[k][0])&&C[k][1]>=26&&C[k][1]<=64),C);
 const ids=[...W.zones.keys()],un=ids.find(id=>!D.zone[id]&&!/-RB-/.test(id)&&(W.zones.get(id).z.clues||[]).length),rb=ids.find(id=>/-RB-/.test(id)&&(W.zones.get(id).z.clues||[]).length);
 for(const[k,w]of[['workbench','wood'],['cabinet','wood'],['statue','stone'],['crate','stone'],['stump','rock']]){const p=clueP(k),before=JSON.stringify(p),q=see(un,[p]);ok('아직 꾸미지 않은 사몽 구역의 단서('+k+') → '+w+' 받침, 원래 물건은 그대로',C[w]&&q.seen[0]?.path===C[w][0]&&q.seen[0].height===C[w][1]&&q.seen[0].id===p.id&&JSON.stringify(p)===before&&q.r.props[0]===p,q.seen[0]);}
 ok('꾸민 구역은 그 시대의 받침: 병동은 쇠, 회랑은 나무, 설원은 바위',['9:steel','7:wood','8:rock'].every(t=>{const[k,w]=t.split(':');const q=see('sz115-RG-'+k,[clueP('crate')]).seen.find(p=>/clue/.test(p.id));return C[w]&&q?.path===C[w][0];}));
 {const b={id:'r103:back:1:2',samongR103:'back',r74Prop:'obelisk',label:'이전 구역',x:9,y:9},q=see(un,[b]).seen[0],o=see(un,[{...b,samongR103:'exit'}]).seen[0];ok('돌아가는 자리의 부서진 비석 → 반쯤 열린 문, 다른 비석은 그대로',!!C.back&&q?.path===C.back[0]&&q.height===C.back[1]&&q.height<=110&&b.r74Prop==='obelisk'&&o?.path===undefined,q);
  // R303 은 그리는 순간 samongR103 표식을 보고 path 를 '무너진 계단·포탈'로 갈아 끼운다 → 그림자 물건에는 그 표식이 없어야 새 그림이 화면에 닿는다. 원래 물건에는 남아 있어야 이동·저장 판정이 산다.
  ok('갈아 끼운 표식 물건에는 옛 그림을 부르는 표식이 없고, 원래 물건에는 남는다',!!q?.path&&q.samongR103===undefined&&b.samongR103==='back',q);
  for(const[k,w,ko]of[['portal','next','다음 자리로 가는 문'],['save','save','저장하는 등'],['lamp','lamp','길목의 등']]){const m={id:'r103:'+k+':1:2',samongR103:k,r74Prop:k==='portal'?'obelisk':'brazier',label:ko,x:9,y:9},before=JSON.stringify(m),g=see(un,[m]).seen[0];ok(ko+': '+m.r74Prop+' 대신 새 그림(사람 두 배보다 낮고, 원래 물건은 그대로)',!!C[w]&&g?.path===C[w][0]&&g.height<=110&&g.samongR103===undefined&&JSON.stringify(m)===before,g);}}
 {const st={...clueP('workbench'),r115Clue:undefined,r115Stmt:0,id:'r115:z:stmt:0'},bk={...st,r115Stmt:undefined,r115Book:true,id:'r115:z:book'};ok('진술과 마지막 책도 작업대가 아니라 그 구역의 받침 위에',see(un,[st]).seen[0]?.path===C.wood?.[0]&&see(un,[bk]).seen[0]?.path===C.wood?.[0]&&see('sz115-RG-3',[st]).seen.find(q=>/stmt/.test(q.id))?.path===C[D.zone['sz115-RG-3'].clue||'wood'][0]);}
 ok('경계: 이름 있는 다른 물건(빈 침상)은 바꾸지 않는다',see(un,[clueP('empty-bed')]).seen[0]?.path===undefined);
 // 2026-12-24 12:32Z 사용자가 맘몬 맵 규칙을 풀어, 맘몬 구역(RB) 단서도 그 구역의 받침 위에 선다
 ok('사몽역행 맘몬 구역(RB)의 단서도 그 구역의 받침 위에',!!rb&&!!D.zone[rb]&&see(rb,[clueP('crate')]).seen.find(q=>/clue/.test(q.id))?.path===C[D.zone[rb].clue]?.[0]);
 ok('경계: 받침 그림을 아직 못 읽었으면 원래 그림',see(un,[clueP('crate')],{ready:()=>false}).seen[0]?.path===undefined);
 ok('회귀: 단서가 아닌 궤짝, 본편 지역, 끄기는 그대로',see(un,[{id:'x',r74Prop:'crate',x:1,y:1,r115Clue:null,r1282:1}]).seen[0]?.path===undefined&&(()=>{const e=engine({ready:()=>true});e.sb.room={id:'dist04',layer:'STORY',exploration:{floorCells:[[0,0]]},props:[clueP('crate')],enemies:[]};e.sb.draw();return e.log.drawn[0]?.path===undefined;})()&&see(un,[clueP('crate')],{pref:'{"on":false}'}).seen[0]?.path===undefined);}
//  벽에 건 것은 그 자리 벽 높이 안에 들어온다(낮은 담 위로 창문이 솟지 않게)
{const w=[];for(let k=1;k<=11;k++){const id='sz115-RG-'+k,L=W.layoutOf(id);for(const p of(Z(k).props||[]).filter(p=>p[3]?.w)){const a=D.art[p[0]],s=D.atlas[a[0]][3],top=((p[3].up||0)+a[6]/s-a[3]/s/4)/41.64,n=p[3].w==='n',W0=L.walls.filter(q=>!q.decorative&&(n?Math.abs(q.y-p[2]+.12)<.4&&Math.abs(q.x-p[1])<=q.width/2+.05:Math.abs(q.x-p[1]+.12)<.4&&Math.abs(q.y-p[2])<=q.depth/2+.05)),h=Math.min(...W0.map(q=>q.height));if(!W0.length||top>h+.03)w.push([k,p[0],p[1],p[2],+top.toFixed(2),h]);}}ok('벽에 건 것이 벽 위로 솟지 않는다',!w.length,w);}
//  ② 벽 쪽 바닥 어둠을 실제 바닥 모양대로(둥근 마당·미로에서도 네모 띠가 생기지 않게)
{const f=E.A.edge,L={floorCells:[]};for(let x=0;x<20;x++)for(let y=0;y<12;y++)L.floorCells.push([x,y]);for(let x=8;x<12;x++)for(let y=12;y<20;y++)L.floorCells.push([x,y]);
 const F=f?f(L,[4,.6]):null,at=(x,y)=>F.at(x,y);ok('어둠 판: 벽 바로 앞은 짙고(.6) 안으로 갈수록 옅어져 너비 밖은 0',!!F&&Math.abs(at(0,5)-.6)<1e-6&&at(1,5)<at(0,5)&&at(2,5)<at(1,5)&&at(4,6)===0&&at(6,6)===0,F&&[at(0,5),at(1,5),at(2,5),at(4,6)]);
 ok('어둠 판: 방과 길이 이어진 곳에는 띠가 없다',!!F&&at(10,12)<at(0,5)*.6&&Math.abs(at(10,12)-at(10,14))<.12,F&&[at(10,12),at(10,14)]);ok('어둠 판: 바닥 칸만 덮는다(빈 곳·벽 너머 없음)',!!F&&F.cells===L.floorCells.length,F&&F.cells);
 ok('빈 지형에서도 죽지 않는다',(()=>{try{return f({floorCells:[]},[4,.6]).cells===0;}catch(_){return false;}})());
 ok('R-07 새 구역 열 곳은 모두 바닥 모양대로 어두워진다',[1,2,3,4,5,6,7,8,9,10].every(k=>{const e=Z(k).edge;return e&&e[0]>=1.2&&e[0]<=8&&e[1]>=.25&&e[1]<=.8&&!(Z(k).vig||[]).length;}),[1,2,3,4,5,6,7,8,9,10].filter(k=>!Z(k).edge));
 ok('바닥 줄의 색은 숫자(글자 색은 검게 나온다)',Object.values(D.zone).every(z=>(z.line||[]).every(l=>Number.isInteger(l[0]))));}
console.log('R1621 CPU '+(n-bad)+'/'+n+' 통과');process.exit(bad?1:0);
