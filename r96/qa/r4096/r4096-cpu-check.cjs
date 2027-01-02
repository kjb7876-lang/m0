// R4096 마무리 베기 CPU 검사. 사용자가 전후를 보고 '넣기'를 골라(2026-12-31 22:37Z) 기본으로 켜졌다. 실제 hit-sync-r1552 와 실제 overlay 를 가짜 엔진에서 돌린다(화면·GPU·실기기 미검증)
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),C=f=>{try{return fs.readFileSync(path.join(R,'client-source',f),'utf8');}catch(_){return '';}};
let bad=0,n=0;const ok=(m,p,d='')=>{n++;if(!p){bad++;console.log('FAIL '+m+' '+d);}},near=(a,b,e)=>Math.abs(a-b)<=e;
const FILES=['hit-sync-r1552.js','hwando-finisher-r4096.js'];
function world(o={}){
 const store=new Map(Object.entries(o.store||{}));
 const src=`
 let time=0,started=true,modal=false,loading=false,target=null,shake=0,zoom=1,W=960,H=540,TILE=34,uid=0;const cam={x:0,y:0};
 let settings={reducedMotion:${!!o.reduced}};
 const HEROES={hwando:{type:'blade',interval:.48,range:3.15},slayer:{type:'heavy',interval:.69,range:3.3},neon:{type:'chain',melee:true,interval:.42,range:3.15},lauren:{type:'spell',melee:true,interval:.54,range:3.15},seoha:{type:'precision',interval:.51,range:8.1},michaela:{type:'light',interval:.49,range:7},hunter:{type:'burst',interval:.39,range:8.3},gunner:{type:'memory',interval:.5,range:8.2}};
 let player={hero:'${o.hero||'hwando'}',x:0,y:0,hp:100,combo:0,attackCD:0,attackAnim:0,skillAnim:0,ultimateAnim:0,dashAnim:0,samong:0,moving:false,guard:false};
 let room={id:'${o.room||'dist01'}',enemies:[]};const log=[];const wall=${o.wall||'null'};
 const mk=(id,x,y,x2={})=>{const e={id,x,y,hp:1e4,maxHp:1e4,radius:.3,flash:0,hitTimer:0,...x2};room.enemies.push(e);return e;};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clearLine=()=>true,liveEnemies=()=>room.enemies.filter(e=>e.hp>0),facing=(x,y)=>x>0?'right':'left',storyAim22=()=>0;
 const nearestEnemy=r=>liveEnemies().filter(e=>distance(e,player)<=r).sort((a,b)=>distance(a,player)-distance(b,player))[0]||null;
 const blocked=(x,y)=>wall!==null&&x>wall;
 function moveActor(a,dx,dy,r){if(!blocked(a.x+dx,a.y,r))a.x+=dx;if(!blocked(a.x,a.y+dy,r))a.y+=dy;}
 let hitEnemy=function(e,v,src){if(!(e.hp>0))return false;e.hp-=v;e.flash=.12;log.push({k:'hit',t:time,id:e.id,v,cd:player.attackCD,combo:player.combo});if(window.echo&&!src?.echo)hitEnemy(e,v*window.echo,{echo:true});return true;};
 let basicAttack=function(force=false){if(!started||modal||loading||player.hp<=0||player.attackCD>0)return;const h=HEROES[player.hero],e=nearestEnemy(h.range);if(!e&&!force)return;player.combo++;player.attackCD=h.interval*(window.haste||1);player.attackAnim=.24;log.push({k:'swing',t:time});if(e)hitEnemy(e,10,{friendly:true});};
 let tick=function(dt){if(modal||loading)return;time+=dt;if(jumpTo!==null){player.x=jumpTo;jumpTo=null;}for(const k of ['attackCD','attackAnim','skillAnim','ultimateAnim','dashAnim'])player[k]=Math.max(0,player[k]-dt);for(const e of room.enemies){e.flash=Math.max(0,e.flash-dt);if(window.walk)e.x-=window.walk*dt;}};
 const project=(x,y)=>({x:(x-y)*TILE*zoom+W/2,y:(x+y)*TILE*.5*zoom+H*.52}),actorHeight=()=>66*zoom;let shadow=()=>{};
 const drawn=[];let drawEnemy=e=>{drawn.push({id:e.id,x:e.x,y:e.y,knock:e.knockTimer});};let drawHero=()=>{shadow(1,1,18,{});drawn.push({id:'hero',x:player.x,y:player.y,zoom});};
 let draw=function(){drawn.length=0;for(const e of room.enemies)drawEnemy(e);drawHero();frameHero={x:player.x,y:player.y};};let frameHero=null;
 let jumpTo=null;const E={set jump(v){jumpTo=v},get frameHero(){return frameHero},get player(){return player},set player(v){player=v},get room(){return room},set room(v){room=v},get time(){return time},get modal(){return modal},set modal(v){modal=v},set loading(v){loading=v},set shake(v){shake=v},get zoom(){return zoom},set zoom(v){zoom=v},log,drawn,mk,attack:(...a)=>basicAttack(...a),tick:dt=>tick(dt),draw:()=>draw(),hit:(...a)=>hitEnemy(...a),setTarget:v=>{target=v}};`;
 const els={};const w={__STORYWORLD_HWANDO3D_R1302__:{inspect:()=>({shown:o.shown!==false,hero:o.hero||'hwando'})},__STORYWORLD_FEEL_R1421__:{shake:()=>o.shakeLevel??1,flash:()=>1}};
 if(o.coop)w.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};if(o.cinema)w.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};
 if(o.contact){const st={contacts:0},g={globalAlpha:1,pts:[],stack:[],owner:{kind:'enemy'},scope(ow,f){f();},save(){g.stack.push(g.globalAlpha);},restore(){g.globalAlpha=g.stack.pop();},beginPath(){g.pts=[];},moveTo(x,y){g.pts.push([x,y]);},lineTo(x,y){g.pts.push([x,y]);},closePath(){},fill(){const X=g.pts.map(p=>p[0]),Y=g.pts.map(p=>p[1]);o.contact.fills.push({rx:(Math.max(...X)-Math.min(...X))/2,ry:(Math.max(...Y)-Math.min(...Y))/2,a:g.globalAlpha});}};o.ctx=g;w.__STORYWORLD_MOB_GROUND_R206__=Object.freeze({contactOnly(){if(o.contact.draws)st.contacts++;},inspect:()=>({stats:{...st}})});}
 let clock=0;const c=vm.createContext({window:w,ctx:o.ctx,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},performance:{now:()=>clock},document:{readyState:'complete',getElementById:id=>els[id]||=({style:{translate:''}})},console,setInterval:()=>0,clearInterval(){}});
 vm.runInContext(src,c);for(const f of o.files||FILES)vm.runInContext(C(f)||'0',c);
 const E=vm.runInContext('E',c);const run=(s,each)=>{const n=Math.round(s*60);for(let i=0;i<n;i++){E.tick(1/60);clock+=1000/60;each?.(E);}};
 return {E,w,run,els,store,sync:w.__STORYWORLD_HIT_SYNC_R1552__,imp:w.__STORYWORLD_HIT_IMPACT_R1553__};}
