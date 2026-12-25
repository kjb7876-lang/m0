// R1787 계산 검사: 조종 영웅이 페르소나일 때 3D 로 바꿀 '2D 몸'은 R1113 이 바꿔 끼운 그림(r1113)이다. 더 큰 보호막 돔을 몸으로 고르지 않는다.
//  렌더러를 감싸는 차례가 켤 때마다 달라(R409 테두리·R1113 몸 바꾸기가 저마다 시간을 재며 감쌈) 테두리가 나중이면 몸·돔의 경로가 'r409:outline:…:hero:lauren' 으로 덮인다.
//  그러면 R1302 가 이름으로 못 찾아 '테두리 친 것 중 가장 큰 그림'을 골랐고, 돔(4969)이 몸(3855)보다 커서 2D 몸이 3D 위에 남고 3D 는 돔의 투명도(.26)를 따라갔다.
//  hwando-3d-r1302.js 는 해시로 잠긴 파일(R1310 검사)이라 그대로 두고, 그 바로 앞에서 거르는 hero-fx-3d-r1336.js 를 고친다. 여기서는 진짜 두 파일을 이어 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),SRC=C('hwando-3d-r1302.js'),FX=C('hero-fx-3d-r1336.js');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const a=SRC.indexOf('const commandArea='),b=SRC.indexOf('let caught=null',a);
// 진짜 R1336(장면 감싸기까지) → 진짜 R1302 고르기. 감싸기는 시간으로 도니 setInterval 을 모아 손으로 부른다.
function world(hero,{fxOn=true,player=null}={}){
 const sb={HERO:hero,URL,WeakSet,Set,Math,Number,String,Array,Object,JSON,RegExp,Infinity,decodeURIComponent,document:{baseURI:'https://x.test/m0/'},performance:{now:()=>1000},localStorage:{getItem:()=>fxOn?null:'off',setItem(){}},setInterval(){}};
 if(player)sb.player=player;sb.window=sb;vm.createContext(sb);vm.runInContext(SRC.slice(a,b)+';this.pick=heroCommands;this.nested=nestedCommands;this.area=commandArea;',sb);
 const scene={render(cmds){sb.bodies=[...sb.pick(cmds,sb.hint)];sb.after=cmds.filter(c=>!sb.bodies.includes(c));}};scene.render.__r1304=true;
 sb.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};sb.__STORYWORLD_HWANDO3D_R1302__={on:()=>true,inspect:()=>({ready:true,hero})};
 vm.runInContext(FX,sb);
 sb.run=(list,hint)=>{sb.hint=hint;const L=[...list];scene.render(L);const B=sb.bodies,main=B.length?B.reduce((x,c)=>sb.area(c)>sb.area(x)?c:x):null;
  return {main:main&&main.tag,alpha:main&&(main.style?.globalAlpha??1),gone:list.filter(c=>!sb.after.includes(c)).map(c=>c.tag).sort().join(),left:sb.after.map(c=>c.tag).sort().join()};};
 return sb;}
