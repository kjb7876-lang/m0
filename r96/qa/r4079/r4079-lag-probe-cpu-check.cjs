#!/usr/bin/env node
'use strict';
// R4079 '렉 원인 찾기': 싸우는 동안 화면의 한 부분씩 뺐다 넣었다 하며 그 컴퓨터에서 무엇이 시간을 먹는지 재는 단추(client-source/perf-r150.js). CPU 검사(화면 검증 아님, 실제 PC 미검증).
//  가짜 컴퓨터에 부분마다 값을 정해 두고, 결과가 그 값을 그대로 말하는지, 끝나거나 끊겨도 뺀 것이 모두 돌아오는지 본다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),src=fs.readFileSync(process.env.SRC||path.join(R,'client-source/perf-r150.js'),'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('실패:',String(m).slice(0,700));}},near=(a,b,e)=>typeof a==='number'&&Math.abs(a-b)<=e;
function el(tag){const e={tagName:tag,children:[],style:{},dataset:{},hidden:false,attrs:{},classList:{s:new Set(),add(c){this.s.add(c);},remove(c){this.s.delete(c);},toggle(c,on){on?this.s.add(c):this.s.delete(c);},contains(c){return this.s.has(c);}},setAttribute(k,v){this.attrs[k]=v;},appendChild(c){this.children.push(c);return c;},querySelectorAll(){return[];},querySelector(){return{checked:false};},innerHTML:''};return e;}
// vsync: 화면 박자(0 이면 끝나는 대로), noise: 흔들림
function game({stored={},gpu=true,vsync=0,noise=0,three=true,lod=true}={}){const thin={paused:false,fat:4,log:[]};let clock=1000,seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5;};const ids={},raf=[],msgs=[],Q=[],toasts=[],log={sizes:[],mode:[],adapt:[],drawn:{2:0,4:0,8:0}};
 const doc={documentElement:el('html'),hidden:false,head:el('head'),body:el('body'),createElement:el,getElementById:id=>ids[id]||null};for(const h of[doc.head,doc.body])h.appendChild=c=>{if(c.id)ids[c.id]=c;return c;};const html=doc.documentElement.classList;
 const cost={tick:4,draw:6,floor:3,body:5,over:7,veil:6,hud:2,pix:4,other:1,split:0};let card=0;const spend=ms=>{clock+=ms*(1+noise*rnd());};
 const gl={QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,getExtension:k=>gpu&&k==='EXT_disjoint_timer_query_webgl2'?{TIME_ELAPSED_EXT:9,GPU_DISJOINT_EXT:8}:null,createQuery:()=>({ns:0,ready:false}),deleteQuery(){},beginQuery(t,q){gl.q=q;gl.from=card;},endQuery(){gl.q.ns=(card-gl.from)*1e6;Q.push(gl.q);},getQueryParameter:(q,p)=>p===1?q.ready:q.ns,getParameter:()=>false};
 const scene={name:'본 장면'},other={name:'따로'},renderer={info:{render:{calls:0}},getContext:()=>gl,render(s,c){renderer.info.render.calls+=10;if(s!==scene)return;const m=c.layers.mask;log.drawn[m]++;const v=m===2?cost.floor:m===4?cost.body+(thin.paused?thin.fat:0):cost.over;card+=v+cost.pix*ratio*ratio/3;spend(v);}};let ratio=1;
 const T={scene,renderer,render(f){ratio=f.viewport.dpr;if(log.sizes.at(-1)!==ratio)log.sizes.push(ratio);T.renderer.render(other,{layers:{mask:2}});for(const mask of [2,4,8])T.renderer.render(scene,{layers:{mask}});spend(cost.pix*ratio*ratio);}};
 const split={mode:'auto',set(m){split.mode=m;log.mode.push(m);return split;},inspect:()=>({mode:split.mode,plan:'late',first:1,second:1,whole:1})};
 const sb={document:doc,navigator:{webdriver:false,clipboard:{writeText(t){sb.copied=t;return Promise.resolve();}}},localStorage:{s:{'storyworld.r150.perf':JSON.stringify(stored)},getItem(k){return this.s[k]??null;},setItem(k,v){this.s[k]=v;}},performance:{now:()=>clock},requestAnimationFrame:f=>{raf.push(f);return raf.length;},toast(t){toasts.push(t);},started:true,modal:null,loading:false,storyScene:null,showSettings(){},Promise,
  MessageChannel:function(){const p1={onmessage:null};this.port1=p1;this.port2={postMessage(){msgs.push(()=>p1.onmessage?.({}));}};},innerWidth:1536,innerHeight:864,player:{x:0,y:0},room:{enemies:[{id:'a',hp:10,x:2,y:0,spawnState:'active'}]},effects:[],ticks:0,boom:false};
 sb.window=sb;if(three)sb.__STORYWORLD_PHASE1__={controller:{state:{three:T}}};sb.__STORYWORLD_SPLIT_DRAW_R2091__={set:split.set,inspect:split.inspect};sb.__STORYWORLD_PERF_R97__={inspect:()=>({scale:1,scaleLocked:false}),setAdaptive(v){log.adapt.push(v);}};if(lod)sb.__STORYWORLD_BODY_LOD_R4080__={pause(v){thin.paused=!!v;thin.log.push(!!v);},inspect:()=>({on:true})};vm.createContext(sb);
 sb.spendTick=()=>{spend(cost.tick);sb.ticks++;};sb.spendDraw=()=>{if(sb.boom)throw Error('그리기 오류');spend(cost.draw+(split.mode==='off'?0:cost.split));if(three)T.render({viewport:{width:1536,height:864,dpr:1},settings:{lowFx:false}});};
 vm.runInContext('function tick(d){return spendTick();}function draw(){return spendDraw();}',sb);vm.runInContext(src,sb);
 vm.runInContext('function frame(){try{tick(1/60);draw();}catch(e){caught++;}requestAnimationFrame(frame);}var caught=0;requestAnimationFrame(frame);',sb);const oth=()=>{spend(cost.other);sb.requestAnimationFrame(oth);};sb.requestAnimationFrame(oth);
 const go=k=>{for(let i=0;i<k;i++){const s=clock,L=raf.splice(0);for(const f of L)f(clock);spend((html.contains('swCutVeilR4079')?0:cost.veil)+(html.contains('swCutHudR4079')?0:cost.hud));for(const m of msgs.splice(0))m();for(const q of Q.splice(0))q.ready=true;if(vsync)clock=s+Math.ceil((clock-s)/vsync-1e-9)*vsync;else clock+=.01;}};
 const api=sb.__STORYWORLD_PERF_R150__,clean=()=>!html.contains('swCutVeilR4079')&&!html.contains('swCutHudR4079')&&split.mode==='auto'&&!thin.paused;
 const finish=(max=4000)=>{for(let i=0;i<max;i+=10){go(10);if(!api.probe().running)return i+10;}return 0;};
 return{sb,cost,thin,go,finish,ids,log,api,html,split,toasts,clean,T,text:()=>ids.perfMeterR150?.textContent||''};}
