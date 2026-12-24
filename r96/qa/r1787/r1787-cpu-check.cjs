// R1787 계산 검사: 조종 영웅이 페르소나일 때 3D 로 바꿀 '2D 몸'은 R1113 이 바꿔 끼운 그림(r1113)이다. 더 큰 보호막 돔을 몸으로 고르지 않는다.
//  렌더러를 감싸는 차례가 켤 때마다 달라(R409 테두리·R1113 몸 바꾸기가 저마다 시간을 재며 감쌈) 테두리가 나중이면 몸·돔의 경로가 'r409:outline:…:hero:lauren' 으로 덮인다.
//  그러면 R1302 가 이름으로 못 찾아 '테두리 친 것 중 가장 큰 그림'을 골랐고, 돔(4969)이 몸(3855)보다 커서 2D 몸이 3D 위에 남고 3D 는 돔의 투명도(.26)를 따라갔다.
//  hwando-3d-r1302.js 는 해시로 잠긴 파일(R1310 검사)이라 그대로 두고, 그 바로 앞에서 거르는 hero-fx-3d-r1336.js 를 고친다. 여기서는 진짜 두 파일을 이어 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),SRC=C('hwando-3d-r1302.js'),FX=C('hero-fx-3d-r1336.js');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const a=SRC.indexOf('const commandArea='),b=SRC.indexOf('let caught=null',a);
// 진짜 R1336(장면 감싸기까지) → 진짜 R1302 고르기. 감싸기는 시간으로 도니 setInterval 을 모아 손으로 부른다.
function world(hero,{fxOn=true}={}){
 const sb={HERO:hero,URL,WeakSet,Set,Math,Number,String,Array,Object,JSON,RegExp,Infinity,decodeURIComponent,document:{baseURI:'https://x.test/m0/'},performance:{now:()=>1000},localStorage:{getItem:()=>fxOn?null:'off',setItem(){}},setInterval(){}};
 sb.window=sb;vm.createContext(sb);vm.runInContext(SRC.slice(a,b)+';this.pick=heroCommands;this.nested=nestedCommands;this.area=commandArea;',sb);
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
ok('실행본이 원본과 같다: hero-fx-3d-r1336.js',fs.readFileSync(path.join(R,'runtime-text','hero-fx-3d-r1336.js'),'utf8')===FX);
ok('배포 검사에 들어 있다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1787/r1787-cpu-check.cjs'));
console.log(`R1787 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);
