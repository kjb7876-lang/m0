// R2063 EGO 점멸: 떠난 자리와 닿은 자리에 아무 표시가 없어, 화면이 한 번에 밀리면 어디서 어디로 갔는지 읽히지 않던 것.
//  엔진의 점멸 잔상은 환도 그림이라 R1100 이 EGO 에게서 걷어 낸다. 그 자리를 EGO 의 깃 시트(R1048 ego_feathers)로 채운다: 떠난 자리에서 한 번, 닿은 자리에서 조금 뒤 한 번.
//  지켜야 할 것: 땅에 붙어 있고(카메라가 움직여도 제자리), 몸·적을 덮지 않고(바닥 층), 0.62 를 넘지 않고, 다 흩어지면 사라진다. 2D EGO·배치 EGO·분신·맵 이동에는 나오지 않는다.
//  R2061_SRC=고치기 전 파일 폴더를 주면 그 파일로 잰다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),OLD=process.env.R2061_SRC;
const src=f=>{const o=OLD&&path.join(OLD,f);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',f),'utf8');};
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,300)));};
const HW='assets/r283/hwando/r271/walk-e.webp',BP='assets/directions-v314rc5/hwando-walk-atlas.png',AH=64,CELL=[48,24];
function world({body='new',ego=true}={}){
 const box={console,URL,WeakSet,WeakMap,Set,Map,Math,Number,String,Array,Object,JSON,RegExp,Date,Infinity,NaN,Symbol,isNaN,document:{baseURI:'https://x.test/m0/',querySelectorAll:()=>[]},setInterval(){},setTimeout(){},time:10,cam:{x:60,y:66},
  localStorage:{getItem:()=>null,setItem(){}},player:{hero:'hwando',id:2,hp:100,x:60,y:66,direction:'right',blinkCD:0,dashAnim:0},room:{enemies:[]},ctx:{commands:[]},actorHeight:()=>AH,readyImage:p=>({image:{naturalWidth:2048,naturalHeight:256,src:p}}),addImage(){}};
 // 화면은 카메라를 따라 움직인다
 box.project=(x,y)=>({x:480+((x-box.cam.x)-(y-box.cam.y))*CELL[0],y:270+((x-box.cam.x)+(y-box.cam.y))*CELL[1]});
 box.performance={now:()=>box.time*1000};box.window=box;vm.createContext(box);const go=s=>vm.runInContext(s,box);
 box.ego=ego;box.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>box.ego,inspect:()=>({})};const st=box.state={at:0,da:0,hu:0,mv:0};box.__STORYWORLD_HERO_MOTION_R895__={sample:()=>({...st})};
 box.shown=body==='new';box.__STORYWORLD_HERO_R1600__={ownHero:id=>box.shown&&id==='ego',nape:()=>box.shown?{x:1.5,y:-52}:null};
 box.drawHero=function(){const p=box.player,q=box.project(p.x,p.y),o={kind:'hero',id:'hero:'+p.id,x:p.x,y:p.y,bodyPath:BP,alive:true,...(p.r720Ally?{r720Ally:true}:{})};box.ctx.commands.push({kind:'image',key:o.id+':12',sourcePath:'https://x.test/m0/'+HW,owner:o,points:[[q.x-30,q.y-66],[q.x+30,q.y-66],[q.x+30,q.y],[q.x-30,q.y]],sourceRect:[0,0,192,256],style:{globalAlpha:1},spatialRole:null,order:box.ctx.commands.length});
  // 분신·환영은 영웅 그리기 안에서 영웅 자리를 옮겨 한 번 더 부른다(R945)
  if(box.echo&&!box.inEcho){box.inEcho=true;const keep=[p.x,p.y];for(const [dx,dy] of box.echo){p.x=keep[0]+dx;p.y=keep[1]+dy;box.drawHeroNow();}p.x=keep[0];p.y=keep[1];box.inEcho=false;}};
 go(src('ego-motion-r1048-sheets.js'));go(src('ego-motion-r1048.js'));box.drawHeroNow=()=>box.drawHero();
 // 한 장면. 돌려주는 것 = 깃 시트 그림마다 가운데(격자로 되돌린 자리)·칸·진하기·층·몸과의 앞뒤
 const back=(x,y)=>{const a=(x-480)/CELL[0],b=(y-270)/CELL[1];return{x:box.cam.x+(a+b)/2,y:box.cam.y+(b-a)/2};};
 box.frame=(dt=1/60,follow=.25)=>{box.time+=dt;const p=box.player;if(p.blinkCD>0)p.blinkCD=Math.max(0,p.blinkCD-dt);if(Number.isFinite(p.x+p.y)){box.cam.x+=(p.x-box.cam.x)*follow;box.cam.y+=(p.y-box.cam.y)*follow;}
  box.ctx.commands=[];box.drawHero();const C=box.ctx.commands,b=C.filter(c=>typeof c.r1048==='string'&&c.r1048!=='fx'&&!/:r1048[fg]/.test(c.key))[0];
  const all=C.filter(c=>/ego_feathers/.test(c.sourcePath||'')).map(c=>{const mx=(c.points[0][0]+c.points[2][0])/2,my=(c.points[0][1]+c.points[2][1])/2,w=Math.abs(c.points[1][0]-c.points[0][0]);return{key:c.key,foot:back(mx,my+AH*.5),k:c.sourceRect[0]/c.sourceRect[2],a:c.style.globalAlpha,op:c.style.globalCompositeOperation,ground:c.owner?.groundAligned===true,role:c.spatialRole||null,side:Math.sign(c.order-b.order),own:c.r1048own===true,tag:c.r1048,size:w/AH,fxOwner:c.owner?.r1048fx===true};});
  return{t:box.time,all,feather:all.filter(c=>c.ground),form:all.filter(c=>!c.ground)};};
 // 형상이 켜질 때 한 번 터지는 깃(예전부터 있던 것)이 끝날 때까지 기다린다
 if(ego)for(let i=0;i<60;i++)box.frame();return box;}
