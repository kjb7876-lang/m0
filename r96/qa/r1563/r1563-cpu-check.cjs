// R1563 걸음 시계 CPU 검사: node r96/qa/r1563/r1563-cpu-check.cjs
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const dir=path.join(__dirname,'../../client-source');
const res=[];const ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=r===true?'':JSON.stringify(r);}catch(e){d=String(e.message||e).slice(0,160);}res.push(p);console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+d));};
const read=f=>{try{return fs.readFileSync(path.join(dir,f),'utf8');}catch(_){return '';}};
function world(ls={}){const w={time:0,Math,Number,JSON,WeakMap,Object,String,Array,console};w.window=w;w.localStorage={getItem:k=>ls[k]??null,setItem:(k,v)=>{ls[k]=String(v);}};vm.createContext(w);const s=read('step-clock-r1563.js');if(s)vm.runInContext(s,w);w.S=w.__STORYWORLD_STEP_CLOCK_R1563__;return w;}
// speed 칸/초로 sec 초 걷게 하고 넘어간 프레임 수를 돌려준다
function walk(w,e,n,fps,speed,sec,hz=60,draws=1){const f0=w.S.frame(e,n,fps);let f=f0;for(let i=0;i<Math.round(sec*hz);i++){w.time+=1/hz;e.x+=speed/hz;for(let d=0;d<draws;d++)f=w.S.frame(e,n,fps);}return f-f0;}
const E=(o={})=>({id:'a',name:'뿌리 추적자',x:0,y:0,hp:1,moving:true,defScale:1,...o});
ok('모듈이 있다',()=>!!world().S);
ok('8장 그림: 보통 걸음(.54칸/초)에서 걸은 거리만큼만 넘어간다(미끄럼 15% 안)',()=>{const w=world(),n=walk(w,E(),8,8,.54,6),want=6*.54/.84*8;return Math.abs(n/want-1)<.15||[n,want];});
ok('4장 그림: 미끄럼 1.25배 안(심사 지적), 초당 2.5장 이상',()=>{const w=world(),r=walk(w,E(),4,8,.54,6)/6;return r>=2.5&&r<=.54/.84*4*1.25||r;});
ok('두 배 빠르면 발도 빨라진다',()=>{const a=walk(world(),E(),8,8,.54,6),b=walk(world(),E(),8,8,1.08,6);return b/a>1.7||[a,b];});
ok('아주 빨라도 초당 14장을 넘지 않는다',()=>{const r=walk(world(),E(),8,8,5,4)/4;return r<=14.01&&r>10||r;});
ok('막혀서 제자리면 발이 거의 멈춘다(초당 2장 이하)',()=>{const w=world(),e=E();walk(w,e,8,8,.54,1);walk(w,e,8,8,0,1);const r=walk(w,e,8,8,0,4)/4;return r<=2&&r>=0||r;});
ok('큰 몹은 보폭이 커서 발이 더 느리다',()=>{const a=walk(world(),E(),8,8,.8,6),b=walk(world(),E({defScale:1.6}),8,8,.8,6);return b<a*.75||[a,b];});
ok('한 순간에 여러 번 그려도(그림자·반사) 더 빨라지지 않는다',()=>{const a=walk(world(),E(),8,8,.54,4),b=walk(world(),E(),8,8,.54,4,60,3);return Math.abs(a-b)<1e-6||[a,b];});
ok('30프레임과 144프레임에서 속도가 같다(5% 안)',()=>{const a=walk(world(),E(),8,8,.54,6,30),b=walk(world(),E(),8,8,.54,6,144);return Math.abs(a/b-1)<.05||[a,b];});
ok('순간 이동(블링크)은 걸음으로 세지 않는다',()=>{const w=world(),e=E();walk(w,e,8,8,.54,2);const f0=w.S.frame(e,8,8);w.time+=1/60;e.x+=6;const f1=w.S.frame(e,8,8);return f1-f0<.3||f1-f0;});
ok('오래 화면 밖에 있다 와도 한꺼번에 돌지 않는다',()=>{const w=world(),e=E();walk(w,e,8,8,.54,1);const f0=w.S.frame(e,8,8);w.time+=20;return w.S.frame(e,8,8)-f0<=1.5;});
ok('거꾸로 가지 않는다(시간이 되감겨도)',()=>{const w=world(),e=E();walk(w,e,8,8,.54,1);const f0=w.S.frame(e,8,8);w.time-=5;const f1=w.S.frame(e,8,8);return f1>=f0&&Number.isFinite(f1);});
ok('나는 몹은 예전 그대로 시간으로 날갯짓한다',()=>{for(const o of [{name:'흰 나방'},{flying:true},{r613Float:true}]){const w=world(),r=walk(w,E(o),8,8,.54,4)/4;if(Math.abs(r-8)>1e-6)return [o,r];}return true;});
ok('이상한 값에도 숫자를 준다',()=>{const w=world();for(const e of [E({x:NaN}),E({defScale:0}),E({defScale:Infinity}),{}]){for(let i=0;i<5;i++){w.time+=.02;if(!Number.isFinite(w.S.frame(e,8,8)))return e;}}return Number.isFinite(w.S.frame(E(),0,8));});
ok('끄면 예전과 똑같다(시간×속도)',()=>{const w=world({'storyworld.r1563.step':'{"on":false}'});w.time=3.3;return Math.abs(w.S.frame(E(),8,8)-26.4)<1e-9;});
const SITES={'approved-mobs-r380.js':1,'mob-dots-r374.js':1,'mob-dots-r375.js':2,'samong-shades-r200.js':1,'story-mobs-r208.js':1,'mob-unique-r248.js':1,'samong-r161.js':1};
for(const [f,n] of Object.entries(SITES))ok(f+' 걷기 그림이 걸음 시계를 쓴다',()=>{const c=(read(f).match(/STEP1563\(e,/g)||[]).length;return c===n||c;});
ok('여덟 곳 모두 시계가 없으면 예전 식으로 돈다',()=>Object.keys(SITES).every(f=>/const STEP1563=\(e,n,fps\)=>window\.__STORYWORLD_STEP_CLOCK_R1563__\?\.frame\(e,n,fps\)\?\?T\(\)\*fps;/.test(read(f))));
ok('걷기 줄에 시간만 쓰는 식이 남지 않았다',()=>Object.keys(SITES).filter(f=>read(f).split('\n').some(l=>/e\.moving\)|T\(\)<m\.moving\?|walking\?/.test(l)&&/Math\.floor\(T\(\)\*(7|8|9|fps|FPS)\+/.test(l))).length===0);
// 이펙트 높이: 기본 공격 섬광은 손 높이(영웅 키의 .5~.7), 공용 적중 섬광은 발치가 아니라 몸(.35~.55)
function fxw(ls={}){const log=[],w={Math,Number,JSON,Object,String,console,log,actorHeight:()=>50};w.window=w;w.localStorage={getItem:k=>ls[k]??null,setItem(){}};
 class C{constructor(){this.y=0;this.st=[];}save(){this.st.push(this.y);}restore(){this.y=this.st.pop();}translate(x,y){this.y+=y;}scope(m,run){run();}}w.ctx=new C();
 w.drawEffect=e=>{for(const id of e.ids)w.ctx.scope({id},()=>{w.ctx.translate(0,-15);log.push([id,w.ctx.y]);w.ctx.translate(0,15);});};vm.createContext(w);const src=read('fx-height-r1564.js');if(!src)throw Error('fx-height-r1564.js 없음');vm.runInContext(src,w);return w;}
ok('기본 공격 섬광이 손 높이(키의 .6)로 지나간다',()=>{const w=fxw();w.drawEffect({type:'r292-skill-fx',ids:['r292:neon:basic:1','r292:seoha:basic:2']});return w.log.every(q=>q[1]===-30)&&w.log.length===2||w.log;});
ok('블링크·대시·스킬 띠와 다른 효과는 그대로',()=>{const w=fxw();w.drawEffect({type:'r292-skill-fx',ids:['r292:neon:blink:1','r292:hwando:e:2','r1353:arc:3']});w.drawEffect({type:'slash',ids:['r292:neon:basic:1']});return w.log.every(q=>q[1]===-15)&&w.log.length===4||w.log;});
ok('그린 뒤 ctx.scope 와 좌표가 원래대로(그리다 오류가 나도)',()=>{const w=fxw(),c=w.ctx,b=c.scope;w.drawEffect({type:'r292-skill-fx',ids:['r292:neon:basic:1']});let t=false;try{w.drawEffect({type:'r292-skill-fx',ids:null});}catch(_){t=true;}return t&&c.scope===b&&!Object.prototype.hasOwnProperty.call(c,'scope')&&c.y===0&&c.st.length===0;});
ok('끄면 예전 높이',()=>{const w=fxw({'storyworld.r1564.fxHeight':'{"on":false}'});w.drawEffect({type:'r292-skill-fx',ids:['r292:neon:basic:1']});return w.log[0][1]===-15;});
ok('공용 적중 섬광이 몸 높이에서 터진다',()=>{const m=read('vfx-r98.js').match(/function drawSpark0[^\n]*offsetY:-actorHeight\(\)\*([\d.]+)/);return !!m&&+m[1]>=.35&&+m[1]<=.55||String(m);});
ok('높이 값이 실제 그리기까지 전달된다',()=>/api\.render\(id,\{x,y,offsetY,/.test(read('vfx-r98.js'))&&/finite\(options\.offsetY\)/.test(read('final42-runtime-r88.js')));
const top=read('../runtime-text/index.html');ok('게임 페이지가 불러온다',()=>top.includes('./step-clock-r1563.js')&&top.includes('./fx-height-r1564.js'));
const k=res.filter(Boolean).length;console.log(`R1563 CPU ${k}/${res.length}`);process.exit(k===res.length?0:1);