const cmd=(tag,w,h,o={},own={})=>({tag,kind:'image',mutable:false,points:[[0,0],[w,0],[w,h],[0,h]],style:{globalAlpha:1},...o,owner:{kind:'hero',id:'hero:2',x:5,y:5,...own}});
const out=(tag,w,h,o,own)=>cmd(tag,w,h,{sourcePath:'r409:outline:hero:9:0,0,192,256:11:hero:lauren',r409Outlined:'hero',...o},own);
// 헤드리스에서 적은 실제 이름(테두리가 나중 / 먼저)
const lastBody=(o={},own)=>out('몸',50,77,{r1113:true,...o},own),lastDome=(o={},own)=>out('돔',71,70,{r1113tint:true,sourcePath:'r409:outline:hero:8:160,160,160,160:8:hero:lauren',style:{globalAlpha:.26},...o},own);
const firstBody=()=>out('몸',50,77,{r1113:true,sourcePath:'r1113:assets/r1113d/persona-idle-side.png:2'}),firstDome=()=>out('돔',71,70,{r1113tint:true,sourcePath:'r1140:eonju:3:m0/assets/r1027/barrier.webp:160,160,160,160:8:hero',style:{globalAlpha:.26}});
const HINT={x:5,y:5,id:'hero:2'},P=()=>world('persona');
for(const [nm,B,D] of [['테두리가 나중인 판',lastBody,lastDome],['회귀: 테두리가 먼저인 판',firstBody,firstDome]])for(const [w,rev,hint] of [['돔이 앞',0,null],['몸이 앞',1,null],['자리를 아는 때',0,HINT]]){
 const L=[D(),B()];if(rev)L.reverse();const r=P().run(L,hint);
 ok(`정상: ${nm}, ${w} — 3D 자리·투명도는 몸에서 얻고, 몸과 돔이 함께 빠진다`,r.main==='몸'&&r.alpha===1&&r.left==='',r);}
{const r=P().run([lastBody()]);ok('정상: 보호막이 없을 때도 몸 하나를 뺀다',r.main==='몸'&&r.left==='',r);}
{const r=P().run([lastDome({points:[[0,0],[30,0],[30,30],[0,30]]}),lastBody()]);ok('경계: 돔이 몸보다 작아도 3D 앞에 남지 않는다',r.main==='몸'&&r.left==='',r);}
{const r=P().run([lastBody({style:{globalAlpha:0}}),out('몸 새 칸',44,70,{r1113:true,sourcePath:'r409:outline:hero:11:0,0,192,256:11:hero:lauren'})]);
 ok('경계: 동작이 바뀌며 두 칸이 겹쳐도 둘 다 빠지고, 3D 는 흐려지지 않는다',r.left===''&&r.alpha===1,r);}
{const r=P().run([out('배치 영웅 몸',90,120,{sourcePath:'r409:outline:hero:9:0,0,256,256:9:hero:slayer'},{id:'r720:1',x:9,y:9,r720Ally:true}),lastDome(),lastBody()],HINT);
 ok('경계: 옆에 더 큰 배치 영웅이 서 있어도 조종 영웅 몸만 뺀다',r.main==='몸'&&r.left==='배치 영웅 몸',r);}
{const r=P().run([lastDome({tag:'배치 돔'},{id:'r720:1',x:9,y:9,r720Ally:true}),lastDome(),lastBody()],HINT);ok('경계: 배치 영웅의 돔은 지우지 않는다',r.left==='배치 돔'&&r.main==='몸',r);}
{const r=P().run([out('스킬 탄',200,200,{r1113:true,r1113tint:true,r409Outlined:undefined,sourcePath:'r1113:r1144/bolt.webp:3'}),lastBody()],HINT);
 ok('경계: 바꿔 끼운 스킬 탄(r1113 이면서 색칠됨)은 몸이 아니고 화면에 남는다',r.main==='몸'&&r.left==='스킬 탄',r);}
{const r=P().run([cmd('빛',90,90,{sourcePath:'assets/r100/sig-aura-red.webp',r1113tint:true}),lastBody()],HINT);ok('경계: 테두리 없는 영웅 이펙트(오라)는 지우지 않는다',r.main==='몸'&&r.left==='빛',r);}
{const s=P(),c=lastBody({tag:'분신'});s.nested.add(c);const r=s.run([c,lastBody({tag:'수묵 분신'},{r945Clone:true}),lastBody({tag:'뒷모습'},{r350:true}),lastBody()],HINT);
 ok('회귀: 분신·수묵 분신·가림 유령은 여전히 지우지 않는다',r.main==='몸'&&r.left==='뒷모습,분신,수묵 분신',r);}
{const d=lastDome({key:'k1'}),r=P().run([d,lastDome({tag:'돔 유령',key:'r350:ghost:k1'},{r350:true}),lastBody({key:'k2'})],HINT);ok('경계: 뺀 돔의 가림 유령도 같이 빠진다',r.left==='',r);}
{const r=P().run([lastDome(),out('라우렌 몸',50,77,{})],HINT);ok('경계: 페르소나 그림을 아직 못 받아 라우렌 몸이 그려지는 첫 순간에도 돔을 몸으로 고르지 않는다',r.main==='라우렌 몸'&&r.alpha===1&&r.left==='',r);}
{const r=P().run([lastDome()]);ok('회귀: 몸이 없는 순간은 앞에서 거르지 않는다(R1302 가 하던 대로)',r.main==='돔',r);
 const e=P().run([]),m=P().run([cmd('적',50,77,{},{kind:'enemy'})]);ok('경계: 영웅 그림이 없으면 아무것도 안 뺀다',!e.main&&!m.main&&m.left==='적',[e,m]);}
{const b=lastBody(),keep={path:b.sourcePath};b.immutableTint=keep;P().run([b]);ok('회귀: 그림 자체(텍스처 열쇠)는 바꾸지 않는다',b.immutableTint===keep&&keep.path==='r409:outline:hero:9:0,0,192,256:11:hero:lauren',b);}
{const r=world('persona',{fxOn:false}).run([lastDome(),lastBody()]);ok('회귀: 거르기를 끄면 예전 그대로다(고치는 자리가 이 파일 하나)',r.main==='돔',r);}
for(const h of ['lauren','slayer','ego']){const S=world(h),L=[cmd('돔',90,90,{sourcePath:'https://x.test/m0/assets/r1027/barrier.webp:1,2,3,4:6:hero:'+h,style:{globalAlpha:.26}}),cmd('몸',50,77,{sourcePath:'https://x.test/m0/assets/r130/'+h+'/idle-e.webp:0,0,192,256:11:hero:'+h},{bodyPath:'assets/r130/'+h+'/directions.webp'})],r=S.run(L);
 ok('회귀: '+h+' 는 예전처럼 돔을 빼고 몸을 고른다',r.main==='몸'&&r.alpha===1&&r.left==='',r);}
{const L=[out('이펙트',40,40,{r1113tint:true,sourcePath:'r409:outline:hero:5:1,2,3,4:8:hero:lauren'}),out('몸',50,77,{sourcePath:'r409:outline:hero:9:0,0,192,256:11:hero:lauren'})],before=L.map(c=>c.sourcePath).join(),r=world('lauren').run(L);
 ok('회귀: 라우렌을 조종할 때는 이름을 바꾸거나 더 거르지 않는다',L.map(c=>c.sourcePath).join()===before&&r.main==='몸',r);}
