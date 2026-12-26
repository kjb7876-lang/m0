// R2405 네온 '독전 회로' 바닥 정리: 영웅 발밑 육각 회로진·흰 타원·칼로 자른 원판·착지 고리(코드 도형)를 그림으로 바꾼다 — CPU 검사(화면 검증 아님)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),F='neon-storm-r951.js',src=fs.readFileSync(path.join(R,'client-source',F),'utf8');let good=0,all=0;
const ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=p?'':JSON.stringify(r);}catch(e){d=String(e.message||e).slice(0,200);}all++;good+=p;console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+(d||'').slice(0,300)));};
function env(missing=/^$/){const g={localStorage:{getItem(){return null;},setItem(){}},console,Math};g.window=g;g.miss=missing;vm.createContext(g);
 vm.runInContext(`var time=0,started=true,loading=false,modal=null,storyScene=null,zoom=1,TILE=34,shake=0,player={hero:'neon',x:10,y:10,hp:100,ap:10},effects=[],hits=[],asked=[],log=[],own=null;
 var room={id:'z1',engaged:true,enemies:[0,1,2,3].map(i=>({id:'e'+i,x:12+i,y:10,hp:1e6,maxHp:1e6,radius:.3,spawnState:'active'})),props:[]};
 function liveEnemies(){return room.enemies;}function blocked(){return false;}function majorActor3(){return false;}function damageable3(){return true;}function clearLine(){return true;}function attackPower(){return 10;}function storyAim22(){return 0;}
 function hitEnemy(e,v,s){hits.push([e.id,+v.toFixed(3),+time.toFixed(3)]);return true;}function sound(){}function tick(){}function drawEffect(){}function project(x,y){return{x:(x-y)*34+480,y:(x+y)*17};}function actorHeight(){return 66;}
 function readyImage(p){return miss.test(p)?null:{image:{src:p}};}function ensureImages(l){asked.push(...l);return Promise.resolve();}
 var put=k=>()=>log.push({k,own:own&&own.id,g:own&&own.groundAligned===true}),grad={addColorStop(){}};
 var ctx={globalAlpha:1,globalCompositeOperation:'source-over',translate(){},rotate(){},scale(){},setLineDash(){},save(){},restore(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},ellipse:put('ellipse'),arc:put('arc'),fill:put('fill'),stroke:put('stroke'),fillRect:put('rect'),createRadialGradient(){return grad;},createLinearGradient(){return grad;},drawImage(im,...a){log.push({k:'img',src:im.src,a,alpha:ctx.globalAlpha,own:own&&own.id,g:own&&own.groundAligned===true});},scope(o,f){const p=own;own=o;f();own=p;}};`,g);
 vm.runInContext(src,g);return g;}
const run=(kind,miss)=>{const g=env(miss),A=g.__STORYWORLD_NEON_STORM_R951__;A.qaRandom(()=>0);A.qaReset();A.qaForce(kind);vm.runInContext("time=.05;tick();hitEnemy(room.enemies[0],1,{kind:'basic',sourceHero:'neon'});",g);A.qaRandom(null);const L=[];for(let i=0;i<130;i++){vm.runInContext('log.length=0;time+=.05;tick();for(const e of effects.slice())drawEffect(e);',g);L.push({t:i*.05,log:[...g.log]});}return {L,hits:g.hits,asked:g.asked};};
const shape=r=>[...new Set(r.L.flatMap(f=>f.log.filter(q=>q.k!=='img').map(q=>q.k+' '+String(q.own).replace(/[\d.]+/g,'#'))))],img=(r,re)=>r.L.flatMap(f=>f.log.filter(q=>q.k==='img'&&re.test(q.src)).map(q=>({...q,t:f.t})));
for(const [k,n] of [['storm','천공 낙뢰'],['lance','쌍갈래 뇌창'],['fog','생화학 경보']])ok(n+': 그림이 다 있으면 코드 도형(타원·원·육각·점선)이 하나도 없다',()=>{const s=shape(run(k));return s.length===0||s;});
ok('천공 낙뢰: 충전 때 영웅 발밑에 전기 뿌리 그림이 깔리고 칸이 바뀌며, 몸 뒤에 있다',()=>{const q=img(run('storm'),/r2401\/neon-q\.webp/);return q.length>5&&new Set(q.map(v=>v.a.slice(0,2)+'')).size>2&&q.every(v=>v.g)||[q.length,q[0]];});
ok('어두운 장막은 가장자리가 풀린 그림 한 장, .35 를 넘지 않고 몸 뒤',()=>{const q=img(run('storm'),/r2405\/veil-dark\.webp/);return q.length>20&&q.every(v=>v.g&&v.alpha<=.35)||[q.length,Math.max(...q.map(v=>v.alpha))];});
ok('독안개 장막도 그림 한 장, .3 아래',()=>{const q=img(run('fog'),/r2405\/veil-tox\.webp/);return q.length>20&&q.every(v=>v.g&&v.alpha<=.3)||[q.length];});
ok('장막 그림을 못 받으면 예전 장막이 나온다(빈 화면이 되지 않는다)',()=>shape(run('storm',/r2405|r2401/)).length>0);
ok('피해는 그대로: 그림이 있든 없든 같은 때 같은 적에게 같은 값',()=>{const a=run('lance').hits,b=run('lance',/r2405|r2401/).hits;return a.length>0&&a.length===b.length&&a.every((v,i)=>v[1]===b[i][1]&&v[2]===b[i][2])||[a.length,b.length];});
ok('장막 그림 두 장이 배포 목록에 있고 40KB 아래',()=>{const m=fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8');return ['veil-dark','veil-tox'].every(k=>m.includes('assets/r2405/'+k+'.webp')&&fs.statSync(path.join(R,'runtime-text/assets/r2405',k+'.webp')).size<4e4);});
ok('원본과 배포 사본이 같다',()=>src===fs.readFileSync(path.join(R,'runtime-text',F),'utf8'));
console.log(`R2405 CPU ${good}/${all}`);process.exit(good===all?0:1);
