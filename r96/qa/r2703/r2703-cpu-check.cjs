// R2703 땅에 까는 적 공격 그림은 3D 영웅 다리 뒤(땅)에 — CPU 검사(화면 검증 아님)
// 완료 조건: R1210 의 땅 그림(손 예고·땅 갈라짐·폭탄·독 자리·웅덩이·먹물)은 모두 땅 주인(groundAligned)으로 제 자리에 그려지고 .7 을 넘지 않으며,
//  서 있거나 나는 그림(손·먹 기둥·불덩이·탄)은 예전 주인 그대로, 시점·칸·크기·피해는 하나도 바뀌지 않는다.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),read=p=>fs.readFileSync(path.join(R,p),'utf8'),src=read('client-source/dys-ranged-r1210.js');let good=0,all=0;
const ok=(n,r)=>{all++;const p=r===true;good+=p;console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+JSON.stringify(r)?.slice(0,600)));};
function world({scope=true,none=false,enemies=[]}={}){let own=null,alpha=1,st=[];const calls=[],hurts=[],shapes=[];
 const ctx={filter:'none',globalCompositeOperation:'source-over',get globalAlpha(){return alpha;},set globalAlpha(v){alpha=v;},save(){st.push(alpha);},restore(){alpha=st.pop()??1;},translate(){},rotate(){},scale(){},setLineDash(){},
  drawImage(im,...a){calls.push({p:im.path,a:alpha,own,args:a});}};
 if(scope){ctx.commands=[];ctx.scope=(o,f)=>{const b=own;own=o;try{return f();}finally{own=b;}};}
 for(const k of ['stroke','fill'])ctx[k]=()=>shapes.push({k,own,a:alpha});for(const k of ['beginPath','moveTo','lineTo','ellipse','arc','closePath','fillRect','strokeRect'])ctx[k]=()=>{};
 const c={console,Math,Object,Map,Set,WeakMap,WeakSet,JSON,Number,String,Array,Date,performance:{now:()=>0},ctx,time:10,zoom:1,W:1280,H:720,TILE:32,settings:{},started:true,loading:false,player:{x:5,y:5,hp:100,maxHp:100},room:{id:'q',enemies},effects:[],projectiles:[],actorHeight:()=>60,project:(x,y)=>({x:(x-y)*32+640,y:(x+y)*16+200}),
  localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete',addEventListener(){},querySelector:()=>null,getElementById:()=>null},addEventListener(){},addImage(){},readyImage:p=>none?null:{image:{path:p,width:2048,height:256,naturalWidth:2048,naturalHeight:256}},
  drawEffect(){},hurt(d){hurts.push(d);},tick(){},draw(){},blocked:()=>false,setInterval(){},setTimeout(){}};c.window=c;c.globalThis=c;vm.createContext(c);vm.runInContext(src,c);
 return {c,calls,hurts,shapes,A:c.__STORYWORLD_DYS_RANGED_R1210__,fx(){const f=c.effects.find(e=>e.type==='r1210-fx');if(!f)return false;c.drawEffect(f);return true;}};}
const run=(kind,age,o)=>{const w=world(o);w.A.demo(kind,3,1,null);w.c.time=10+age;w.c.tick(0);const t=w.c.effects.find(e=>e.type==='r1210-fx');if(!t)w.c.tick(1/60);w.c.effects.length&&w.fx();return w;};
const cases=[['shadow',.1,/hand-warning/],['shadow',.6,/hand-warning/],['tentacle',.1,/fissure/],['tentacle',.6,/fissure/],['bomb',.3,/bomb/],['bomb',.9,/ink-dispersal/],['radiation',1.2,/pool/]];
for(const [k,t,re] of cases){const w=run(k,t),g=w.calls.filter(q=>re.test(q.p));
 ok(`${k} ${t}초: 땅 그림은 땅 주인으로`,g.length>0&&g.every(q=>q.own?.groundAligned===true&&q.own.kind==='projectile'&&q.own.enemy===true&&q.own.pxfSide==='enemy')||g.map(q=>[q.p,q.own])||'안 그림');
 ok(`${k} ${t}초: 짙기는 .7 까지(규칙 R1369 밖이라 스스로)`,g.length>0&&g.every(q=>q.a<=.7+1e-9)||g.map(q=>q.a));
 ok(`${k} ${t}초: 주인 자리가 그 공격 자리(원점·영웅 앞이 아님)`,g.length>0&&g.every(q=>Number.isFinite(q.own.x)&&Number.isFinite(q.own.y)&&Math.hypot(q.own.x-5,q.own.y-5)<6&&!(q.own.x===5.6&&q.own.y===5.6))||g.map(q=>[q.own.x,q.own.y]));}