// 원인 2: 소환된 영웅(윤서하 평행세계 R949·EGO R R1157·헌터 분대 R952)은 표지 없는 2D 영웅 그림으로 한 목록에 섞인다. 조종 영웅의 것은 자리로만 가린다(R949·R952 는 id 까지 같다).
const ME={x:5,y:5,id:2,hero:'seoha'},U='https://x.test/m0/';
const own=(h,o={},w={})=>cmd('몸',50,77,{sourcePath:U+'assets/r130/'+h+'/idle-e.webp:192,0,192,256:11:hero:'+h,...o},{bodyPath:'assets/directions/'+h+'-right.webp',...w}),dome=(h,o={},w={})=>cmd('돔',90,90,{sourcePath:U+'assets/r1027/barrier.webp:640,160,160,160:11:hero:'+h,style:{globalAlpha:.17},...o},{bodyPath:'assets/directions/'+h+'-right.webp',...w});
// 소환 영웅이 엔진 자세 그림(bodyPath 와 같은 그림)을 그리는 순간
const guest=(h,w={},o={})=>cmd('소환 몸',60,90,{sourcePath:U+'assets/hero_direction334/'+h+'/e.webp',...o},{bodyPath:'assets/hero_direction334/'+h+'/e.webp',x:6.4,y:4.1,...w});
for(const [h,g,id,why] of [['seoha','lauren','hero:2','윤서하 평행세계 소집'],['ego','slayer','hero:r1157:slayer:1','EGO R 소환'],['hunter','slayer','hero:2','헌터 분대']])for(const first of [1,0]){
 const L=[guest(g,{id}),dome(h),own(h)];if(!first)L.reverse();const r=world(h,{player:{...ME,hero:h}}).run(L,HINT);
 ok(`정상: ${why} — 소환된 영웅이 엔진 자세를 그려도 3D 가 돔의 투명도를 따라가지 않는다(${first?'먼저':'나중에'} 그린 때)`,r.main==='몸'&&r.alpha===1&&r.left==='소환 몸',r);}
