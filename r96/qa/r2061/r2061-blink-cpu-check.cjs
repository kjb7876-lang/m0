// R2061 EGO: 점멸로 미끄러지는 동안(보이는 자리가 판정 자리보다 뒤처짐) 옛 2D EGO 그림이 3D 몸 위에 겹쳐 나오던 것.
//  원인: R1787 의 sink() 는 '조종 영웅 자리에 없는 영웅 그림'을 뒤에 선 소환 영웅으로 보고 가장 큰 한 장에만 몸 표지(spatialRole body)를 단다.
//   미끄러지는 조종 영웅 자신도 여기에 걸리는데, EGO 는 몸을 여러 장(본체·섞는 옛 칸·잔상, R1048)으로 그리므로 R1302 가 표지 붙은 한 장만 3D 로 바꾸고 나머지는 2D 로 남겼다.
//  진짜 파일 다섯(R1048 시트 표·R1048·R1176·R1336·R1302 고르기)을 이어 돌린다. R2061_SRC=고치기 전 파일 폴더를 주면 그 파일로 잰다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),OLD=process.env.R2061_SRC;
const src=f=>{const o=OLD&&path.join(OLD,f);return fs.readFileSync(o&&fs.existsSync(o)?o:path.join(R,'client-source',f),'utf8');};
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x).slice(0,400)));};
const S1302=src('hwando-3d-r1302.js'),a=S1302.indexOf('const commandArea='),b=S1302.indexOf('let caught=null',a),HW='assets/r283/hwando/r271/walk-e.webp',BP='assets/directions-v314rc5/hwando-walk-atlas.png';
// 한 판: 조종 영웅은 판정 자리(player)와 다른 보이는 자리(show)에 그려진다
function world({look='2d',ally=null}={}){
 const box={console,URL,WeakSet,WeakMap,Set,Map,Math,Number,String,Array,Object,JSON,RegExp,Date,Infinity,NaN,Symbol,isNaN,decodeURIComponent,document:{baseURI:'https://x.test/m0/',querySelectorAll:()=>[]},setInterval(){},setTimeout(){},time:10,HERO:'ego',
  localStorage:{getItem:k=>k==='storyworld.r1176.egoLook'?look:null,setItem(){}},player:{hero:'hwando',id:2,hp:100,x:60,y:66,direction:'right',dashAnim:0},room:{enemies:[]},ctx:{commands:[]},show:{x:60,y:66},actorHeight:()=>64,project:(x,y)=>({x:480+(x-y)*48,y:270+(x+y-126)*24}),readyImage:p=>({image:{naturalWidth:2560,naturalHeight:256,src:p}}),addImage(){}};
 box.performance={now:()=>box.time*1000};box.window=box;vm.createContext(box);const go=s=>vm.runInContext(s,box);
 box.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>true,unlocked:()=>true,inspect:()=>({})};const st=box.state={at:0,da:0,hu:0,mv:0};box.__STORYWORLD_HERO_MOTION_R895__={sample:()=>({...st})};
 // 엔진: 오라 한 장과 환도 몸 한 장. owner 자리는 보이는 자리
 box.drawHero=function(){const p=box.player,s=p.r720Ally?p:box.show,o={kind:'hero',id:'hero:'+p.id,x:s.x,y:s.y,bodyPath:BP,alive:true,...(p.r720Ally?{r720Ally:true,r945Clone:true}:{})},q=box.project(s.x,s.y),B=(w,h)=>[[q.x-w/2,q.y-h],[q.x+w/2,q.y-h],[q.x+w/2,q.y],[q.x-w/2,q.y]];
  for(const [i,src,w,h,al] of [[0,'https://x.test/m0/assets/r100/sig-aura-red.webp',150,150,.09],[12,'https://x.test/m0/'+HW,60,66,1]])box.ctx.commands.push({kind:'image',key:o.id+':'+i,sourcePath:src,owner:o,points:B(w,h),sourceRect:[0,0,192,256],style:{globalAlpha:al},spatialRole:null,order:box.ctx.commands.length});};
 go(src('ego-motion-r1048-sheets.js'));go(src('ego-motion-r1048.js'));go(src('ego-form-r1176.js'));
 go(S1302.slice(a,b)+';this.pick=heroCommands;this.area=commandArea;this.nested=nestedCommands;');
 const scene={render(c){const B=box.pick(c,box.hint);box.left=c.filter(x=>!B.includes(x));box.main=B.length?B.reduce((x,y)=>box.area(y)>box.area(x)?y:x):null;}};scene.render.__r1304=true;box.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:scene}}}};box.__STORYWORLD_HWANDO3D_R1302__={on:()=>true,inspect:()=>({ready:true,hero:'ego'})};go(src('hero-fx-3d-r1336.js'));
 // 한 장면: 조종 영웅(과 배치 영웅)을 그리고 화면에 낸다. 돌려주는 것 = 3D 로 못 바꾸고 2D 로 남은 EGO 몸 그림
 const body=c=>typeof c.r1048==='string'&&c.r1048!=='fx';
 box.frame=()=>{box.time+=1/60;box.ctx.commands=[];const me=box.player;box.drawHero();const f=box.ctx.commands.filter(c=>body(c));box.hint=f[0]?{...f[0].owner}:null;
  if(ally){box.player={...me,...ally,r720Ally:true};box.drawHero();box.player=me;}const all=box.ctx.commands.slice();scene.render(box.ctx.commands);
  return{rows:all.filter(c=>body(c)&&!c.owner.r720Ally).length,left:box.left.filter(c=>body(c)&&!c.owner.r720Ally).map(c=>String(c.key)+' '+c.sourcePath.replace(/^.*\//,'')),ally:box.left.filter(c=>body(c)&&c.owner.r720Ally).map(c=>({role:c.spatialRole||null,key:c.key})),allyRows:all.filter(c=>body(c)&&c.owner.r720Ally).length,main:box.main&&body(box.main),fx:box.left.filter(c=>c.r1048==='fx').length};};
 return box;}
// 점멸: 0.24초 동안 보이는 자리가 옛 자리에서 새 자리로 미끄러진다
const blink=(w,dx,dy)=>{const p=w.player,x0=p.x,y0=p.y,out=[];w.state.da=0;for(let i=0;i<20;i++)w.frame();p.x=x0+dx;p.y=y0+dy;for(let i=0;i<30;i++){const t=(i+1)/60,k=Math.pow(1-Math.min(1,t/.3),2.2);w.state.da=t<.24?.24-t:0;w.show={x:p.x-dx*k,y:p.y-dy*k};out.push(w.frame());}w.show={x:p.x,y:p.y};return out;};
const sum=r=>({장면:r.length,몸그림:Math.max(...r.map(f=>f.rows)),남은2D:r.filter(f=>f.left.length).length,예:(r.find(f=>f.left.length)||{left:[]}).left.slice(0,2)});
for(const look of ['2d','3d'])for(const [nm,dx,dy] of [['아래로',2.2,2.2],['오른쪽 아래로',3.1,-.4],['위로',-2.2,-2.2],['왼쪽으로',-2.4,2.4]]){const r=blink(world({look}),dx,dy);
 ok(r.some(f=>f.rows>1),`(재는 틀) ${look} 모습 ${nm} 점멸 — 몸 그림이 여러 장 겹치는 장면이 있음`,Math.max(...r.map(f=>f.rows)));
 ok(r.every(f=>!f.left.length&&f.main),`${look} 모습 ${nm} 점멸하는 동안 옛 2D EGO 그림이 3D 몸 위에 남지 않음`,sum(r));}
{const w=world(),r=[];w.state.at=.4;for(let i=0;i<24;i++){w.state.at=Math.max(0,.4-i/60);w.frame();}w.state.at=0;w.player.x+=1;w.player.y+=1;w.show={x:w.player.x-.4,y:w.player.y-.4};for(let i=0;i<10;i++)r.push(w.frame());ok(r.some(f=>f.rows>1)&&r.every(f=>!f.left.length),'베고 나서 밀려나며 다음 자세로 섞일 때도 2D 가 남지 않음',sum(r));}
{const w=world(),r=[];for(let i=0;i<12;i++)r.push(w.frame());ok(r.every(f=>f.rows>=1&&!f.left.length&&f.main&&f.fx>=1),'회귀: 제자리에 서 있을 때 몸은 3D 로 바뀌고 광륜은 남음',{...sum(r),fx:r[5].fx});}
// 배치한 EGO(2D 로 서는 것)는 그대로 보이고, 뒤에 서면 몹과 같은 깊이로 간다(R1787)
{const w=world({ally:{x:58,y:64,id:9}}),r=[];for(let i=0;i<12;i++)r.push(w.frame());ok(r.every(f=>f.allyRows>=1&&f.ally.length===f.allyRows&&f.ally.some(c=>c.role==='body')&&!f.left.length),'회귀: 뒤에 배치한 2D EGO 는 사라지지 않고 3D 몸 뒤 깊이로 감',r[5].ally);
 const v=world({ally:{x:62,y:68,id:9}}),q=[];for(let i=0;i<12;i++)q.push(v.frame());ok(q.every(f=>f.ally.length===f.allyRows&&f.ally.every(c=>c.role!=='body')),'회귀: 앞에 배치한 2D EGO 는 원래대로 앞에 남음',q[5].ally);
 const u=world({ally:{x:58,y:64,id:9}}),z=blink(u,2.2,2.2);ok(z.every(f=>f.ally.length===f.allyRows&&!f.left.length),'경계: 배치한 EGO 가 옆에 있을 때 점멸해도 조종 영웅의 2D 만 사라짐',{...sum(z),배치:z[3].ally});}
{const w=world(),p=w.player;w.frame();p.x=NaN;w.show={x:NaN,y:NaN};let e=null;try{for(let i=0;i<4;i++)w.frame();}catch(x){e=String(x);}ok(!e,'경계: 자리 값이 이상해도 멈추지 않음',e);}
console.log(JSON.stringify({n,fail:bad}));process.exitCode=bad?1:0;
