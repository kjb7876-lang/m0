// R4233 완료 조건 — 하드·헬 보스는 졸개가 다 쓰러져 방에서 빠진 뒤에도 그 맵의 원거리 공격(R1210)을 이어 쓴다. 쉬움·보통은 지금 배포판과 같다.
//  엔진 killEnemy 는 쓰러진 몹을 room.enemies 에서 빼는데 mapKinds 는 남은 몹만 다시 세어, 졸개를 다 잡으면 보스가 멀리서 쏘기를 멈췄다. Node vm 이고 실제 플레이 검증은 아니다.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..'),src=fs.readFileSync(path.join(R,'client-source/dys-ranged-r1210.js'),'utf8');
let n=0,bad=0;const ok=(m,v,d)=>{n++;if(!v){bad++;console.log('실패: '+m,d===undefined?'':JSON.stringify(d));}};
function world(tier){const room={enemies:[],difficultyR63:tier},ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true;}});
 const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},time:0,started:true,loading:false,modal:false,storyScene:null,player:{x:10,y:10,hp:100,invincible:0},ctx,room,effects:[],W:960,H:540,project:(x,y)=>({x,y}),actorHeight:()=>60,readyImage:p=>({image:{src:p,width:2048,height:1024,naturalWidth:2048}}),clearLine:()=>true,blocked:()=>false,facing:()=>'right',hurt:()=>'hit',enemyShot:()=>({}),drawEffect(){},tick(){},Math,JSON,String,Object,Number,Array,Set,Map,WeakMap,Promise,console};
 sb.ranged3=()=>{};sb.window.window=sb.window;vm.createContext(sb);vm.runInContext(src,sb);return{sb,room,A:sb.window.__STORYWORLD_DYS_RANGED_R1210__};}
const mob=(name,o={})=>({id:'e'+Math.random(),name,hp:100,maxHp:100,damage:10,ai:'melee',weapon:'ranged',spawnState:'active',x:30,y:10,radius:.3,cd:0,...o});
const step=(S,s)=>{for(let i=0;i<s*30;i++){S.sb.time+=1/30;S.sb.tick(1/30);}};
const kill=(S,e)=>{e.hp=0;e.deadRecorded=true;S.room.enemies=S.room.enemies.filter(x=>x!==e);};
const fight=tier=>{const S=world(tier),b=mob('상대 초인',{boss:true,damage:15,x:15}),L=[mob('프리즘 저격병'),mob('펄스 척후병')];S.room.enemies.push(b,...L);step(S,.2);return{S,b,L};};
for(const tier of ['hard','hell']){const {S,b,L}=fight(tier);for(const e of L)kill(S,e);const c=b.r1210?.count||0;step(S,25);
 ok(tier+': 졸개가 다 쓰러져도 보스가 쏜다',(b.r1210?.count||0)>c,b.r1210?.count);ok(tier+': 종류도 그대로',JSON.stringify([...S.A.mapKinds(S.room)].sort())==='["laser","sonic"]',S.A.mapKinds(S.room));}
for(const tier of ['easy','normal',undefined]){const {S,b,L}=fight(tier);for(const e of L)kill(S,e);const c=b.r1210?.count||0;step(S,25);ok(tier+': 지금과 같이 멈춘다',(b.r1210?.count||0)===c,b.r1210?.count);}
{const {S,L}=fight('hard');kill(S,L[0]);ok('하나만 쓰러져도 두 종류를 기억한다',S.A.mapKinds(S.room).length===2,S.A.mapKinds(S.room));}
{const {S,L}=fight('hard');L[0].name='숲 고블린';ok('살아서 이름이 바뀐 몹의 옛 종류는 잊는다',JSON.stringify([...S.A.mapKinds(S.room)])==='["sonic"]',S.A.mapKinds(S.room));kill(S,L[0]);ok('그 뒤 쓰러져도 되살아나지 않는다',JSON.stringify([...S.A.mapKinds(S.room)])==='["sonic"]',S.A.mapKinds(S.room));}
{const {S,L}=fight('hard');S.room.enemies=S.room.enemies.filter(e=>e!==L[0]);ok('살아 있는 채 명단에서 빠진 몹은 세지 않는다',JSON.stringify([...S.A.mapKinds(S.room)])==='["sonic"]',S.A.mapKinds(S.room));}
{const S=world('hard'),b=mob('숲의 왕',{boss:true,x:15}),g=mob('숲 고블린');S.room.enemies.push(b,g);step(S,.2);kill(S,g);step(S,20);ok('원거리 졸개가 없던 맵의 보스는 그대로',!b.r1210?.count);}
{const {S,L}=fight('hard');for(const e of L)kill(S,e);const r2={enemies:[mob('상대 초인',{boss:true})],difficultyR63:'hard'};ok('다른 방으로 옮겨 가지 않는다',S.A.mapKinds(r2).length===0);}
{const {S,b,L}=fight('hard');for(const e of L)kill(S,e);b.hp=0;ok('쓰러진 보스는 쏘지 않는다',!S.A.bossEligible(b,S.room));}
ok('runtime-text 사본 같음',src===fs.readFileSync(path.join(R,'runtime-text/dys-ranged-r1210.js'),'utf8'));
ok('pages.yml 에 이어져 있다',fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r4233-cpu-check.cjs'));
console.log(JSON.stringify({ok:!bad,checks:n,failed:bad}));process.exit(bad?1:0);