// 소환된 영웅 그림에도 부른 영웅의 표지(:hero:seoha)가 붙는다(헤드리스에서 적은 이름) → '표지로만 이름을 품은 이펙트'로 읽혀 소환 영웅이 통째로 안 보였다
{const S=(h,x,y)=>cmd(h,60,90,{sourcePath:U+'assets/r130/'+h+'/idle-e.webp:576,0,192,256:15:hero:seoha'},{id:'hero:16',x,y}),r=world('seoha',{player:ME}).run([S('lauren',6.3,4.2),S('neon',4.1,4),dome('seoha'),own('seoha'),S('slayer',5,6.5)],HINT);
 ok('정상: 윤서하가 부른 평행세계 영웅 셋은 사라지지 않고 2D 로 남는다',r.main==='몸'&&r.alpha===1&&r.left==='lauren,neon,slayer',r);
 const q=world('seoha',{player:ME}).run([S('lauren',6.3,4.2),dome('seoha',{tag:'소환 돔'},{x:6.3,y:4.2}),dome('seoha'),own('seoha')],HINT);ok('회귀: 소환된 영웅의 보호막 돔은 지금처럼 뺀다',q.left==='lauren'&&q.main==='몸',q);}
{const L=[guest('lauren',{},{style:{globalAlpha:1}}),own('seoha',{style:{globalAlpha:.4}})];world('seoha',{player:ME}).run(L,HINT);ok('회귀: 정말 흐려지는 몸(죽음 등)은 소환 영웅 때문에 진해지지 않는다',L[1].style.globalAlpha===.4,L[1].style);}
{const G=guest('seoha',{},{style:{globalAlpha:.3},sourcePath:U+'assets/r130/seoha/idle-w.webp:0,0,192,256:11:hero:seoha'}),r=world('seoha',{player:ME}).run([G,own('seoha')],HINT);ok('경계: 같은 이름의 소환 영웅이 있어도 그 투명도를 건드리지 않는다',G.style.globalAlpha===.3&&r.left==='소환 몸',[G.style,r]);}
for(const [nm,B,D] of [['테두리가 나중인 판',lastBody,lastDome],['테두리가 먼저인 판',firstBody,firstDome]])for(const first of [1,0]){
 const G=B();G.tag='소환 라우렌';G.owner={...G.owner,id:'hero:r1157:lauren:1',x:4.5,y:5.4};const L=[G,D(),B()];if(!first)L.reverse();
 const r=world('persona',{player:{...ME,hero:'lauren'}}).run(L);
 ok(`정상: ${nm} — 소환된 라우렌이 있어도(${first?'먼저':'나중에'} 그린 때) 3D 는 조종 영웅 자리에 서고 소환 영웅은 남는다`,r.main==='몸'&&r.alpha===1&&r.left==='소환 라우렌',r);}
{const r=world('persona',{player:{...ME,x:NaN}}).run([lastDome(),lastBody()]),q=world('seoha',{player:{...ME,x:8,y:8}}).run([dome('seoha'),own('seoha')],HINT);
 ok('경계: 자리를 모르거나 맞는 자리가 없으면 예전처럼 모두를 본다',r.main==='몸'&&r.left===''&&q.main==='몸'&&q.left==='',[r,q]);}
