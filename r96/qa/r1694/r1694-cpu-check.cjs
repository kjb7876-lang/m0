/* R1694 영웅 둘레 글 정리 — CPU 검사(엔진의 진짜 글자 칸 함수 + 가짜 화면. 실제 GPU·휴대폰·자연 플레이 미검증).
 *  ① 받은 피해는 영웅 왼쪽, 회복은 오른쪽, 낙인 같은 상태 피해는 왼쪽 위. 한 점에 포개지지 않는다
 *  ② 1보다 작은 회복은 글로 띄우지 않는다(회복량은 그대로). 1 이상은 보인다
 *  ③ 연달아 맞으면 앞 숫자가 비키고, 거의 동시에 맞으면 큰 쪽이 남는다
 *  ④ 몹 쪽 숫자·이름·기술 이름은 그대로. 끄면 모두 예전대로
 *  ⑥ 커진 피해 숫자는 보스 머리 위 스킬 이름·'빈틈' 줄 아래에서 뜬다
 *  ⑤ 전투 자막은 영웅 상태 칩과 겹치면 그 아래로 내려가고, 화면 밖으로는 나가지 않는다
 *  ⑦ 회복·피해 글은 어느 순간에도 한 쪽에 하나만 보인다  ⑧ 회복 글은 영웅 기술 이름과 겹치지 않는다
 *  ⑨ 큰 숫자는 위쪽 보스 체력 줄에도 겹치지 않는다
 */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,280));},rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const label=/\n  label\(c\)\{[\s\S]*?\n  \}\n/.exec(rd('runtime-text/dist/phase1.js'))[0].trim();
function world(o={}){const mk=()=>{const s={};return {style:new Proxy(s,{get:(q,k)=>k==='setProperty'?(a,b)=>{q[a]=b;}:q[k]??'',set:(q,k,v)=>{q[k]=v;return true;}}),kids:[],className:'',textContent:'',appendChild(c){this.kids.push(c);return c;}};};
 const doc={head:mk(),body:{classList:{contains:()=>false}},getElementById:id=>o.bar&&(id==='bossbar'||id==='phase1-labels')?{offsetWidth:844,getBoundingClientRect:()=>id==='bossbar'?o.bar:o.root||{left:0,top:0,width:844}}:null,createElement:mk},root=mk();root.ownerDocument=doc;const W={};
 const c=vm.createContext({window:W,document:doc,localStorage:{getItem:()=>o.off?'off':null,setItem(){}},matchMedia:()=>({matches:!!o.calm}),console,Math,JSON,Object,WeakMap,Array,Number,String});
 vm.runInContext(`let settings={},room={id:'dist01'},player={x:300,y:300,hp:777},effects=[],ctx={commands:[]};const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));class Scene{constructor(r){this.labels=[];this.stats={};this.createLabelRoot=()=>r;} ${label}}
  let drawEffect=function(e){const t=clamp(e.age/e.life,0,1);if(e.type==='text')ctx.commands.push({kind:'text',text:String(e.text),matrix:[1,0,0,1,0,0],point:[e.x,e.y-t*32],style:{font:'bold 12px sans-serif',fillStyle:e.color,globalAlpha:1-t,textAlign:'center',shadowBlur:4,shadowColor:'#000'}});};
  let draw=function(){ctx.commands=[];for(const e of effects)drawEffect(e);const S=window.S;S.labelCursorR67=0;for(const c of ctx.commands)S.label(c);};
  window.mk=r=>{window.S=new Scene(r);window.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:window.S}}}};};window.E={get effects(){return effects},draw:()=>draw(),get cmds(){return ctx.commands}};`,c);
 W.mk(root);vm.runInContext(rd('client-source/hit-number-r1693.js'),c);const X={W,E:W.E,A:W.__STORYWORLD_HIT_NUMBER_R1693__,add:(text,q={})=>{const e={type:'text',text,x:300,y:300,age:.2,life:.75,color:'#d99b9b',...q};W.E.effects.push(e);return e;}};
 X.of=(e,age)=>{if(age!==undefined)e.age=age;W.E.draw();const v=W.S.labels[W.E.effects.indexOf(e)],s=v.style,on=!!v.className;return {on,x:on?parseFloat(s['--x'])||0:0,y:on?parseFloat(s['--y'])||0:0,o:on?+s['--o']:+s.opacity,size:parseFloat(s['--n'])||0};};return X;}