const row=(g,k)=>g.api.probe().result?.rows.find(r=>r.key===k)||{};

// ── 정상: 정해 둔 값을 그대로 말한다
{const g=game();ok(typeof g.api.probe==='function','단추가 부르는 함수가 있다');if(typeof g.api.probe!=='function'){console.log('R4079 실패 0/'+n);process.exit(1);}
 ok(g.api.probe().running===false&&g.api.probe().result===null,'처음에는 쉬고 있다');g.go(30);g.api.probe({start:true});ok(g.api.probe().running===true,'시작');const k=g.finish();ok(k>0,'끝이 난다 '+k);ok(k<=1500,'초당 30장에서 50초 안에 끝난다 '+k);
 const res=g.api.probe().result;const whole=Object.values(g.cost).reduce((a,b)=>a+b,0);ok(res&&near(res.gap,whole,.6),'지금 한 장면 '+whole+'ms '+res?.gap);
 for(const [key,v] of [['veil',6],['hud',2],['floor',3],['body',5],['over',7],['half',3]])ok(near(row(g,key).gap,v,.5),`${key} 를 빼면 ${v}ms 줄어든다 `+JSON.stringify(row(g,key)));
 ok(near(row(g,'split').gap,0,.4),'나눠 그리기는 이득이 없다고 말한다 '+JSON.stringify(row(g,'split')));ok(res.rows.every(r=>r.n>=4),'부분마다 네 번 넘게 견준다');ok(res.rows.every(r=>r.err>=0&&r.err<.6),'흔들림도 적는다');
 ok(res.rows.every((r,i)=>!i||res.rows[i-1].gap>=r.gap),'큰 것부터 적는다 '+res.rows.map(r=>r.key));ok(near(row(g,'over').gpu,7+4/3,1.2),'그래픽 카드가 줄어든 몫도 적는다 '+row(g,'over').gpu);
 ok(g.clean(),'끝나면 뺀 것이 모두 돌아온다 '+[...g.html.s]+' '+JSON.stringify(g.split.mode)+' '+JSON.stringify(g.log.mode));ok(g.log.sizes.at(-1)===1,'해상도도 돌아온다');g.go(30);const d0={...g.log.drawn};g.go(10);ok([2,4,8].every(m=>g.log.drawn[m]-d0[m]===10),'끝난 뒤에는 모두 칠한다');ok(g.log.adapt[0]===false&&g.log.adapt.at(-1)===true,'재는 동안 화질 자동 조절을 멈췄다가 다시 켠다 '+g.log.adapt);
 g.go(130);const t=g.text();ok(/렉 원인 찾기 끝/.test(t)&&/이펙트/.test(t)&&/1536×864/.test(t),'결과가 화면에 남는다 '+t);ok(!/NaN|undefined|null|Infinity/.test(t),'빈 값이 없다 '+t);ok(g.toasts.some(x=>/끝/.test(x)),'끝났다고 알려 준다');ok(/이펙트/.test(g.sb.localStorage.s['storyworld.r4079.result']||''),'결과를 남겨 둔다');}
