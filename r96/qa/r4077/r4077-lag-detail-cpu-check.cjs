#!/usr/bin/env node
'use strict';
// R4077 '렉 원인 자세히' 표시: 가만히·싸움·보스전마다 한 장면이 어디에 쓰이는지. 가짜 시계로 정해 둔 시간을 쓰게 하고, 표시가 그 시간을 그대로 말하는지 본다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),src=fs.readFileSync(path.join(R,'client-source/perf-r150.js'),'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',m);}},near=(a,b,e=.15)=>typeof a==='number'&&Math.abs(a-b)<=e;
function el(tag){const e={tagName:tag,children:[],style:{},dataset:{},hidden:false,attrs:{},classList:{s:new Set(),toggle(c,on){on?this.s.add(c):this.s.delete(c);},contains(c){return this.s.has(c);}},setAttribute(k,v){this.attrs[k]=v;},appendChild(c){this.children.push(c);return c;},querySelectorAll(){return[];},querySelector(){return{checked:false};},innerHTML:''};return e;}
function game({stored={meter:true,detail:true},timer=true,fail=false}={}){let clock=1000;const ids={},raf=[],msgs=[],Q=[],log={begin:0,end:0,deleted:0,open:null,nested:0};
 const doc={documentElement:el('html'),hidden:false,head:el('head'),body:el('body'),createElement:el,getElementById:id=>ids[id]||null};for(const h of[doc.head,doc.body])h.appendChild=c=>{if(c.id)ids[c.id]=c;return c;};
 const gl={QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,getExtension:k=>timer&&k==='EXT_disjoint_timer_query_webgl2'?{TIME_ELAPSED_EXT:9,GPU_DISJOINT_EXT:8}:null,createQuery:()=>({ns:0,ready:false}),deleteQuery(){log.deleted++;},beginQuery(t,q){if(log.open)log.nested++;log.open=q;log.begin++;},endQuery(){log.open.ns=cost.gpu*1e6;Q.push(log.open);log.open=null;log.end++;},getQueryParameter:(q,p)=>p===1?q.ready:q.ns,getParameter:()=>false};
 const cost={tick:4,draw:5,gl:3,other:1,browser:2,gpu:7};const spend=ms=>{clock+=ms;};
 const renderer={info:{render:{calls:0}},getContext:()=>gl,render(x){renderer.info.render.calls+=100;if(x==='inner')return spend(.5);spend(cost.gl-.5);renderer.render('inner');}};
 const sb={document:doc,navigator:{webdriver:false},localStorage:{s:{'storyworld.r150.perf':JSON.stringify(stored)},getItem(k){return this.s[k]??null;},setItem(k,v){this.s[k]=v;}},performance:{now:()=>clock},requestAnimationFrame:f=>{raf.push(f);return raf.length;},toast(){},started:true,modal:null,loading:false,storyScene:null,showSettings(){},
  MessageChannel:function(){const p1={onmessage:null};this.port1=p1;this.port2={postMessage(){msgs.push(()=>p1.onmessage?.({}));}};},innerWidth:1536,innerHeight:864,player:{x:0,y:0},room:{enemies:[]},effects:[1,2,3],ticks:0,steps:1,fail};
 sb.window=sb;sb.__STORYWORLD_PHASE1__={controller:{state:{three:{renderer}}}};vm.createContext(sb);
 sb.spendTick=()=>{spend(cost.tick);if(sb.fail)throw Error('게임 오류');sb.ticks++;return'틱';};sb.spendDraw=()=>{spend(cost.draw);renderer.render('main');return'그림';};
 vm.runInContext('function tick(d){return spendTick();}function draw(){return spendDraw();}',sb);vm.runInContext(src,sb);
 // 게임 화면 고리: 성능 표시보다 뒤에 등록된다
 vm.runInContext('function frame(){try{for(let i=0;i<steps;i++)tick(1/60);draw();}catch(e){caught=(this.caught||0)+1;}requestAnimationFrame(frame);}requestAnimationFrame(frame);',sb);sb.caught=0;
 const other=()=>{spend(cost.other);sb.requestAnimationFrame(other);};sb.requestAnimationFrame(other);
 const go=(k,gap)=>{for(let i=0;i<k;i++){const s=clock,L=raf.splice(0);for(const f of L)f(clock);spend(cost.browser);for(const m of msgs.splice(0))m();for(const q of Q.splice(0))q.ready=true;clock=Math.max(clock,s+gap);}};
 return{sb,cost,go,ids,log,renderer,api:sb.__STORYWORLD_PERF_R150__,text:()=>ids.perfMeterR150?.textContent||''};}