const go=(m,f)=>{try{f();}catch(e){ok(false,m+' (예외)',String(e.stack).slice(0,280));}},heal={color:'#a9f0cf'};
go('자리',()=>{const w=world(),h=w.of(w.add('-38')),g=w.of(w.add('+12',heal)),s=w.of(w.add('-24 낙인',{color:'#b89ad8'}));ok(h.x<=-14&&h.o>.9,'① 받은 피해는 왼쪽',h);ok(g.x>=14&&g.o>.6,'① 회복은 오른쪽',g);ok(s.x<=-14&&s.y<=-12,'① 상태 피해는 왼쪽 위',s);
 const far=w.of(w.add('+12',{...heal,x:320}));ok(far.x===0,'④ 영웅 자리가 아닌 회복은 그대로',far);const m=w.of(w.add('묵월',{color:'#f4f1e6',y:299.9}));ok(!m.on,'④ 기술 이름은 그대로');});
go('작은 회복',()=>{const w=world();ok(w.of(w.add('+0.4',heal)).o===0&&w.of(w.add('+0.9',heal)).o===0,'② 1보다 작은 회복은 안 보인다');ok(w.of(w.add('+1',heal)).o>.5&&w.of(w.add('+1.8',heal)).o>.5,'② 1부터는 보인다');const e=w.add('+0.3',heal);ok(e.text==='+0.3'&&w.E.cmds.length===4||w.E.effects.length===5,'② 효과 자체는 지우지 않는다');});
go('연달아',()=>{const w=world(),a=w.add('-38',{age:0});w.of(a,.3);const b=w.add('-20',{age:0});w.of(b,0);ok(w.of(a,.46).o<.05&&w.of(b,.16).o===1,'③ 뒤에 맞은 숫자가 뜨면 앞 것이 비킨다');
 const v=world(),big=v.add('-44',{age:0});v.of(big,.04);const s=v.add('-2',{age:0});v.of(s,0);ok(v.of(big,.2).o===1&&v.of(s,.16).o<.05,'③ 거의 동시면 큰 쪽이 남는다',[v.of(big,.2).o,v.of(s,.16).o]);
 const u=world(),s2=u.add('-2',{age:0});u.of(s2,.04);const b2=u.add('-44',{age:0});u.of(b2,0);ok(u.of(b2,.2).o===1&&u.of(s2,.2).o<.05,'③ 작은 것이 먼저여도 큰 쪽이 남는다');});
go('회복 줄',()=>{const w=world(),a=w.add('+5',{...heal,age:0});w.of(a,.3);const z=w.add('+0.4',{...heal,age:0});w.of(z,0);const b=w.add('+7',{...heal,age:0});w.of(b,0);ok(w.of(a,.46).o<.05&&w.of(b,.16).o===1,'③ 회복도 새 글이 뜨면 앞 것이 비킨다');});
go('한 쪽에 하나',()=>{let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let most={heal:0,hurt:0},blank=0,steps=0;
 for(let r=0;r<40;r++){const w=world(),L=[];let t=0;const plan=[...Array(7)].map((_,i)=>({at:Math.floor(rnd()*30)*.04,v:1+Math.floor(rnd()*160),k:rnd()<.6?'heal':'hurt'})).sort((a,b)=>a.at-b.at);
  for(;t<2;t+=.02){while(plan.length&&plan[0].at<=t+1e-6){const q=plan.shift(),e=w.add((q.k==='heal'?'+':'-')+q.v,{...(q.k==='heal'?heal:{}),age:0});L.push({e,k:q.k,at:t});}for(const q of L)q.e.age=t-q.at;w.E.draw();const S=w.W.S.labels,on=k=>L.filter(q=>q.k===k&&q.e.age<q.e.life&&+S[w.E.effects.indexOf(q.e)].style['--o']>.05).length;
   for(const k of ['heal','hurt']){most[k]=Math.max(most[k],on(k));if(L.some(q=>q.k===k&&q.e.age<.3)){steps++;if(!on(k))blank++;}}}}
 ok(most.heal===1&&most.hurt===1,'⑦ 어느 순간에도 회복 글 하나, 피해 글 하나만 보인다(마흔 판)',most);ok(steps>500&&blank===0,'⑦ 그렇다고 갓 들어온 글이 다 사라지지도 않는다',[steps,blank]);
 const w=world(),L=['+1.9','+119','+8'].map(x=>w.add(x,{...heal,age:0})),o=L.map(e=>w.of(e,.1).o);ok(o[1]===1&&o[0]===0&&o[2]===0,'⑦ 한꺼번에 들어온 회복은 가장 큰 것만',o);});