const blink=(w,dx,dy,cd=3.68)=>{const p=w.player,from={x:p.x,y:p.y};p.x+=dx;p.y+=dy;p.blinkCD=cd;return{from,to:{x:p.x,y:p.y},t0:w.time};};
const near=(a,b,e=.03)=>Math.hypot(a.x-b.x,a.y-b.y)<e;
const D={s:[1,1],se:[1,0],e:[1,-1],ne:[0,-1],n:[-1,-1],nw:[-1,0],w:[-1,1],sw:[0,1]};
for(const d of Object.keys(D)){const w=world(),h=Math.hypot(...D[d]),b=blink(w,D[d][0]/h*3.8,D[d][1]/h*3.8),r=[];for(let i=0;i<48;i++)r.push(w.frame());
 const A=r.map(f=>f.feather.filter(c=>near(c.foot,b.from))),B=r.map(f=>f.feather.filter(c=>near(c.foot,b.to)));
 ok(A[0].length===1&&A[0][0].k===0,`${d} 점멸: 누른 다음 첫 장면부터 떠난 자리에 깃이 터짐`,{수:A[0].length,칸:A[0][0]&&A[0][0].k});
 ok(A.slice(0,25).every(a=>a.length===1)&&B.some(a=>a.length===1)&&r.every(f=>f.feather.length===A[r.indexOf(f)].length+B[r.indexOf(f)].length),`${d} 점멸: 카메라가 따라가는 동안에도 깃은 떠난 땅·닿은 땅에 붙어 있음`,{떠난:A.filter(a=>a.length).length,닿은:B.filter(a=>a.length).length});}
{const w=world(),b=blink(w,2.7,-2.7),r=[];for(let i=0;i<60;i++)r.push(w.frame());const c=r.flatMap(f=>f.feather);
 ok(c.length>0&&c.every(x=>x.ground&&!x.role&&x.side===-1&&x.own&&x.tag==='fx'&&x.fxOwner),'깃은 바닥 층(몸·적 뒤)이고 조종 영웅의 이펙트 표를 달고 있음',c[0]);
 ok(c.length>0&&c.every(x=>x.a>.3&&x.a<=.62&&x.op==='source-over'),'진하기 .3~.62, 더하기 섞기가 아님(깃 빛깔 그대로)',[...new Set(c.map(x=>x.a+x.op))]);
 const seq=k=>r.map(f=>f.feather.find(x=>near(x.foot,k))).filter(Boolean).map(x=>x.k),A=seq(b.from),B=seq(b.to);
 ok(A.length>0&&A.every((k,i)=>i===0||k===A[i-1]||k===A[i-1]+1)&&A[0]===0&&A[A.length-1]>=6,'떠난 자리: 칸이 0부터 차례로 끝까지',[...new Set(A)]);
 ok(B.length>0&&B.every((k,i)=>i===0||k===B[i-1]||k===B[i-1]+1)&&B[0]===0&&B[B.length-1]>=6,'닿은 자리: 칸이 0부터 차례로 끝까지',[...new Set(B)]);
 const fa=r.findIndex(f=>f.feather.some(x=>near(x.foot,b.from))),fb=r.findIndex(f=>f.feather.some(x=>near(x.foot,b.to)));ok(fa===0&&fb>=2&&fb<=9,'닿은 자리 깃은 떠난 자리보다 조금 뒤(0.03~0.15초)에 터짐',{떠난:fa,닿은:fb});
 ok(r.slice(42).every(f=>!f.all.length)&&c.length>0,'0.7초 뒤에는 아무것도 남지 않음',r.slice(42).filter(f=>f.all.length).length);}
{const badF=[];for(const fps of [15,20,30,57,60,144]){const w=world(),b=blink(w,-2.7,2.7),r=[];for(let i=0;i<fps;i++)r.push(w.frame(1/fps));const A=r.filter(f=>f.feather.some(x=>near(x.foot,b.from))).length/fps,B=r.filter(f=>f.feather.some(x=>near(x.foot,b.to))).length/fps;if(!(A>.36&&A<.6&&B>.36&&B<.6)||r[r.length-1].all.length)badF.push([fps,+A.toFixed(2),+B.toFixed(2)]);}
 ok(!badF.length,'15·20·30·57·60·144fps 어디서나 두 자리 모두 0.36~0.6초 보이고 끝남',badF);}
{const w=world(),b=blink(w,.2,-.2),r=[];for(let i=0;i<48;i++)r.push(w.frame());ok(r.some(f=>f.feather.length===1)&&r.every(f=>f.feather.length<=1),'경계: 벽에 막혀 거의 못 움직이면 한 번만 터짐(두 겹으로 겹치지 않음)',Math.max(...r.map(f=>f.feather.length)));
 const v=world(),c=blink(v,1.6,0),q=[];for(let i=0;i<48;i++)q.push(v.frame());ok(q.some(f=>f.feather.length===2),'경계: 반쯤 막혀 1.6칸만 가도 떠난 자리와 닿은 자리 둘 다',Math.max(...q.map(f=>f.feather.length)));}
{const w=world(),r=[];blink(w,2.7,-2.7);for(let i=0;i<14;i++)r.push(w.frame());w.player.blinkCD=0;const b=blink(w,-2.7,-2.7);for(let i=0;i<48;i++)r.push(w.frame());
 ok(r.every(f=>f.feather.length<=2)&&r[14].feather.some(x=>x.k===0&&near(x.foot,b.from)),'경계: 0.23초 만에 또 점멸하면 새 자리에서 다시 터지고 둘을 넘지 않음',Math.max(...r.map(f=>f.feather.length)));}
{const w=world(),b=blink(w,2.7,-2.7);for(let i=0;i<48;i++)w.frame();const c=blink(w,1,3.4),r=[];for(let i=0;i<20;i++)r.push(w.frame());ok(r.every(f=>f.feather.some(x=>near(x.foot,c.from))&&!f.feather.some(x=>near(x.foot,b.from))),'두 번째 점멸은 두 번째로 떠난 자리에서',r[3].feather.length);}
{const w=world(),r=[];blink(w,2.7,-2.7);r.push(w.frame());const T=w.time;for(let i=0;i<30;i++){w.time=T-1/60;r.push(w.frame());}ok(new Set(r.slice(1).map(f=>f.feather.map(x=>x.k).join())).size===1&&r[5].feather.length===1,'경계: 시간이 멈추면(일시정지·적중 멈춤) 깃도 그 칸에서 멈춤',r[5].feather.length);}
// 나오면 안 되는 것
{const w=world(),r=[];w.player.x+=24;w.player.y-=9;for(let i=0;i<20;i++)r.push(w.frame());w.player.blinkCD=0;w.player.x-=30;w.player.blinkCD=3.5;for(let i=0;i<20;i++)r.push(w.frame());ok(r.every(f=>!f.all.length),'회귀: 맵을 옮겨 자리가 멀리 바뀐 것은 점멸로 보지 않음(재사용 시간이 함께 불러와져도)',r.filter(f=>f.all.length).length);}
{const w=world(),r=[];for(let i=0;i<60;i++){w.player.x+=.1;r.push(w.frame());}w.player.x+=2;w.player.skillAnim=.3;w.state.da=.2;for(let i=0;i<30;i++)r.push(w.frame());ok(r.every(f=>!f.all.length),'회귀: 달리기와 E 돌진에는 나오지 않음(점멸만)',r.filter(f=>f.all.length).length);}
{const w=world({body:'old'}),r=[];blink(w,2.7,-2.7);for(let i=0;i<48;i++)r.push(w.frame());ok(r.every(f=>!f.all.length),'회귀: 2D EGO·예전 3D 몸은 예전 그대로(깃 없음)',r.filter(f=>f.all.length).length);}
{const w=world({ego:false}),r=[];blink(w,2.7,-2.7);for(let i=0;i<48;i++)r.push(w.frame());ok(r.every(f=>!f.all.length),'회귀: 환도의 점멸에는 나오지 않음',r.filter(f=>f.all.length).length);}
{// 배치 EGO 와 한 장면에 번갈아 그려진다. 배치 쪽 자리·재사용 시간이 끼어들어도 점멸로 읽지 않는다
 const w=world(),me=w.player,al={...me,id:9,x:52,y:70,blinkCD:0,r720Ally:true},r=[];const both=()=>{const f=w.frame();w.player=al;w.ctx.commands=[];w.drawHero();const g=w.ctx.commands.filter(c=>/ego_feathers/.test(c.sourcePath||'')&&c.owner?.groundAligned);w.player=me;return{own:f.feather.length,ally:g.length};};
 for(let i=0;i<40;i++)both();me.blinkCD=2.5;/* 재사용 시간이 도는 중 */w.frame();for(let i=0;i<40;i++)both();for(let i=0;i<20;i++)r.push(both());ok(r.every(f=>!f.own&&!f.ally),'회귀: 배치한 EGO 와 번갈아 그려도 점멸로 잘못 읽지 않음',r[0]);
 me.blinkCD=0;both();blink(w,2.7,-2.7);const q=[];for(let i=0;i<30;i++)q.push(both());ok(q[0].own===1&&q.some(f=>f.own===2)&&q.every(f=>f.ally===0),'배치한 EGO 가 있어도 조종 영웅의 점멸은 제대로, 배치 EGO 쪽엔 없음',q[8]);}
{const w=world(),r=[];w.echo=[[.9,0],[-.9,.4],[0,1.1]];for(let i=0;i<30;i++)r.push(w.frame());ok(r.every(f=>!f.feather.length),'회귀: 분신·환영(영웅 자리를 옮겨 다시 그림)은 점멸이 아님',r.filter(f=>f.feather.length).length);
 blink(w,2.7,-2.7);const q=[];for(let i=0;i<30;i++)q.push(w.frame());ok(q[0].feather.length===1&&q.every(f=>f.feather.length<=2)&&q.some(f=>f.feather.length===2),'분신이 함께 그려지는 동안 점멸해도 깃은 두 자리에 한 겹씩',Math.max(...q.map(f=>f.feather.length)));}
{// 환도로 바꾼 채 점멸하고 곧 EGO 로 돌아오면: 그 점멸은 EGO 의 것이 아니다
 const w=world(),r=[];w.frame();w.ego=false;for(let i=0;i<30;i++)w.frame();blink(w,2.7,-2.7);for(let i=0;i<24;i++)w.frame();w.ego=true;for(let i=0;i<40;i++)r.push(w.frame());ok(r.every(f=>!f.feather.length)&&r[0].form.length===1,'회귀: 환도일 때 한 점멸이 EGO 로 돌아온 뒤 옛 자리에서 터지지 않음',r.filter(f=>f.feather.length).length);}
{const w=world(),r=[];w.ego=false;for(let i=0;i<10;i++)w.frame();w.ego=true;for(let i=0;i<20;i++)r.push(w.frame());ok(r[0].form.length===1&&r[0].form[0].op==='lighter'&&Math.abs(r[0].form[0].a-.9)<1e-9&&r[0].form[0].side===1&&r.every(f=>!f.feather.length),'회귀: EGO 형상이 켜질 때 터지는 깃은 예전 그대로(몸 앞, 더하기, .9)',r[0].form[0]);}
{const w=world();let e=null;const r=[];try{const p=w.player;w.frame();p.x=NaN;p.y=NaN;p.blinkCD=3;for(let i=0;i<4;i++)r.push(w.frame());p.x=60;p.y=66;for(let i=0;i<4;i++)r.push(w.frame());p.blinkCD=undefined;p.x=63;r.push(w.frame());p.blinkCD=4;p.x=61;r.push(w.frame());}catch(x){e=String(x);}ok(!e&&r.every(f=>f.feather.every(c=>Number.isFinite(c.foot.x+c.foot.y))),'경계: 자리·재사용 시간이 이상한 값이어도 멈추지 않고 엉뚱한 자리에 그리지 않음',e||r.map(f=>f.feather.length).join(''));}
{const w=world(),b=blink(w,2.7,-2.7),r=[];for(let i=0;i<6;i++)r.push(w.frame());w.shown=false;const q=[];for(let i=0;i<6;i++)q.push(w.frame());ok(r[5].feather.length>0&&q.every(f=>!f.feather.length),'경계: 흩어지는 도중 새 몸을 끄면(2D 로 되돌리기) 깃도 함께 사라짐',[r[5].feather.length,q[0].feather.length]);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