// ── R4080 면 줄인 몸: 껐을 때 늘어나는 시간으로 그 컴퓨터의 이득을 말한다
{const g=game();g.go(30);g.api.probe({start:true});g.finish();ok(near(row(g,'lod').gap,-4,.5),'면 줄이기를 끄면 4ms 늘어난다 '+JSON.stringify(row(g,'lod')));ok(/몸 면 줄이기 빼면 \+(3\.[5-9]|4\.[0-5])ms/.test(g.text()),'늘어난다고 적는다 '+g.text());ok(g.thin.log.filter(v=>v).length>=5&&g.thin.log.at(-1)===false&&g.clean(),'끝나면 다시 켜 둔다 '+g.thin.log);}
{const g=game({lod:false});g.go(30);g.api.probe({start:true});ok(g.finish()>0&&near(row(g,'lod').gap,0,.4),'면 줄이기가 없어도 끝난다');}
// ── 60Hz 화면에서 계단으로 떨어져도 평균으로 찾아낸다
{const g=game({vsync:1000/60,noise:.35});Object.assign(g.cost,{tick:3,draw:4,floor:1,body:1.5,over:4,veil:4,hud:.3,pix:.5,other:.2});g.go(30);g.api.probe({start:true});ok(g.finish(6000)>0,'계단 화면에서도 끝난다');ok(['veil','over'].includes(g.api.probe().result.rows[0].key)&&['veil','over'].includes(g.api.probe().result.rows[1].key),'가장 큰 둘을 앞에 적는다 '+g.api.probe().result.rows.map(r=>r.key+' '+r.gap.toFixed(1)));}
// ── 싸울 때만 잰다
{const g=game();g.sb.room.enemies=[];g.go(30);g.api.probe({start:true});g.go(400);const p=g.api.probe();ok(p.running&&p.done===0&&g.clean(),'몹이 없으면 기다리고 아무것도 빼지 않는다 '+JSON.stringify(p));ok(/싸우/.test(g.text()),'싸우라고 알려 준다 '+g.text());g.sb.room.enemies=[{hp:5,x:3,y:0}];g.go(20);ok(g.api.probe().done>=0&&g.finish()>0,'몹이 오면 이어서 끝낸다');}
// ── 창·이야기·숨김: 바로 되돌리고, 돌아오면 그 칸부터 다시
for(const [name,on,off] of [['창',g=>{g.sb.modal={};},g=>{g.sb.modal=null;}],['이야기',g=>{g.sb.storyScene={};},g=>{g.sb.storyScene=null;}],['숨김',g=>{g.sb.document.hidden=true;},g=>{g.sb.document.hidden=false;}]]){const g=game();g.go(30);g.api.probe({start:true});let hit=0;for(let i=0;i<200&&hit<3;i++){g.go(7);if(!g.clean()){on(g);g.go(2);hit++;ok(g.clean(),name+'이 뜨면 뺀 것을 바로 되돌린다');g.go(20);off(g);}}ok(hit===3,name+' 시험이 실제로 끊어 보았다 '+hit);ok(g.finish()>0&&g.clean()&&near(row(g,'veil').gap,6,.6),name+' 뒤에도 값이 맞다 '+JSON.stringify(row(g,'veil')));}
// ── 멈추기, 두 번 시작, 오류
{const g=game();g.go(30);g.api.probe({start:true});for(let i=0;i<100&&g.clean();i++)g.go(3);ok(!g.clean(),'빼는 중');g.api.probe({start:false});ok(g.clean()&&!g.api.probe().running&&g.log.adapt.at(-1)===true,'멈추면 바로 되돌린다');g.go(5);ok(g.log.sizes.at(-1)===1,'해상도도');}
{const g=game();g.go(30);const r0=g.T.renderer.render;g.api.probe({start:true});g.go(40);g.api.probe({start:true});ok(g.finish()>0&&near(g.api.probe().result.gap,38,.6),'도중에 또 눌러도 겹쳐 감싸지 않는다');const r1=g.T.renderer.render,r2=g.T.render;g.api.probe({start:true});g.finish();ok(g.T.renderer.render===r1&&g.T.render===r2,'두 번째에도 새로 감싸지 않는다');void r0;}
{const g=game();g.go(30);g.api.probe({start:true});g.go(100);g.sb.boom=true;g.go(30);ok(g.sb.caught===30,'게임 오류는 그대로 지나간다 '+g.sb.caught);g.sb.boom=false;ok(g.finish()>0&&g.clean(),'오류 뒤에도 끝나고 되돌린다');}
{const g=game({three:false});g.go(30);g.api.probe({start:true});ok(g.finish()>0&&g.clean()&&g.api.inspect().lastError===null,'3D 그리기 틀이 없어도 끝난다 '+g.api.inspect().lastError);}
{const g=game({gpu:false});g.go(30);g.api.probe({start:true});g.finish();ok(row(g,'veil').gpu===null&&!/NaN|undefined|null/.test(g.text()),'그래픽 카드를 못 재면 그 칸은 비운다 '+g.text());}
// ── 표시를 꺼 둔 채 눌러도 되고, 끝나면 표시 설정은 그대로, 도중에 표시를 끄면 함께 멈춘다
{const g=game({stored:{meter:false}});g.go(30);g.api.probe({start:true});g.go(60);ok(/렉 원인 찾기/.test(g.text())&&!g.ids.perfMeterR150.hidden,'재는 동안은 표시가 보인다');ok(g.finish()>0&&g.api.inspect().prefs.meter===false,'끝나면 표시 설정은 원래대로');ok(!g.ids.perfMeterR150.hidden&&/렉 원인 찾기 끝/.test(g.text()),'결과는 보인다');ok(!/"meter":true/.test(g.sb.localStorage.s['storyworld.r150.perf']),'저장된 설정도 그대로');}
{const g=game({stored:{meter:true}});g.go(30);g.api.probe({start:true});for(let i=0;i<100&&g.clean();i++)g.go(3);g.api.set({meter:false});ok(g.clean()&&!g.api.probe().running,'도중에 표시를 끄면 멈추고 되돌린다');ok(g.api.inspect().prefs.meter===false,'끈 대로 남는다');}
// ── 안 누르면 아무 일도 없다
{const g=game({stored:{meter:true}});const r=g.T.renderer.render,q=g.T.render,t=g.sb.tick;g.go(300);ok(g.T.renderer.render===r&&g.T.render===q&&g.sb.tick===t&&!g.log.adapt.length&&!g.log.mode.length,'안 누르면 감싸지도 바꾸지도 않는다');ok(!/렉 원인/.test(g.text()),'표시도 그대로 '+g.text());}
{const g=game();const before=g.sb.ticks;g.go(30);g.api.probe({start:true});const k=g.finish();ok(g.sb.ticks-before===30+k,'재는 동안 게임 셈은 하나도 빼지 않는다');}
// ── R4082 어디서 쟀는지 함께 적고, 화면 글의 말투를 맞춘다
{const g=game();g.sb.room.id='dist06';g.sb.regionById={dist06:{title:'검은 늪'}};g.go(30);g.api.probe({start:true});g.finish();const t=g.text();ok(/검은 늪 dist06 · 창 1536×864/.test(t),'결과에 지역 이름을 적는다 '+t);ok(/검은 늪 dist06/.test(g.sb.localStorage.s['storyworld.r4079.result']||''),'남겨 둔 결과에도 적는다');
 g.sb.room={id:'samong:x',enemies:[]};g.go(200);ok(/검은 늪 dist06/.test(g.text())&&!/samong/.test(g.text()),'끝난 뒤 다른 곳으로 가도 잰 곳의 이름이 남는다 '+g.text());}
{const g=game();g.sb.room.id='없는지역';g.go(30);g.api.probe({start:true});g.finish();ok(/\n 없는지역 · 창/.test(g.text())&&!/NaN|undefined|null/.test(g.text()),'이름표가 없으면 지역 번호만 적는다 '+g.text());}
{const g=game();g.go(30);g.api.probe({start:true});g.finish();ok(/\n 창 1536×864/.test(g.text())&&!/undefined/.test(g.text()),'지역을 모르면 비운다 '+g.text());}
{const g=game();g.sb.room.enemies=[];g.go(30);g.api.probe({start:true});g.go(200);ok(!/(?:어요|아요|재요|해요|돼요)/.test(g.text()),'기다리는 글의 말투가 섞이지 않는다 '+g.text());}
ok(!/['>][^'<]*(?:어요|아요|재요|해요|돼요)[.' ]/.test(src.replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'')),'느려서 껐다는 알림과 복사 단추도 같은 말투');
ok(/data-r150-probe/.test(src)&&/렉 원인 찾기/.test(src)&&/data-r150-copy/.test(src),'설정에 단추와 결과 복사가 있다');
console.log((bad?'R4079 실패 ':'R4079 통과 ')+(n-bad)+'/'+n);process.exit(bad?1:0);