go('기술 이름 옆',()=>{let worst=99;for(const gap of [-.15,0,.15,.3])for(const [nm,hp] of [['묵월','+1.1'],['천묵영','+119'],['적혈무','+4.3']]){const w=world(),a=w.add(nm,{color:'#f4f1e6',age:0}),b=w.add(hp,{...heal,age:0});for(let t=.02;t<.5;t+=.04){if(t+gap<0||t<0)continue;a.age=t+Math.max(0,gap);b.age=t+Math.max(0,-gap);const v=w.of(b),P=e=>w.E.cmds[w.E.effects.indexOf(e)].point,p=P(a),q=P(b),wa=nm.length*5.5,wb=hp.length*3.2,dx=Math.abs(p[0]-q[0]-v.x)-wa-wb,dy=Math.abs(p[1]-q[1]-v.y)-11;worst=Math.min(worst,Math.max(dx,dy));}}
 ok(worst>=0,'⑧ 회복 글이 영웅 기술 이름과 겹치지 않는다',worst);});
go('보스 체력 줄',()=>{const bar={left:272,top:8,right:572,bottom:68,width:300,height:60},p={color:'#eddfbf',y:62,age:0},at=(o,q={})=>{const w=world(o),e=w.add('3565',{...p,...q}),v=w.of(e,.1);return [w.E.cmds[0].point[1]+v.y-v.size*.8,v];};
 ok(at({bar})[0]>=68,'⑨ 휴대폰 위쪽 보스 체력 줄에 겹치면 그 아래에서 뜬다',at({bar}));const free=at({})[1].y;ok(at({bar},{x:700})[1].y===free&&at({bar},{y:200})[1].y===at({},{y:200})[1].y,'⑨ 줄에서 비껴 있거나 멀리 있으면 그대로');
 ok(at({bar:{...bar,width:0,height:0,left:0,top:0,right:0,bottom:0}})[1].y===free,'⑨ 줄이 숨어 있으면 그대로');ok(at({bar:{left:272,top:46,right:572,bottom:106,width:300,height:60},root:{left:0,top:44,width:844}})[0]>=62,'⑨ 화면이 44px 내려와 있어도 자리가 맞다');
 const w=world({bar});w.W.__STORYWORLD_BOSS_STAGE_R1641__={signBox:()=>({x:300,w:50,top:70,low:104})};const e=w.add('3565',p),v=w.of(e,.1);ok(w.E.cmds[0].point[1]+v.y-v.size*.8>=104,'⑨ 체력 줄 바로 밑에 스킬 이름이 있으면 그것까지 피한다',v);});
go('보스 이름 줄',()=>{const w=world(),sign={x:300,w:50,top:180,low:214};w.W.__STORYWORLD_BOSS_STAGE_R1641__={signBox:()=>sign};const p={color:'#eddfbf',y:215,age:0};const e=w.add('6069',{...p}),a=w.of(e,.1),pt=()=>w.E.cmds[w.E.effects.indexOf(e)].point[1];
 ok(pt()+a.y-a.size*.8>=214,"⑥ 스킬 이름 줄과 겹치면 커진 숫자도 그 줄 아래에서 뜬다",[pt(),a.y,a.size]);const b=w.of(e,.4);ok(pt()+b.y-b.size*.8>=214,'⑥ 떠오르는 동안에도',[pt(),b.y]);const f=w.add('6069',{...p,x:480});ok(Math.abs(w.of(f,0).y)<1,'⑥ 옆으로 비껴 있으면 그대로');
 w.W.__STORYWORLD_BOSS_STAGE_R1641__={signBox:()=>null};ok(w.of(e,0).y===0||Math.abs(w.of(e,0).y)<1,'⑥ 이름 줄이 없으면 그대로');});