const ORDER=['down','rise','thrust','sweep','chop','backsweep','lunge','wrap'];
// 이어 베기 표(R1347)의 가짜: 누를 때마다 다음 베기, 1.6초 쉬면 처음부터. 실제 파일의 nextMove 와 같은 셈
function fight({on=true,own=true,haste=.75,combo=true,echo=0,hero='hwando',store={}}={}){const w=world({hero,files:FILES,store:{...(on?{}:{'storyworld.r4096.finisher':'off'}),...store}});w.w.haste=haste;w.w.echo=echo;let cur=null,seen=null;const MOVES=ORDER.map(id=>({id}));
 const nextMove=(p,t,h)=>({hero:h,at:t,idx:p&&t-p.at<=1.6?(p.idx+1)%8:0});
 if(combo)w.w.__STORYWORLD_SWORD_COMBO_R1347__={on:()=>true,current:()=>cur&&{...cur,move:ORDER[cur.idx]},pure:{MOVES,nextMove}};
 const e=w.E.mk('gate',2,0);w.w.__STORYWORLD_BOSS_DUEL_R4093__={owns:x=>own&&x===e};
 w.moves=[];w.go=(s,each,hold=true)=>w.run(s,E=>{if(hold)E.attack(true);const q=w.sync.swing();if(q&&q.at!==seen){seen=q.at;cur=nextMove(cur,q.at,hero);w.moves.push({id:ORDER[cur.idx],...q});}each?.(E,w);});w.e=e;w.hits=()=>w.E.log.filter(l=>l.k==='hit');return w;}
