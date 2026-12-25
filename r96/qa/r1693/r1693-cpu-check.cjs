/* R1693 피해 숫자 — CPU 검사(엔진의 진짜 글자 칸 함수 + 가짜 화면. 실제 GPU·휴대폰·자연 플레이 미검증).
 *  ① 내가 준 피해는 크게, 센 한 방은 더 크게 금빛, 치명은 가장 크게. 받은 피해는 조금만
 *  ② 튀어 올랐다가 제 크기로 돌아오고, 처음 .3초는 또렷하다. 모션 줄이기는 튐·흩어짐이 없다
 *  ③ 상태 이름·적 이름·안내 글은 그대로이고, 숫자가 쓰던 칸을 다른 글이 물려받으면 옷이 벗겨진다
 *  ④ 값·숫자 개수·자리는 그대로. 많으면 작게
 */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,280));},rd=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
const src=rd(path.join(R,'client-source/hit-number-r1693.js')),phase=rd(path.join(R,'runtime-text/dist/phase1.js')),label=/\n  label\(c\)\{[\s\S]*?\n  \}\n/.exec(phase)[0].trim();
function world(o={}){const mk=()=>{const s={};return {style:new Proxy(s,{get:(q,k)=>k==='setProperty'?(a,b)=>{q[a]=b;}:q[k]??'',set:(q,k,v)=>{q[k]=v;return true;}}),kids:[],className:'',textContent:'',appendChild(c){this.kids.push(c);return c;},ownerDocument:null};};
 const doc={head:mk(),body:{classList:{contains:()=>!!o.phone}},getElementById:()=>null,createElement:mk};const root=mk();root.ownerDocument=doc;const W={};
 const c=vm.createContext({window:W,document:doc,localStorage:{getItem:()=>o.off?'off':null,setItem(){}},matchMedia:()=>({matches:false}),console,Math,JSON,Object,WeakMap,Array,Number,String});
 vm.runInContext(`let settings={reducedMotion:${!!o.calm}},room={id:'dist01'},effects=[],time=0,ctx={commands:[]},boost=1;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  class Scene{constructor(r){this.labels=[];this.stats={};this.createLabelRoot=()=>r;} ${label}}
  let drawEffect=function(e){const t=clamp(e.age/e.life,0,1);if(e.type==='text')ctx.commands.push({kind:'text',text:e.text,matrix:[1,0,0,1,0,0],point:[e.x,e.y-t*32],style:{font:'bold 12px sans-serif',fillStyle:e.color,globalAlpha:(1-t)*boost,textAlign:'center',shadowBlur:4,shadowColor:'#000'}});};
  let draw=function(){ctx.commands=[];for(const e of effects)drawEffect(e);const S=window.S;S.labelCursorR67=0;for(const c of ctx.commands)S.label(c);};
  window.mk=r=>{window.S=new Scene(r);window.__STORYWORLD_PHASE1__={controller:{state:{three:{commands:window.S}}}};};window.E={get effects(){return effects},set effects(v){effects=v},draw:()=>draw(),get cmds(){return ctx.commands},set boost(v){boost=v},set room(v){room=v}};`,c);
 W.mk(root);if(src)vm.runInContext(src,c);const X={W,E:W.E,A:W.__STORYWORLD_HIT_NUMBER_R1693__,nodes:()=>W.S.labels,add:(text,q={})=>{const e={type:'text',text,x:100,y:100,age:.2,life:.75,color:'#eddfbf',...q};W.E.effects.push(e);return e;}};
 X.of=(e,age)=>{if(age!==undefined)e.age=age;W.E.draw();const i=W.E.effects.indexOf(e),v=X.nodes()[i];return {node:v,cls:v.className,size:parseFloat(v.style['--n'])||0,x:parseFloat(v.style['--x'])||0,y:parseFloat(v.style['--y'])||0,s:+v.style['--s']||0,o:+v.style['--o']||0};};return X;}
const go=(m,f)=>{try{f();}catch(e){ok(false,m+' (예외)',String(e.stack).slice(0,280));}};
go('갈래',()=>{const K=world().A.kindOf;ok(K('439')==='hit'&&K('1,204','#EDDFBF')==='hit','① 숫자는 내가 준 피해');ok(K('-22')==='hurt'&&K('치명 88')==='crit','① 받은 피해와 치명');ok([['24 낙인'],['-24 낙인'],['+12'],['보랏빛 알집지기'],[''],[null],['빈틈'],['12','#88ffaa']].every(a=>K(...a)===null),'③ 상태·이름·회복·다른 색 숫자는 갈래 없음');});
go('크기',()=>{const w=world();for(let i=0;i<6;i++)w.add(String(100+i),{x:i*50});const a=w.of(w.E.effects[5]);ok(/^n93$/.test(a.cls)&&a.size>=17,'① 보통 한 방 17px 이상',a);
 const b=w.of(w.add('240'));ok(/n93b/.test(b.cls)&&b.size>=a.size*1.35,'① 보통의 1.7배를 넘으면 더 크고 금빛',b);const e=w.of(w.add('150'));ok(!/n93b/.test(e.cls),'① 1.5배는 보통',e);const c=w.of(w.add('치명 150',{color:'#ffd36a'}));ok(/n93c/.test(c.cls)&&c.size>b.size,'① 치명이 가장 크다',c);const h=w.of(w.add('-22',{color:'#f1a1a9'}));ok(/n93h/.test(h.cls)&&h.size<a.size&&h.size>=13,'① 받은 피해는 조금만 키운다',h);
 w.E.room={id:'dist06'};const z=w.of(w.add('900'));ok(!/n93b/.test(z.cls),'① 지역이 바뀌면 새로 견준다',z);const v=world(),first=v.of(v.add('9999'));ok(!/n93b/.test(first.cls),'① 견줄 것이 없는 첫 한 방은 보통');});