const foe=(x,o={})=>({id:'e'+x,hp:10,x,y:0,spawnState:'active',...o});

{const g=game();g.go(60,20);const d=g.api.detail();ok(d&&d.idle&&!d.fight&&!d.boss,'몹이 없으면 가만히로 센다');const q=d.idle||{};
 ok(near(q.tick,4)&&near(q.ticks,1,.01),'셈 4ms 한 번 '+q.tick+' '+q.ticks);ok(near(q.draw,5),'모으기는 칠하기를 뺀 5ms '+q.draw);ok(near(q.gl,3),'칠하기 3ms(안에서 또 부른 것은 두 번 세지 않음) '+q.gl);ok(near(q.other,1),'나머지 고리 1ms '+q.other);ok(near(q.browser,2),'브라우저 2ms '+q.browser);ok(near(q.work,15),'모두 15ms '+q.work);ok(near(q.gpu,7),'그래픽 카드 7ms '+q.gpu);ok(near(q.gap,20),'장면 간격 20ms '+q.gap);
 ok(near(q.tick+q.draw+q.gl+q.other+q.browser,q.work,.05),'나눈 몫의 합이 한 장면과 같다');ok(q.calls===200,'칠하는 횟수는 한 장면 몫 '+q.calls);ok(g.log.begin===g.log.end&&g.log.nested===0,'그래픽 재기는 겹치지 않고 모두 닫힌다');ok(g.log.deleted>=g.log.begin-4,'다 읽은 재기는 지운다 '+g.log.deleted+'/'+g.log.begin);
 g.sb.room.enemies=[foe(3),foe(4),foe(30),foe(2,{hp:0}),foe(2,{spawnState:'hidden'})];g.sb.steps=2;g.cost.gl=9;g.cost.gpu=21;g.go(80,40);const f=g.api.detail().fight;ok(f&&near(f.gl,9)&&near(f.tick,8)&&near(f.ticks,2,.01)&&near(f.gpu,21),'싸움은 따로 센다 '+JSON.stringify(f));ok(f.foes===2,'곁의 살아 있는 몹만 센다 '+f.foes);ok(near(g.api.detail().idle.gl,3),'가만히 값은 그대로 남는다');
 g.sb.room.enemies.push(foe(5,{boss:true}));g.go(40,30);ok(g.api.detail().boss?.n>20,'보스가 곁에 있으면 보스전');
 g.sb.room.enemies=[foe(3)];g.cost.draw=5;g.go(36,40);g.cost.draw=65;g.go(24,90);g.cost.draw=5;g.go(20,40);const s=g.api.detail().slow;ok(s&&s.draw>30&&s.work>60,'싸움에서 가장 느린 때를 따로 말한다 '+JSON.stringify(s));
 g.go(120,40);const t=g.text();for(const w of ['장면/초','가만히','싸움','보스전','느린 때','셈','모으기','칠하기','브라우저','그래픽','1536×864'])ok(t.includes(w),'표시에 '+w+' 가 있다');ok(!/NaN|undefined|null/.test(t),'표시에 빈 값이 없다 '+t);}
{const g=game({timer:false});g.go(200,20);ok(g.api.detail().idle.gpu===null&&/그래픽 -/.test(g.text()),'그래픽 카드를 못 재는 브라우저에서는 - 로 적는다 '+g.text());ok(g.log.begin===0,'없는 기능은 부르지 않는다');}
{const g=game({stored:{meter:true}});g.go(200,20);ok(g.api.detail()===null&&!g.text().includes('셈'),'자세히를 안 켜면 옛 표시 그대로 '+g.text());ok(g.log.begin===0,'안 켜면 재지 않는다');const t0=g.sb.tick,r0=g.renderer.render;g.go(5,20);ok(g.sb.tick===t0&&g.renderer.render===r0&&/spendTick/.test(String(t0)),'안 켜면 게임 함수를 감싸지 않는다');
 g.api.set({detail:true});g.go(60,20);ok(near(g.api.detail()?.idle?.tick,4),'켜면 바로 잰다');ok(g.sb.tick(1/60)==='틱'&&g.sb.draw()==='그림','감싼 함수도 옛 답을 돌려준다');
 g.api.set({detail:false});const b=g.log.begin;g.go(60,20);ok(g.log.begin===b&&g.api.detail()===null,'끄면 멈춘다');g.api.set({detail:true});g.go(60,20);ok(g.api.detail().idle.n<=60&&near(g.api.detail().idle.tick,4),'다시 켜면 처음부터, 두 겹으로 감싸지 않는다');}
{const g=game();g.go(20,20);g.sb.fail=true;g.go(10,20);ok(g.sb.caught===10,'게임 오류는 그대로 지나간다 '+g.sb.caught);g.sb.fail=false;g.go(60,20);ok(near(g.api.detail().idle.draw,5,1.2),'오류 뒤에도 이어 잰다');
 const first=g.renderer.render;g.sb.__STORYWORLD_PHASE1__.controller.state.three={renderer:{...g.renderer,render(x){g.renderer.info.render.calls+=100;g.sb.spendGl2=1;}}};g.go(5,20);ok(g.api.inspect().lastError===null,'그리는 틀이 바뀌어도 탈 없음 '+g.api.inspect().lastError);g.sb.__STORYWORLD_PHASE1__=null;g.go(5,20);ok(g.api.inspect().lastError===null,'그리는 틀이 없어도 탈 없음');}
{const g=game();g.go(30,20);g.sb.started=false;const k=g.api.detail().idle.n;g.go(30,20);ok(g.api.detail().idle.n<=k+1,'창·이야기 동안은 세지 않는다');}
{const g=game();g.go(3000,20);ok(g.api.detail().idle.n<=600,'오래 켜 두어도 600 장면만 기억한다');}
// 나눠 그리기(R2091)와 화질 단계(R97): 느린 컴퓨터에서만 켜져서 클라우드로는 어떤 방식이 골라졌는지 모른다
{const g=game();const I={mode:'auto',busy:true,plan:'early',first:40,second:40,whole:20},P={scale:.85,scaleLocked:false};g.sb.__STORYWORLD_SPLIT_DRAW_R2091__={inspect:()=>({...I})};g.sb.__STORYWORLD_PERF_R97__={inspect:()=>({...P})};
 g.go(200,20);Object.assign(I,{first:120,second:120,whole:40});g.go(200,20);const t=g.text();ok(/나눠 그리기 미리 80%/.test(t),'어떤 방식으로 얼마나 나눠 그렸는지(잰 동안의 몫) '+t);ok(/화질 0\.85(?!\d)/.test(t)&&!/화질 0\.85 굳음/.test(t),'화질 단계 '+t);
 I.plan='whole';P.scale=1;P.scaleLocked=true;g.go(200,20);ok(/나눠 그리기 통째로/.test(g.text())&&/화질 1 굳음/.test(g.text()),'통째로·굳은 화질 '+g.text());I.plan='late';I.mode='off';g.go(200,20);ok(/나눠 그리기 꺼짐/.test(g.text()),'꺼짐 '+g.text());ok(!/NaN|undefined|null/.test(g.text()),'빈 값이 없다 '+g.text());}
{const g=game();g.go(200,20);ok(!/나눠 그리기|화질/.test(g.text())&&g.api.inspect().lastError===null,'그 기능이 없으면 적지 않는다 '+g.text());g.sb.__STORYWORLD_SPLIT_DRAW_R2091__={inspect(){throw Error('깨짐');}};g.sb.__STORYWORLD_PERF_R97__={};g.go(200,20);ok(/가만히/.test(g.text()),'묻다가 오류가 나도 표시는 남는다 '+g.text());}
ok(/data-r150-detail/.test(src)&&/렉 원인 자세히/.test(src),'설정에 켜는 곳이 있다');
console.log((bad?'R4077 실패 ':'R4077 통과 ')+(n-bad)+'/'+n);process.exit(bad?1:0);