for(const [k,t,re] of [['shadow',.6,/shadow-rise/],['tentacle',.7,/ink-rise/]]){const w=run(k,t),g=w.calls.filter(q=>re.test(q.p));ok(`${k}: 솟는 그림은 예전 주인 그대로(몸 앞, 짙기는 R1369 몫)`,g.length>0&&g.every(q=>q.own?.id==='r1210-enemy-ranged'&&q.own.kind==='effect')||g.map(q=>q.own));}
// 겨눔
const tell=(kind,g=.5)=>{const e={id:1,x:3,y:3,hp:10,name:'시험',ai:'melee',r1210:{kind,mode:'windup',t0:10-.4*g,windup:.4,aim:{x:5,y:5,a:.785}}};const w=world({enemies:[e]});w.A.demo('laser',3,1,null);w.fx()||w.c.tick(0);w.calls.length=w.shapes.length=0;w.fx();return w;};
for(const [k,re] of [['shadow',/hand-warning/],['tentacle',/fissure/],['bomb',/warn/],['radiation',/warn/]]){const w=tell(k),g=w.calls.filter(q=>re.test(q.p));ok(`${k} 겨눔: 땅 주인, .7 까지, .5 보다 옅지 않게(예고가 읽힘)`,g.length>0&&g.every(q=>q.own?.groundAligned===true&&q.a<=.7+1e-9&&q.a>=.5)||g.map(q=>[q.p,q.a,q.own]));}
ok('겨눔 때 땅에 긋는 고리·금도 땅 주인',['shadow','tentacle','bomb','radiation'].every(k=>{const s=tell(k).shapes.filter(q=>q.k==='stroke');return s.length>0&&s.every(q=>q.own?.groundAligned===true);})||['shadow','tentacle','bomb','radiation'].map(k=>tell(k).shapes));
// 경계·회귀
ok('기록기가 없는 화면(scope 없음)에서도 그린다',(()=>{const w=run('shadow',.1,{scope:false});return w.calls.some(q=>/hand-warning/.test(q.p));})());
ok('시트를 못 받아도 오류가 없다',(()=>{const w=run('tentacle',.1,{none:true});return (w.A.inspect().stats?.errors||0)===0&&!w.A.inspect().lastError||w.A.inspect().lastError;})());
ok('그린 뒤 짙기·주인이 남지 않는다(다음 그림에 번지지 않음)',(()=>{const w=run('shadow',.6);const last=w.calls[w.calls.length-1];return w.c.ctx.globalAlpha===1&&/shadow-rise/.test(last.p)&&last.a===1||[w.c.ctx.globalAlpha,last];})());
ok('땅 그림의 칸·자리·크기는 그대로(화면에서 자리가 바뀌지 않음)',(()=>{const w=run('shadow',.1),g=w.calls.find(q=>/hand-warning/.test(q.p)),R0=1.05*32*Math.SQRT2;return Math.abs(g.args[6]-R0*2.6)<1e-6&&Math.abs(g.args[7]-R0*1.3)<1e-6||g.args;})());
ok('실행본이 원본과 같다',src===read('runtime-text/dys-ranged-r1210.js'));
ok('CI 에 있다',/r2703-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'..','.github/workflows/pages.yml'),'utf8')));
console.log(`R2703 CPU ${good}/${all}`);process.exitCode=good===all?0:1;