ok(/signBox:/.test(rd('client-source/boss-stage-r1641.js')),'⑥ 보스 층이 줄의 자리를 알려 준다');
go('끄기',()=>{const w=world({off:true});ok(w.of(w.add('+0.4',heal)).o>.5&&w.of(w.add('-38')).x===0,'④ 끄면 예전 그대로');});
// 자막
function beats(chips,o={}){const st={},el={style:st,textContent:'',isConnected:true,setAttribute(){},getBoundingClientRect(){const m=/calc\(-50% \+ 0px\), ([\d.]+)px|translate\(-50%,([\d.]+)px\)/.exec(st.transform||''),d=m?+(m[1]||m[2]):0,t=o.top??250;return {top:t+d,bottom:t+36+d,left:200,right:640,height:36};}};
 const g={localStorage:{getItem:()=>null,setItem(){}},document:{createElement:()=>el,body:{appendChild(){}},querySelector:()=>({getBoundingClientRect:()=>({top:o.stage||0,left:0,height:352})})},matchMedia:()=>({matches:false}),performance:{now:()=>0},console,innerHeight:390,el};g.window=g;vm.createContext(g);vm.runInContext(rd('client-source/story-canon-r106-data.js'),g);
 g.__STORYWORLD_COMBAT_HUD_R51__={inspect:()=>({last:{health:{statuses:chips.v?{bounds:chips.v}:null}}})};vm.runInContext('var time=0,started=true,loading=false,modal=null,storyScene=null,layer="STORY",player={x:0,y:0,hp:1},room={id:"ep1b07",enemies:[]};function tick(){}',g);vm.runInContext(rd('client-source/battle-beats-r450.js'),g);
 g.say=t=>g.__STORYWORLD_BATTLE_BEATS_R450__.say(t,{});g.step=k=>{for(let i=0;i<k;i++){g.time+=.1;vm.runInContext('tick()',g);}};return g;}
go('자막',()=>{const B=(l,t,r,b)=>({left:l,top:t,right:r,bottom:b}),run=(v,o)=>{const c={v},g=beats(c,o);g.step(1);g.say('시험 문장');g.step(3);return {g,c,r:g.el.getBoundingClientRect()};};
 const a=run(B(350,232,500,265));ok(a.r.top>=269&&a.r.top<275,'⑤ 칩과 겹치면 칩 바로 아래로',a.r);ok(run(null).r.top===250&&run(B(350,150,500,200)).r.top===250,'⑤ 칩이 없거나 떨어져 있으면 제자리');ok(run(B(700,232,800,265)).r.top===250,'⑤ 옆으로 비껴 있으면 제자리');
 a.c.v=null;a.g.step(3);ok(a.g.el.getBoundingClientRect().top>=269,'⑤ 같은 문장 동안은 다시 올라오지 않는다');a.g.step(90);a.g.say('다음 문장');a.g.step(3);ok(a.g.el.getBoundingClientRect().top===250,'⑤ 다음 문장은 제자리부터');
 ok(run(B(350,300,500,380),{top:320}).r.bottom<=390,'⑤ 화면 아래로 나가지 않는다');ok(run(B(350,192,500,225),{stage:44}).r.top>=273,'⑤ 화면 위 띠(44px)만큼 칩 자리를 맞춘다');});
for(const f of ['hit-number-r1693.js','battle-beats-r450.js','boss-stage-r1641.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),f+' 배포 사본이 원본과 같음');
ok(rd('../.github/workflows/pages.yml').includes('r96/qa/r1694/r1694-cpu-check.cjs'),'자동 검사에 들어 있음');
console.log(`R1694 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