go('움직임',()=>{const w=world(),e=w.add('100');const a=w.of(e,0),b=w.of(e,.03),c=w.of(e,.1),d=w.of(e,.3),f=w.of(e,.7),z=w.of(e,.75);ok(a.s>1.35&&b.s<a.s&&Math.abs(c.s-1)<.001,'② 튀어나와 .1초 안에 제 크기로',[a.s,b.s,c.s]);ok(a.o===1&&d.o===1&&f.o<.4&&z.o===0,'② 처음 .3초는 또렷하고 끝에 사라짐',[a.o,d.o,f.o,z.o]);ok(Math.abs(a.x)<.01&&Math.abs(f.x)>4&&Math.abs(f.x)<=16,'② 옆으로 조금 흩어진다',[a.x,f.x]);ok(d.y<-5,'② 포물선으로 뛴다',d.y);
 const e2=w.add('101');ok(Math.sign(w.of(e2,.5).x)===-Math.sign(w.of(e,.5).x),'② 이어진 두 방은 서로 다른 쪽으로');const q=world({calm:true}),g=q.add('100');ok([0,.05,.4].every(t=>{const v=q.of(g,t);return v.s===1&&v.x===0&&v.y===0;}),'② 모션 줄이기는 튐·흩어짐 없음');});
go('물려받기',()=>{const w=world(),e=w.add('100');const a=w.of(e).node;w.E.effects=[];w.add('24 낙인');w.E.draw();ok(w.nodes()[0]===a&&a.className===''&&a.textContent==='24 낙인','③ 같은 칸을 상태 글이 물려받으면 옷이 벗겨진다',a.className);ok(a.style.opacity===String(1-.2/.75),'③ 상태 글의 짙기는 엔진 그대로',a.style.opacity);});
go('그대로',()=>{const w=world(),v=world({off:true});for(const x of [w,v]){for(const t of ['100','-5','24 낙인','치명 9'])x.add(t);x.E.draw();}ok(JSON.stringify(w.E.cmds.map(c=>[c.text,c.point,c.style]))===JSON.stringify(v.E.cmds.map(c=>[c.text,c.point,c.style])),'④ 글·자리·개수는 엔진 그대로');ok(v.nodes().every(q=>q.className===''),'④ 끄면 옷을 입히지 않는다');
 w.E.boost=.5;const h=w.of(w.E.effects[0],.1);ok(Math.abs(h.o-.5)<.01,'④ 다른 겹이 옅게 한 몫은 지킨다',h.o);w.E.boost=1;});
go('겹침',()=>{const w=world();for(let i=0;i<6;i++)w.add('100',{x:300+i*50});w.E.draw();const e=w.add('100',{x:10,y:10}),a=w.of(e,.1);e.text='300';e.age=.05;const b=w.of(e);ok(/^n93$/.test(a.cls)&&/n93b/.test(b.cls),'① 여러 대가 합쳐져 불어난 숫자도 금빛',[a.cls,b.cls]);
 const f=w.add('100',{x:10.5,y:10,age:0});w.E.draw();const g=w.of(e,.2),h=w.of(f,.12);ok(g.o<.05&&h.o===1,'② 같은 자리에 새 숫자가 뜨면 앞 것은 .14초 안에 비킨다',[g.o,h.o]);const k=w.add('100',{x:60,y:60});w.E.draw();const m=w.add('-9',{x:60,y:60,color:'#f1a1a9',age:0});w.E.draw();ok(w.of(k,.3).o===1&&w.of(m,.1).o===1,'② 받은 피해 숫자는 준 피해를 밀어내지 않는다');});
go('떼',()=>{const w=world();for(let i=0;i<14;i++)w.add('100',{x:i*40});w.E.draw();const a=w.of(w.E.effects[3]),b=w.of(w.add('900'));ok(a.size<17&&a.size>=14,'④ 열 개가 넘으면 조금 작게',a.size);ok(b.size>=26,'④ 센 한 방은 줄이지 않는다',b.size);const p=world({phone:true});const c=p.of(p.add('100'));ok(c.size>=15&&c.size<19,'④ 휴대폰은 조금 작게',c.size);ok(!w.A.inspect().lastError,'오류 없음',w.A.inspect());});
const html=rd(path.join(R,'runtime-text/index.html'));ok(html.split('src="./hit-number-r1693.js"').length===2&&html.indexOf('hit-number-r1693.js')>html.indexOf('boss-stage-r1641.js'),'스크립트 태그 하나, 보스 층(글을 옅게 하는 쪽) 뒤');
ok(rd(path.join(R,'runtime-text/hit-number-r1693.js'))===src&&src.length>100,'배포 사본이 원본과 같음');ok(rd(path.join(R,'../scripts/verify-r96-public.py')).includes("'hit-number-r1693.js'"),'공개 확인 목록');ok(rd(path.join(R,'../.github/workflows/pages.yml')).includes('r96/qa/r1693/r1693-cpu-check.cjs'),'자동 검사에 들어 있음');
console.log(`R1693 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