// 원인 5: 2D 영웅 그림은 깊이 없는 층(3번 패스)에 그려져, 조종 영웅 뒤에 선 소환·배치 영웅이 3D 몸을 덮었다 → 뒤에 선 몸만 몹과 같은 깊이 층('body')으로 보낸다.
{const S=(tag,x,y,w={},o={})=>cmd(tag,60,90,{sourcePath:U+'assets/r130/lauren/idle-e.webp:576,0,192,256:15:hero:seoha',spatialRole:null,...o},{id:'hero:'+tag,x,y,...w});
 const roles=(L,h='seoha',opt={})=>{world(h,{player:ME,...opt}).run(L,HINT);return Object.fromEntries(L.map(c=>[c.tag,c.spatialRole||'-']));};
 const r=roles([S('뒤',4,4),S('앞',6,6),S('배치 뒤',4.5,3.8,{r720Ally:true,r945Clone:true}),own('seoha',{spatialRole:null})]);
 ok('정상: 뒤에 선 소환·배치 영웅은 3D 몸 뒤로 가고, 앞에 선 영웅과 조종 영웅은 그대로다',r['뒤']==='body'&&r['배치 뒤']==='body'&&r['앞']==='-'&&r['몸']==='-',r);
 const e=roles([S('옆',4,6),S('바로 뒤',4.99,4.99),own('seoha',{spatialRole:null})]);ok('경계: 옆줄(깊이 같음)과 거의 같은 자리는 그대로다(앞뒤로 깜빡이지 않게)',e['옆']==='-'&&e['바로 뒤']==='-',e);
 const d=roles([S('뒤',4,4),cmd('뒤 돔',95,95,{sourcePath:U+'assets/r1027/barrier.webp:640,160,160,160:11:hero:lauren',spatialRole:null},{id:'hero:뒤',x:4,y:4}),own('seoha',{spatialRole:null})]);ok('경계: 뒤에 선 영웅의 보호막 돔은 몸으로 읽지 않는다',d['뒤']==='body'&&d['뒤 돔']!=='body',d);
 const c=roles([S('수묵 분신',4.4,4.4,{r945Clone:true}),S('가림 유령',4,4,{r350:true}),own('seoha',{spatialRole:null})]);ok('회귀: 자기 분신·가림 유령은 그대로다',c['수묵 분신']==='-'&&c['가림 유령']==='-',c);
 const f=roles([S('뒤',4,4),own('seoha',{spatialRole:null})],'seoha',{fxOn:false}),z=world(null,{player:ME}),L=[S('뒤',4,4),own('seoha',{spatialRole:null})];z.run(L,HINT);ok('회귀: 끄거나 조종 영웅이 3D 가 아니면 그대로다',f['뒤']==='-'&&!L[0].spatialRole,[f,L[0].spatialRole]);
 const q=roles([S('뒤',4,4),own('seoha',{spatialRole:null})],'seoha',{player:{...ME,x:NaN}});ok('경계: 조종 영웅 자리를 모르면 그대로다',q['뒤']==='-',q);
 {/* 재심사 지적: 몸은 뒤로 갔는데 발밑 고리는 내 영웅 정강이 위에, 지팡이 빛은 정수리 위에 그려졌다 → 그 영웅에 붙은 이펙트도 함께 뒤로 */
  const F=(tag,x,y,o={},w={})=>cmd(tag,60,20,{sourcePath:'assets/r1041/fx-c4-ground-ring.webp',spatialRole:null,...o},{kind:'effect',id:'r101:aura-back:hero',x,y,...w});
  const L=[F('고리',4,4),F('선',4,4,{kind:'stroke',sourcePath:null}),S('뒤',4,4,{r720Ally:true}),F('지팡이 빛',4,4,{},{id:'r425:spear-tip'}),F('이름표 막대',4,4,{kind:'fill'},{id:'r1157:tag:1'}),F('글자',4,4,{kind:'text'}),F('날아간 탄',4.6,4.2),F('내 이펙트',5,5),F('앞 고리',6,6),S('앞',6,6),own('seoha',{spatialRole:null})],before=JSON.stringify(L.map(c=>c.owner));
  const keep=L.map(c=>c.owner);world('seoha',{player:ME}).run(L,HINT);const g=t=>L.find(c=>c.tag===t),deep=t=>g(t).spatialRole==='body'||g(t).owner.groundAligned===true;
  ok('정상: 뒤에 선 영웅의 발밑 고리는 바닥에, 지팡이 빛은 그 몸과 같은 깊이로 함께 뒤로 간다',g('고리').owner.groundAligned===true&&g('선').owner.groundAligned===true&&g('지팡이 빛').spatialRole==='body'&&g('뒤').spatialRole==='body',L.map(c=>[c.tag,c.spatialRole,c.owner.groundAligned]));
  ok('정상: 몸 앞에 그리던 빛은 제 몸보다 아주 조금 앞이고 내 영웅보다는 뒤다',(()=>{const o=g('지팡이 빛').owner,d=o.x+o.y;return d>8&&d<8.1;})(),g('지팡이 빛').owner);
  ok('경계: 이름표·글자·날아간 탄·내 이펙트·앞에 선 영웅의 고리는 그대로다',!['이름표 막대','글자','날아간 탄','내 이펙트','앞 고리'].some(deep),L.filter(c=>deep(c.tag)).map(c=>c.tag));
  ok('회귀: 함께 쓰는 주인 기록을 제자리에서 바꾸지 않는다',JSON.stringify(keep)===before);}
 {/* 전수조사(배치 EGO): 서기 → 치기로 겹쳐 바뀌는 순간 두 자세가 한꺼번에 있다. 가장 큰 한 장(사라지는 서기)만 뒤로 가고, 정작 보이는 치기 자세와 후광·깃털은 내 3D 영웅 위에 남았다 */
  const E=(tag,path,al,x=4,y=4,w={})=>cmd(tag,90,90,{sourcePath:'assets/'+path,spatialRole:null,style:{globalAlpha:al}},{id:'hero:9',x,y,r720Ally:true,r945Clone:true,...w}),sum=c=>c.owner.x+c.owner.y;
  const L=[E('붉은 기운','r100/sig-aura-red.webp',.09),E('서기','r1176/ego2d/idle-right.webp',0),E('후광','r1048/fx/ego_halo.webp',.17),E('치기','r1176/ego2d/cast-right.webp',1),E('깃털','r1048/fx/ego_feathers.webp',.9),E('궤적','r1139/ego/trail-horizontal.webp',.95),E('앞 서기','r1176/ego2d/idle-right.webp',.5,6,6,{id:'hero:8'}),E('앞 깃털','r1048/fx/ego_feathers.webp',.9,6,6,{id:'hero:8'}),cmd('내 후광',40,40,{sourcePath:'assets/r1048/fx/ego_halo.webp',spatialRole:null},{id:'hero:P',x:5,y:5}),own('seoha',{spatialRole:null})],g=t=>L.find(c=>c.tag===t),before=L.map(c=>JSON.stringify(c.owner)),keep=L.map(c=>c.owner);
  world('seoha',{player:ME}).run(L,HINT);const view=L.map(c=>[c.tag,c.spatialRole,c.owner.groundAligned,+sum(c).toFixed(3)]);
  ok('정상: 자세가 겹쳐 바뀌는 동안 두 자세가 모두 뒤로 간다',g('서기').spatialRole==='body'&&g('치기').spatialRole==='body',view);
  ok('정상: 뒤에 선 영웅의 기운·후광·깃털·칼 궤적도 내 영웅 위에 남지 않는다',['붉은 기운','후광','깃털','궤적'].every(t=>g(t)&&(g(t).spatialRole==='body'||g(t).owner.groundAligned===true)),view);
  ok('경계: 겹친 그림은 그린 차례대로 아주 조금씩 앞이고(같은 깊이면 점무늬로 섞인다) 모두 내 영웅보다 뒤다',sum(g('서기'))<sum(g('치기'))&&sum(g('치기'))<sum(g('깃털'))&&sum(g('깃털'))<sum(g('궤적'))&&sum(g('궤적'))<8.1&&sum(g('서기'))>=8,view);
  ok('경계: 앞에 선 영웅과 내 후광은 그대로다',['앞 서기','앞 깃털','내 후광'].every(t=>!g(t)||g(t).spatialRole!=='body'&&!g(t).owner.groundAligned),view);
  ok('회귀: 장식을 옮겨도 주인 기록을 제자리에서 바꾸지 않는다',keep.every((o,i)=>JSON.stringify(o)===before[i]));}
 const B=[S('뒤',4,4),dome('seoha'),own('seoha',{spatialRole:null})],w=world('seoha',{player:ME}).run(B,HINT);ok('회귀: 층을 옮겨도 3D 는 조종 영웅 몸을 고르고 뒤에 선 영웅은 남는다',w.main==='몸'&&w.alpha===1&&w.left==='뒤',w);}
