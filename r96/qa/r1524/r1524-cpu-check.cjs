'use strict';
// R1524 CPU 검사: 칠묵영 분신 7체를 그릴 때 영웅 그리기 사슬(덧씌우기 50여 개)을 분신마다 두 번(14번) 다시 부르지 않고,
//  겹마다 한 번(최대 2번)만 부른 뒤 기록된 명령을 자리만 옮겨 되풀이한다. 화면에 나가는 명령은 옛 방식(replay 끔)과 같아야 한다.
//  실제 엔진 기록기(dist/phase1.js DrawCommands)를 쓴다. GPU·실제 화면 검증 아님.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,c||x===undefined?'':JSON.stringify(x).slice(0,500));};
const SRC=fs.readFileSync(path.join(R,'client-source','hwando-ink-r945.js'),'utf8');
const P1=fs.readFileSync(path.join(R,'runtime-text','dist','phase1.js'),'utf8');
const a=P1.indexOf('const affinePoint='),b=P1.indexOf('/* Real Three objects');const DrawCommands=vm.runInNewContext(P1.slice(a,b)+';DrawCommands',{Math,Number,Error,Map,Set,Object,Array,String});
function engine({replay,lowFx=false,plainCtx=false,dpr=1.5}={}){let clock=10,calls=0;const W={},img={src:'assets/hero/walk.webp',naturalWidth:200,naturalHeight:260},cv={width:64,height:64,getContext:()=>null};
 const rec=new DrawCommands({canvas:{},makeCanvas:()=>({width:0,height:0,getContext:()=>({setTransform(){},drawImage(){}})}),measureText:null});rec.reset(dpr);rec.setTransform(dpr,0,0,dpr,0,0);
 const room={id:'r',props:[],enemies:[{id:'a',x:22,y:20,radius:.3,hp:1e6,maxHp:1e6,spawnState:'active'},{id:'b',x:23,y:21,radius:.3,hp:1e6,maxHp:1e6,spawnState:'active'}]};
 const g={window:W,localStorage:{getItem:()=>null,setItem(){}},console,Math:Object.create(Math),JSON,Set,Map,WeakMap,WeakSet,Array,Object,String,Number,Error,Promise,get time(){return clock;},TILE:32,zoom:1,N:40,room,zone:'z',settings:{lowFx},effects:[],started:true,modal:false,loading:false,
  player:{x:20,y:20,hp:100,hero:'hwando',direction:'right',attackCD:0,specialCD:0,attackAnim:0},project:(x,y)=>({x:(x-y)*32+400,y:(x+y)*16}),actorHeight:()=>60,liveEnemies:()=>room.enemies,damageable3:()=>true,blocked:()=>false,clearLine:()=>true,attackPower:()=>1,hitEnemy:()=>true,floatText(){},nearestEnemy:()=>room.enemies[0],storyAim22:()=>0,fx(){},drawEffect(){},tick(){},enterRegion:async()=>true,sound(){},basicAttack(){g.player.attackCD=.4;},special(){},readyImage:()=>null,ensureImages:()=>Promise.resolve(),ctx:rec};
 // 영웅 그리기 흉내: 그림자(그라데이션 채움)·자르기·몸 그림·글자 — 기록기 명령 종류를 모두 쓴다
 g.drawHero=function(){calls++;const p=g.player,q=g.project(p.x,p.y),C=g.ctx;C.scope({id:'hero:2',kind:'hero',x:p.x,y:p.y,renderHeight:0},()=>{C.save();const gr=C.createRadialGradient(q.x,q.y,0,q.x,q.y,20);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');C.fillStyle=gr;C.beginPath();C.ellipse(q.x,q.y,20,8,0,0,Math.PI*2);C.fill();C.restore();
   C.save();C.beginPath();C.rect(q.x-30,q.y-70,60,75);C.clip();C.drawImage(img,q.x-25,q.y-60,50,60);C.restore();C.save();C.fillStyle='#fff';C.fillText('x',q.x,q.y-70);C.restore();});
  C.scope({id:'aura',kind:'effect',x:p.x,y:p.y},()=>{C.save();C.globalAlpha*=.4;C.drawImage(img,10,10,50,50,q.x-20,q.y-20,40,40);C.restore();});};
 if(plainCtx){const o={filter:'none',globalAlpha:1,save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(){},beginPath(){},rect(){},clip(){},ellipse(){},fill(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),scope:(w,f)=>f()};g.ctx=o;}
 vm.createContext(g);vm.runInContext(SRC,g,{filename:'hwando-ink-r945.js'});const api=W.__STORYWORLD_HWANDO_INK_R945__;api.replay?.(replay!==false);
 const adv=dt=>{clock+=dt;g.player.attackCD=Math.max(0,g.player.attackCD-dt);g.tick(dt);};
 return {g,api,rec,adv,calls:()=>calls,reset(){calls=0;if(!plainCtx){rec.reset(dpr);rec.setTransform(dpr,0,0,dpr,0,0);}},summon(){g.Math.random=()=>.5;api.force('clones');g.basicAttack();for(let i=0;i<20;i++)adv(.033);}};}
