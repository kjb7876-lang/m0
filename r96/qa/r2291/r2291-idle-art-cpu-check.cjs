// R2291c 옛 그림 파일 이름에 'blood'·'shadow' 가 든 몹(되살아난 수호기사의 …_bloodied.webp, 백은 없는 그림자의 silverless_shadow.webp)은 이펙트 거르개(FX)에 몸이 걸려,
//  서 있을 때만 새 원화로 안 바뀌고 옛 그림(다른 인물)이 나왔다.
//  정상: 그런 몹도 서기·맞기에 새 시트 / 경계: 몸보다 큰 진짜 피·그림자 이펙트가 함께 그려져도 몸을 바꾸고 이펙트는 그대로 / 회귀: 이펙트만 있을 때는 아무것도 바꾸지 않음, 보통 이름 몹은 그대로.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'../..');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const src=rd('client-source/mob-dir-art-r1377.js');ok(src===rd('runtime-text/mob-dir-art-r1377.js'),'실행본이 원본과 같음');
const SH=(k,nn)=>({path:'assets/r1395/test/'+k+nn+'.webp',n:nn,feet:Array(nn).fill(488)});
const D=b=>({cell:512,foot:488,cx:256,vis:340,full:1,idle:b?[{path:b,rect:[0,0,200,400],body:300,bbox:[0,0,200,350]}]:[],block:[],sheets:{walk_side:SH('walk_side',6),walk_up:SH('walk_up',4),walk_down:SH('walk_down',4),atk_side:SH('atk_side',6),atk_up:SH('atk_up',6),atk_down:SH('atk_down',6),idle_side:SH('idle_side',4),hit_side:SH('hit_side',3)}});
function world(body,fx){const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);ctx.__STORYWORLD_ENEMY_FACE_R444__={left:()=>false};ctx.BODY=body;ctx.FXP=fx;
 vm.runInContext(`var time=0,room={id:'tz00',enemies:[]},player={x:3,y:3},ctx={commands:[]};
  function addImage(p){}function readyImage(p){const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:'http://x/m0/'+p,naturalWidth:/r1395/.test(p)?512*n:200,naturalHeight:/r1395/.test(p)?512:400}};}
  function project(x,y){return {x:100+(x-3)*10,y:200+(y-3)*5};}
  function push(p,h,w,P){const top=P.y-h*.95,L=P.x-w/2;ctx.commands.push({kind:'image',owner:{kind:'enemy'},image:{src:'http://x/m0/'+p},imageSize:[200,400],sourcePath:p,sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[L,top],[L+w,top],[L+w,top+h],[L,top+h]]});}
  function drawEnemy(e){const P=project(e.x,e.y);if(BODY)push(BODY,100,50,P);if(FXP)push(FXP,160,160,P);}`,ctx);
 vm.runInContext(rd('client-source/move-dir-r974-data.js'),ctx);vm.runInContext(rd('client-source/move-dir-r974.js'),ctx);ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__={enemies:{tz:D(body)}};vm.runInContext(src,ctx);return ctx;}
const run=(c,s)=>vm.runInContext(s,c),draw=(c,e)=>{run(c,'time+=1/30;ctx.commands.length=0');c.drawEnemy(e);return run(c,'ctx.commands').map(k=>k.sourcePath);};
const mob=()=>({id:'tz#1',nativeId:'tz',name:'시험 몹',x:3,y:3,hp:100,maxHp:100,hitTimer:0,state:'idle'});
const BODY=['assets/episode1b/generated-v31342-rc39/zombie_guardian_knight_bloodied.webp','assets/episode1a/generated-v31342-rc39/goat_head_demon_mob_bloodied.webp','assets/episode1a/generated-v31342-rc39/gargoyle_mob_bloodied.webp',
 'assets/cult-v3123/generated-v31342-rc39/blindfold_modern_cultist_bloodied.webp','assets/cult-v3123/generated-v31342-rc39/earcovered_modern_cultist_bloodied.webp','assets/hando-v3123/silverless_shadow.webp','assets/episode1a/corrupted_guardian.webp'];
const FX=['assets/r101/blood-pool.webp','assets/fx/blood_splash_01.webp','assets/r88/shadow-soft.webp','assets/r106/aura-ring.webp','assets/generated/enemy_blood_burst.webp'];
for(const b of BODY){
 for(const fx of [null,...FX]){const c=world(b,fx),e=mob();let k;for(let i=0;i<12;i++)k=draw(c,e);ok(k[0]==='assets/r1395/test/idle_side4.webp','서 있을 때 새 시트 '+b+' + '+fx+' → '+k[0]);if(fx)ok(k[1]===fx,'이펙트는 그대로 '+k[1]);
  e.hitTimer=.1;k=draw(c,e);ok(k[0]==='assets/r1395/test/hit_side3.webp','맞을 때 새 시트 '+k[0]);}}
for(const fx of FX){const c=world(null,fx),e=mob();let k;for(let i=0;i<12;i++)k=draw(c,e);ok(k.length===1&&k[0]===fx,'이펙트만 있으면 그대로 '+k);}
console.log(JSON.stringify({pass:n,fail:0}));