// 원인 4 와 같은 뿌리(렌더러 감싸기 순서가 켤 때마다 다름): R350 이 가림 유령을 만든 뒤에 R1139 가 EGO 보호막 그림을 바꾸면, 유령만 옛 결계 원으로 남는다(헤드리스에서 적은 이름·열쇠).
{const G=(tag,key,al)=>cmd(tag,90,90,{key,sourcePath:'r409:outline:hero:u:'+U+'assets/r1027/barrier.webp:160,160,160,160:11:hero:hwando:b',r409Outlined:'hero',style:{globalAlpha:al}},{kind:'effect',id:'r350:ghost:hero:2',r350:true});
 const L=()=>[cmd('방패',90,90,{key:'hero:2:12',sourcePath:'assets/r1139/ego/shield.webp',style:{globalAlpha:.2}},{bodyPath:'assets/hero-authored-v314rc5/hwando-action-atlas.png'}),cmd('몸',50,77,{key:'hero:2:14',sourcePath:'assets/r1176/ego2d/cast-front.webp'},{bodyPath:'assets/hero-authored-v314rc5/hwando-action-atlas.png'}),G('유령 원','r350:ghost:hero:2:12',.2),G('유령 원 2','r448:ghost:hero:2:13',.1),cmd('몸 유령',50,77,{key:'r350:ghost:hero:2:14',sourcePath:'assets/r1176/ego2d/cast-front.webp',style:{globalAlpha:.3}},{kind:'effect',id:'r350:ghost:hero:2',r350:true})];
 const r=world('ego',{player:{...ME,hero:'hwando'}}).run(L(),HINT);ok('정상: EGO 보호막 그림이 유령보다 늦게 바뀌어도 옛 결계 원의 유령은 남지 않는다',r.gone.includes('유령 원')&&!/유령 원/.test(r.left)&&r.main==='몸',r);
 const ex=L();ex[1].sourcePath='assets/hero-authored-v314rc5/hwando-action-atlas.png';const e=world('ego',{player:{...ME,hero:'hwando'}}).run(ex,HINT);ok('경계: 엔진 자세를 그려 다른 것은 손대지 않는 순간에도 옛 결계 원의 유령은 뺀다',!/유령 원/.test(e.left)&&e.main==='몸',e);
 const o=world('ego',{fxOn:false,player:{...ME,hero:'hwando'}}).run(L(),HINT),z=world('slayer',{player:{...ME,hero:'slayer'}}).run([cmd('적 방패',90,90,{key:'e1',sourcePath:U+'assets/r1027/barrier.webp:1,2,3,4:5'},{kind:'enemy',id:'e'}),own('slayer')],HINT);ok('회귀: 끄면 그대로, 영웅 유령이 아닌 결계 그림은 지우지 않는다',/유령 원/.test(o.left)&&z.left==='적 방패',[o.left,z.left]);}
{const r=world('ego',{player:{...ME,hero:'hwando'}}).run([cmd('방패',90,90,{sourcePath:'assets/r1139/ego/shield.webp'}),cmd('이름 없는 몸',50,77,{sourcePath:'data:image/png;base64,AA'})],HINT);ok('경계: 이름을 알 수 있는 EGO 몸이 없는 순간에는 방패를 빼지 않는다(3D 가 꺼지지 않게)',r.main==='방패'&&r.left==='이름 없는 몸',r);}
ok('실행본이 원본과 같다: hero-fx-3d-r1336.js',fs.readFileSync(path.join(R,'runtime-text','hero-fx-3d-r1336.js'),'utf8')===FX);
ok('배포 검사에 들어 있다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1787/r1787-cpu-check.cjs'));
console.log(`R1787 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);