const I=.48*.75;
{const a=fight({on:false}),b=fight({on:false,own:false});a.go(12);b.go(12);ok('고르지 않으면 켜짐',world().w.__STORYWORLD_FINISHER_R4096__?.inspect().on===true);ok('off 로 저장하면 꺼짐',a.w.__STORYWORLD_FINISHER_R4096__?.inspect().on===false);ok('꺼져 있으면 모든 한 대가 전과 같음',JSON.stringify(a.hits())===JSON.stringify(b.hits())&&a.hits().every(h=>h.v===10));}
{const w=fight();w.go(12);const H=w.hits(),M=w.moves,k=1+.2/I;ok('다섯째(내려치기)만 무겁다',M.length>16&&M.every(m=>!!m.heavy===(m.id==='chop')),JSON.stringify(M.slice(0,9).map(m=>[m.id,!!m.heavy])));
 const i=M.findIndex(m=>m.id==='chop');ok('준비가 .10초 길다',near(M[i].lead-M[i-1].lead,.10,1e-9),M[i]?.lead);ok('그다음 베기의 준비는 그대로',near(M[i+1].lead,M[i-1].lead,1e-9),M[i+1]?.lead);
 ok('그 한 대의 피해',near(H[i].v,10*k,1e-6),H[i]?.v+'/'+10*k);ok('나머지 한 대는 그대로',H.every((h,j)=>M[j].id==='chop'||h.v===10));
 ok('다음 누름까지 .20초 더',near((M[i+1].at-M[i].at)-(M[i].at-M[i-1].at),.20,.034),(M[i+1].at-M[i].at)+' '+(M[i].at-M[i-1].at));}
{const sum=(o)=>{const w=fight(o);w.go(120);return w.hits().reduce((a,h)=>a+h.v,0)/120;};for(const haste of [.6,.75,1]){const a=sum({on:false,haste}),b=sum({haste});ok('이어 치면 초당 피해가 같음(간격 '+(.48*haste).toFixed(2)+')',Math.abs(b/a-1)<.015,(b/a).toFixed(4));}
 const a=sum({on:false,echo:.2}),b=sum({echo:.2});ok('덧붙는 피해도 두 번 올리지 않음',Math.abs(b/a-1)<.015,(b/a).toFixed(4));}
for(const [m,o] of [['기준 싸움이 아니면',{own:false}],['이어 베기 표가 없으면',{combo:false}],['다른 영웅이면',{hero:'slayer'}]]){const w=fight(o);w.go(8);ok(m+' 그대로',w.hits().length>5&&w.hits().every(h=>h.v===10)&&w.moves.every(q=>!q.heavy));}
{// 드는 도중에 걷기: 한 대는 바로 들어가되 늘어난 시간은 그대로 치른다
 const w=fight();let cut=null;w.go(6,E=>{const m=w.moves.at(-1);if(m?.heavy&&cut===null&&E.time-m.at>.08){E.player.moving=true;cut=E.time;}else if(cut!==null&&E.time-cut>.05)E.player.moving=false;});const i=w.moves.findIndex(m=>m.heavy),h=w.hits()[i];ok('끊어도 한 대는 들어감',cut!==null&&h&&h.t-cut<.05&&h.v>10);ok('끊어도 늘어난 시간은 치름',w.moves[i+1]?.at-w.moves[i]?.at>=I+.2-.02,w.moves[i+1]?.at-w.moves[i]?.at);}
{// 드는 도중에 방이 바뀌면 버려지고, 다음 피해에 배수가 남지 않는다
 const w=fight();let done=false;w.go(4,E=>{const m=w.moves.at(-1);if(m?.heavy&&!done){done=true;E.room={id:'x',enemies:[]};}},true);const e=w.E.mk('z',1,0);const c=w.hits().length;w.E.hit(e,7);ok('버린 뒤 배수가 남지 않음',done&&w.hits()[c].v===7);}
{const F=fight().w.__STORYWORLD_FINISHER_R4096__,p=F?.pure.powerFor;ok('깨진 간격은 그대로',p&&p(NaN)===1&&p(0)===1&&p(-1)===1&&p(undefined)===1);ok('아주 짧은 간격도 두 배까지',p&&p(.05)===2);}
{const w=fight();const F=w.w.__STORYWORLD_FINISHER_R4096__;let t=0;try{F.strike({power:2},()=>{throw 1;});}catch(_){t=1;}w.E.hit(w.e,3);ok('틀어져도 배수가 남지 않음',t===1&&w.hits().at(-1).v===3);}
const r=C(FILES[1]);ok('원본 = 사본',FILES.every(f=>C(f)&&C(f)===(()=>{try{return fs.readFileSync(path.join(R,'runtime-text',f),'utf8');}catch(_){return '';}})()));const html=fs.readFileSync(path.join(R,'runtime-text/index.html'),'utf8');ok('태그 하나',html.split('src="./hwando-finisher-r4096.js"').length===2);
console.log(bad?`R4096 cpu-check FAIL ${bad}/${n}`:`R4096 cpu-check PASS ${n}`);process.exit(bad?1:0);
