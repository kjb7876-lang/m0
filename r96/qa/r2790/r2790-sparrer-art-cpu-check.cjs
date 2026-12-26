// R2790 '검은 고리의 대련생'(사몽 S-03) 2D 그림: 밧줄로 감긴 대련생 시트(R1394 19번)가 보스 이름 '검은 고리' 에만 걸려 있었고, 옛 몸 그림 파일 이름 ring-sparrer 의 'ring' 이 이펙트 거르개에 걸려 일반 몹은 옛 그림으로 나왔다.
//  정상: 대련생도 제 시트로 / 경계: 고리·그림자 이펙트가 함께 그려져도 몸만 바꿈 / 회귀: 보스 '검은 고리' 의 표와 다른 23종의 표는 그대로, 이펙트만 있을 때는 아무것도 바꾸지 않음.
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
const T={enemies:{}};{const c={window:{__STORYWORLD_MOB_DIR_ART_R1377_DATA__:T},Object,Set,String};vm.runInNewContext(rd('client-source/samong-art-r1394-data.js'),c);ok(rd('client-source/samong-art-r1394-data.js')===rd('runtime-text/samong-art-r1394-data.js'),'실행본이 원본과 같음');
 const E=T.enemies,m=E['@samong:검은 고리의 대련생'],b=E['@samong:검은 고리'];ok(!!m,'대련생의 표가 있음');for(const k of ['walk_side','walk_up','walk_down','atk_side','atk_up','atk_down','idle_side','hit_side']){ok(/19-black-loop-sparrer/.test(m.sheets[k].path),'대련생 시트 '+k);ok(m.sheets[k].path===b.sheets[k].path&&fs.existsSync(path.join(R,'runtime-text',m.sheets[k].path)),'파일 있음 '+k);}
 ok(m.name==='검은 고리의 대련생'&&b.name==='검은 고리','이름은 저마다 제 것');ok(Object.keys(E).filter(k=>k.startsWith('@samong:')).length===25,'다른 표는 그대로(24 + 대련생)');
 const A=c.window.__STORYWORLD_SAMONG_ART_R1394__;ok(A.covers({id:'sm103:sz115-S03-6:z:1',name:'검은 고리의 대련생'}),'꼭두각시로 덮지 않음');ok(!A.covers({id:'dist04-e1',name:'검은 고리의 대련생'}),'이야기 몹은 그대로');}
const BODY=['assets/r1189/shades/ring-sparrer.webp','assets/r200/shades/ring-sparrer.webp','assets/r200/shades/sun-patrol.webp'],FX=['assets/r106/aura-ring.webp','assets/r88/shadow-soft.webp','assets/fx/shades-ring.webp'];
for(const b of BODY)for(const fx of [null,...FX]){const c=world(b,fx),e=mob();let k;for(let i=0;i<12;i++)k=draw(c,e);ok(k[0]==='assets/r1395/test/idle_side4.webp','서 있을 때 새 시트 '+b+' + '+fx+' → '+k[0]);if(fx)ok(k[1]===fx,'이펙트는 그대로 '+k[1]);}
for(const fx of FX){const c=world(null,fx),e=mob();let k;for(let i=0;i<12;i++)k=draw(c,e);ok(k.length===1&&k[0]===fx,'이펙트만 있으면 그대로 '+k);}
console.log(JSON.stringify({pass:n,fail:0}));