const round=v=>typeof v==='number'?Math.round(v*1e4)/1e4:Array.isArray(v)?v.map(round):v&&typeof v==='object'&&!v.naturalWidth?Object.fromEntries(Object.entries(v).filter(([k,x])=>typeof x!=='function').map(([k,x])=>[k,round(x)])):v&&v.src||v;
// 그라데이션은 (행렬 × 중심)이 화면 자리다. 되풀이한 명령은 행렬만, 옛 방식은 중심 값만 옮기므로 화면 자리로 바꿔 견준다.
const grad=v=>{if(!v||typeof v!=='object'||!v.matrix)return v;const [a,b,c,d,e,f]=v.matrix,at=(x,y)=>[a*x+c*y+e,b*x+d*y+f];return {kind:v.kind,stops:v.stops,from:at(v.args[0],v.args[1]),r0:v.args[2],to:at(v.args[3],v.args[4]),r1:v.args[5],lin:[a,b,c,d]};};
const sorted=E=>E.rec.commands.map(c=>round({...c,image:c.image?.src,style:{...c.style,fillStyle:grad(c.style.fillStyle)}}));
{ const N=engine({replay:true}),O=engine({replay:false});N.summon();O.summon();N.reset();O.reset();N.g.drawHero();O.g.drawHero();
 ok(N.api.inspect().clones.length===7&&O.api.inspect().clones.length===7,'분신 7체(두 방식)');
 ok(O.calls()===15,'옛 방식은 영웅 그리기 15번(비교 기준)',O.calls());
 ok(N.calls()<=3,'새 방식은 영웅 1 + 겹마다 1 = 최대 3번',N.calls());
 const A=sorted(N),B=sorted(O);ok(A.length===B.length&&A.length===15*4,'명령 수가 같음',[A.length,B.length]);
 const d=A.findIndex((c,i)=>JSON.stringify(c)!==JSON.stringify(B[i]));ok(d<0,'명령 하나하나(자리·그라데이션·자르기·글자·투명도·필터·키·순서·주인 좌표)가 옛 방식과 같음',d<0?0:[d,A[d],B[d]]);
 ok(new Set(N.rec.commands.map(c=>c.key)).size===N.rec.commands.length,'명령 키가 겹치지 않음(그림 줄 재사용 규칙)');
 ok(N.rec.commands.slice(4).filter(c=>c.owner.kind==='hero').every(c=>c.owner.r945Clone===true&&c.owner.r350===true),'분신 표지(r945Clone·r350)가 되풀이한 명령에도 있음');
 ok(N.rec.commands.every((c,i)=>c.order===i),'그리는 순서 번호가 이어짐');
 ok(N.api.inspect().errors===0,'오류 0',N.api.inspect().lastError);
 N.reset();N.g.player.x=25;N.g.drawHero();ok(N.rec.commands.length>4,'다음 프레임에도 그림(자리가 바뀌어도)');}
{ // 기록 원본을 나눠 쓰지 않음: 한 명령의 점을 뒤에서 고쳐도(접지·흔들림 덧씌우기) 다른 분신이 따라 바뀌지 않는다
 const N=engine({replay:true});N.summon();N.reset();N.g.drawHero();const im=N.rec.commands.filter(c=>c.kind==='image'&&c.owner.kind==='hero'),q=JSON.stringify(im.at(-1).points);im[1].points[0][0]+=99;im[1].sourceRect[3]=1;im[1].style.globalAlpha=0;ok(JSON.stringify(im.at(-1).points)===q&&im.at(-1).sourceRect[3]===260&&im.at(-1).style.globalAlpha>0,'명령끼리 점·원본 칸·모양 값을 나눠 쓰지 않음');}
{ const N=engine({replay:true,lowFx:true});N.summon();N.reset();N.g.drawHero();ok(N.calls()===2&&N.rec.commands.length===8*4,'저사양: 그림자 겹 없이 한 번만 더 부름',[N.calls(),N.rec.commands.length]);}
{ const N=engine({replay:true,plainCtx:true});N.summon();N.reset();N.g.drawHero();ok(N.calls()===15&&N.api.inspect().errors===0,'기록기가 아닌 일반 캔버스(Legacy)는 옛 방식 그대로',N.calls());}
{ const N=engine({replay:true});N.reset();N.g.drawHero();ok(N.calls()===1&&N.rec.commands.length===4,'분신이 없으면 영웅만 한 번');}
console.log(`${n-bad}/${n} R1524 checks passed`);process.exitCode=bad?1:0;
