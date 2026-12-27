// R1815 환도·슬레이어 기본 공격은 칼이 닿는 적만 맞는다 — CPU 검사(화면 검증 아님)
//  사용자 12-24 08:48Z "환도랑 슬레이어 적이 멀리있는데 공격적중하는 버그 수정해 근거리영웅인데 스킬만 원거리이고".
//  엔진(index.html)의 진짜 basicAttack·blast·special 줄을 그대로 떼어 돌린다. 거리는 바닥 칸, 적 반지름 .31(일반 몹).
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),read=(...p)=>{try{return fs.readFileSync(path.join(R,...p),'utf8');}catch(_){return '';}};
const F='melee-reach-r1815.js',html=read('runtime-text','index.html'),src=read('client-source',F),checks=[],ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const T=(n,f)=>{try{f();}catch(e){ok(n+' — 오류',false,String(e&&e.stack||e).slice(0,300));}};
const REACH=1.9,RAD=.31;/* 칼끝 실측(내딛기 포함): 환도 1.46~2.03칸, 슬레이어 최대 1.90칸 */
const line=s=>{const i=html.indexOf('\n'+s);if(i<0)throw Error('엔진 줄 없음: '+s);return html.slice(i+1,html.indexOf('\n',i+1));};
const block=(a,b)=>{const i=html.indexOf('\n'+a);return html.slice(i+1,html.indexOf('\n'+b,i));};
const HER=block('const HEROES={','const VFX='),BASIC=block('function basicAttack(','function special('),SPECIAL=block('function special(','function blink(');
function world(o={}){
 const store=new Map(Object.entries(o.store||{})),w={StoryPhase1:{CURRENT_PUBLIC_HERO_DATA:{heroActions:{neon:{a:'a'},lauren:{a:'a'}}}}};
 const c=vm.createContext({window:w,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},document:{readyState:'complete'},console,setInterval:()=>0,clearInterval(){},addEventListener(){}});
 vm.runInContext(`let time=0,started=true,modal=false,loading=false,target=null,projectiles=[],delayed=[];
 ${HER}
 const VFX=new Proxy({},{get:(t,k)=>'vfx:'+String(k)}),ranks=${JSON.stringify(o.ranks||{})},rank=id=>ranks[id]||0,hits=[],effects=[];
 let player={hero:'${o.hero||'hwando'}',x:0,y:0,hp:100,combo:0,attackCD:0,specialCD:0,counter:0,shield:0};
 let room={id:'dist01',engaged:true,enemies:[]};
 const mk=(id,d,a=0,x={})=>{const e={id,x:Math.cos(a)*d,y:Math.sin(a)*d,hp:1e6,maxHp:1e6,radius:${RAD},...x};room.enemies.push(e);return e;};
 function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}function clearLine(){return ${o.wall?'false':'true'}}function storyAim22(){return 0}function facing(x){return x>0?'right':'left'}
 function attackPower(){return 10}function sound(){}function maxHP(){return 100}function fx(type,x,y,opt){effects.push({type,x,y,...opt})}function makeShot(){return {}}function delay(s,f){delayed.push(f)}
 function liveEnemies(){return room.enemies.filter(e=>e.hp>0)}function nearestEnemy(r=1/0){return liveEnemies().filter(e=>distance(e,player)<=r).sort((a,b)=>distance(a,player)-distance(b,player))[0]||null}
 function hitEnemy(e,v){if(!e||e.hp<=0)return false;hits.push({id:e.id,v});return true;}
 ${line('function blast(')}
 ${BASIC}
 ${SPECIAL}
 const far={};window.__STORYWORLD_HANDO_FINAL_R49__=Object.freeze({rangeFor:s=>s==='a'?HEROES[player.hero].range:3.8,autoTarget(slot){return nearestEnemy(this.rangeFor(slot));},keep:1});
 ${o.pre||''}
 const E={HEROES,hits,mk,effects,get player(){return player},set player(v){player=v},get room(){return room},attack:f=>{player.attackCD=0;basicAttack(f!==false)},special:()=>{player.specialCD=0;special();for(const f of delayed.splice(0))f()},blast:(...a)=>blast(...a),hit:(...a)=>hitEnemy(...a),VFX,setTarget:v=>{target=v}};`,c);
 if(o.on!==false&&src)vm.runInContext(src,c);if(o.post)vm.runInContext(o.post,c);
 return {E:vm.runInContext('E',c),w,store};}
const count=(x,id)=>x.E.hits.filter(h=>h.id===id).length,swing=(x,n)=>{for(let i=0;i<n;i++)x.E.attack(true);};
// ① 연결
T('연결',()=>{const run=read('runtime-text',F),man=JSON.parse(read('runtime-manifest.json')).files.find(f=>f.path===F);
 ok('배포 사본·목록 해시가 원본과 같다',!!src&&run===src&&man?.sha256===crypto.createHash('sha256').update(run).digest('hex'));
 const i=html.indexOf('./'+F),j=html.indexOf('./hit-sync-r1552.js');ok('타격 순간 맞추기(R1552)보다 먼저 싣는다',i>0&&i<j,[i,j]);
 ok('pages.yml 이 이 검사를 돌린다',read('..','.github','workflows','pages.yml').includes('r96/qa/r1815/r1815-cpu-check.cjs'));ok('공개 확인 목록에 있다',read('..','scripts','verify-r96-public.py').includes(F));});
for(const hero of ['hwando','slayer']){const ko=hero==='hwando'?'환도(EGO 포함)':'슬레이어';
 T(ko,()=>{
  for(const d of [.6,1.2,1.7,REACH]){const x=world({hero});x.E.mk('a',d);swing(x,1);ok(`${ko}: ${d}칸 적은 맞는다`,count(x,'a')===1,x.E.hits);}
  {const x=world({hero});x.E.mk('a',REACH+RAD-.01);swing(x,1);ok(`${ko}: 경계 — 칼끝이 몸 앞면에 닿는 ${(REACH+RAD-.01).toFixed(2)}칸은 맞는다`,count(x,'a')===1);}
  {const x=world({hero});x.E.mk('a',REACH+RAD+.02);swing(x,12);ok(`${ko}: 경계 바로 밖 ${(REACH+RAD+.02).toFixed(2)}칸은 12번 휘둘러도 안 맞는다`,count(x,'a')===0,x.E.hits.length);}
  for(const d of [2.5,3.0,3.2,3.45,3.6,4.5]){const x=world({hero});x.E.mk('a',d);swing(x,12);ok(`${ko}: ${d}칸 적은 12번 휘둘러도 안 맞는다`,count(x,'a')===0,x.E.hits.length);}
  for(const m of [0,5]){const x=world({hero,ranks:{heroMechanic:m}});x.E.mk('near',1.2);for(const [id,d,a] of [['back',3,Math.PI],['side',2.6,1.2],['behind',2.9,0],['edge',2.4,.4]])x.E.mk(id,d,a);swing(x,12);
   ok(`${ko}: 가까운 적을 치는 동안(3·4타 강타 포함, 고유 패시브 ${m}단계) 먼 적은 안 맞는다`,['back','side','behind','edge'].every(k=>count(x,k)===0),x.E.hits.filter(h=>h.id!=='near'));
   ok(`${ko}: 가까운 적은 12번 다 맞고 강타도 그대로 붙는다(패시브 ${m}단계)`,count(x,'near')===12+(hero==='hwando'?4:3),count(x,'near'));}
  {const x=world({hero});x.E.mk('a',1.2);x.E.mk('b',1.5,.5);x.E.mk('c',1.5,-.6);swing(x,1);ok(`${ko}: 칼 앞의 여러 적은 함께 맞는다`,['a','b','c'].every(k=>count(x,k)===1));}
  {const x=world({hero});x.E.mk('far',3);x.E.mk('near',1.3,.3);x.E.setTarget('far');swing(x,1);ok(`${ko}: 멀리 있는 적을 골라 두어도 칼이 닿는 적을 친다`,count(x,'near')===1&&count(x,'far')===0,x.E.hits);}
  {const x=world({hero});x.E.mk('a',2.6);x.E.attack(false);ok(`${ko}: 자동 공격은 칼이 안 닿으면 허공을 베지 않는다`,x.E.player.combo===0);}
  /* 칼끝이 몸에만 닿는 자리(가운데까지 1.9~2.21칸): 반자동은 스스로 걷지 않으므로(R705) 그 자리에서 쳐야 한다 */
  for(const [d,ang] of [[1.95,0],[2.0,1.9],[2.2,-2.4]]){const x=world({hero});x.E.mk('a',d,ang);x.E.attack(false);ok(`${ko}: 자동 공격도 몸이 칼끝에 닿는 ${d}칸 적은 친다`,x.E.player.combo===1&&count(x,'a')===1,[x.E.player.combo,x.E.hits]);}
  {const x=world({hero});x.E.mk('a',REACH+RAD+.02);x.E.attack(false);ok(`${ko}: 경계 바로 밖 2.23칸은 자동 공격이 나가지 않는다`,x.E.player.combo===0&&!x.E.hits.length);}
  {const x=world({hero}),y=world({hero});x.E.mk('big',2.44,0,{radius:.55});x.E.attack(false);y.E.mk('big',2.47,0,{radius:.55});y.E.attack(false);ok(`${ko}: 큰 적(반지름 .55)은 2.44칸까지 맞고 2.47칸은 안 맞는다`,count(x,'big')===1&&!y.E.hits.length&&y.E.player.combo===0,[x.E.hits,y.E.hits]);}
  {const x=world({hero});x.E.mk('a',2.15);x.E.mk('b',2.4,.3);x.E.mk('c',2.3,-.3);for(let i=0;i<12;i++)x.E.attack(false);ok(`${ko}: 2.15칸 적을 치는 동안(강타 포함) 옆의 2.3·2.4칸 적은 안 맞는다`,count(x,'a')>=12&&!count(x,'b')&&!count(x,'c'),x.E.hits.filter(h=>h.id!=='a'));}
  {const x=world({hero});x.E.mk('big',2.4,0,{radius:.55});x.E.mk('small',2.3,2.2);for(let i=0;i<3;i++)x.E.attack(false);ok(`${ko}: 큰 적 때문에 늘어난 사거리로 칼이 안 닿는 작은 적(2.3칸)에게 헛칼질하지 않는다`,x.E.player.combo===count(x,'big')&&!count(x,'small'),[x.E.player.combo,x.E.hits]);}
  {const x=world({hero});x.E.mk('big',2.3,0,{radius:.55});x.E.mk('small',2.4,2.2);x.E.setTarget('small');for(let i=0;i<3;i++)x.E.attack(false);ok(`${ko}: 칼이 안 닿는 적(2.4칸)을 골라 두어도 칼이 닿는 큰 적을 친다`,count(x,'big')>=3&&!count(x,'small'),[x.E.player.combo,x.E.hits]);}
  {const x=world({hero});x.E.mk('a',2.15);x.E.mk('b',1.5,2);x.E.setTarget('a');x.E.attack(false);ok(`${ko}: 골라 둔 적이 칼끝에 닿으면 더 가까운 적보다 먼저 친다`,count(x,'a')===1,x.E.hits);}
  {const x=world({hero,wall:true});x.E.mk('a',2.0);x.E.attack(false);ok(`${ko}: 벽 뒤 적에게는 늘어나지 않는다`,x.E.player.combo===0&&!x.E.hits.length);}
  {const x=world({hero});x.E.mk('a',2.15);x.E.attack(false);ok(`${ko}: 치고 나면 사거리는 다시 ${REACH}칸`,x.E.HEROES[hero].range===REACH,x.E.HEROES[hero].range);}
  {const x=world({hero,pre:"{const b=basicAttack;basicAttack=function(...a){const r=b.apply(this,a);hitEnemy(room.enemies.find(e=>e.id==='ring'),3,{kind:'skill'});return r;};}"});x.E.mk('a',2.15);x.E.mk('ring',2.35,2);x.E.attack(false);ok(`${ko}: 칼끝 바로 밖(2.35칸)이라도 기본 공격에 얹힌 스킬 피해는 맞는다`,count(x,'ring')===1,x.E.hits);}
  {const x=world({hero}),b=x.E.HEROES[hero],y=world({hero,on:false}).E.HEROES[hero];const {range:_,...p}=b,{range:__,...q}=y;ok(`${ko}: 사거리 말고 공격력·간격·종류는 그대로`,JSON.stringify(p)===JSON.stringify(q));}
  {const x=world({hero});x.E.mk('big',2.8,0,{radius:1.1});x.E.attack(true);ok(`${ko}: 몸집 큰 보스(반지름 1.1)는 몸 앞면이 닿으면 맞는다`,count(x,'big')===1);}});}
T('스킬',()=>{
 {const x=world({hero:'hwando'}),y=world({hero:'hwando',on:false});for(const z of [x,y]){z.E.mk('a',4.2);z.E.special();}ok('환도 Q: 4.2칸 적에게 예전과 똑같이 맞는다(스킬은 원거리)',count(x,'a')>0&&JSON.stringify(x.E.hits)===JSON.stringify(y.E.hits),x.E.hits);}
 {const x=world({hero:'slayer'}),y=world({hero:'slayer',on:false});for(const z of [x,y]){z.E.mk('a',2);z.E.mk('b',4.4);z.E.special();}ok('슬레이어 Q: 예전과 똑같이 맞는다',x.E.hits.length>0&&JSON.stringify(x.E.hits)===JSON.stringify(y.E.hits),[x.E.hits,y.E.hits]);}
 for(const hero of ['hwando','slayer']){const x=world({hero});x.E.mk('a',5);x.E.blast(4,0,1.8,9,x.E.VFX.burst);x.E.blast(4,0,1.8,9,x.E.VFX.flare);ok(hero+': 기본 공격 밖에서 부른 폭발(스킬)은 거리로 막지 않는다',count(x,'a')===2);}
 /* 기본 공격에 함께 나가는 스킬(묵월·혈침·슬레이어 W 피의 검기 등)은 기본 공격 함수 안에서 직접 피해를 준다 → 멀리 맞아야 한다 */
 for(const [hero,where] of [['hwando','pre'],['hwando','post'],['slayer','pre'],['slayer','post']]){const x=world({hero,[where]:"{const b=basicAttack;basicAttack=function(...a){const r=b.apply(this,a);hitEnemy(room.enemies.find(e=>e.id==='far'),3,{kind:'skill'});blast(6,0,1,3,'assets/skill.webp');return r;};}"});x.E.mk('near',1.2);x.E.mk('far',6);swing(x,1);ok(`${hero}: 기본 공격에 얹힌 스킬 피해는 6칸에서도 맞는다(${where==='pre'?'안쪽':'바깥쪽'} 덧씌우기)`,count(x,'far')===2,x.E.hits);}
 {const x=world({hero:'hwando'}),A=x.w.__STORYWORLD_HANDO_FINAL_R49__,at=d=>{x.E.room.enemies.length=0;x.E.mk('a',d);return !!A.autoTarget('e');};
  ok('자동 E(돌진)는 예전처럼 2.2칸 안의 적에게는 쓰지 않고, 그 밖이면 쓴다',!at(1.4)&&!at(2.19)&&at(2.3)&&at(3.7),[at(1.4),at(2.19),at(2.3)]);x.E.room.enemies.length=0;x.E.mk('a',1.4);ok('자동 Q·W·R 표적은 그대로',!!A.autoTarget('w')&&!!A.autoTarget('q')&&A.keep===1);
  ok('자동 공격 표적은 부르는 순간의 자리로 고른다(틱을 기다리지 않음): 2.05·2.2칸은 잡고 2.23칸은 안 잡는다',[2.05,2.2,2.23].map(d=>{x.E.room.enemies.length=0;x.E.mk('a',d);return !!A.autoTarget('a');}).join()==='true,true,false');}});
T('다른 영웅',()=>{const a=world({}).E.HEROES,b=world({on:false}).E.HEROES;ok('먼 거리 영웅 사거리는 그대로',Object.keys(b).filter(k=>!['hwando','slayer','neon','lauren'].includes(k)).every(k=>a[k].range===b[k].range)&&Object.keys(b).length>=8,Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v.range])));
 for(const hero of ['neon','lauren']){const x=world({hero}),y=world({hero,on:false});for(const z of [x,y]){z.E.mk('a',1.5);z.E.mk('b',3,.2);swing(z,12);}/* R3205: 사용자 2026-12-26 '네온과라우렌도 기본공격은 근접으로' */ok(hero+' 기본 공격은 창이 닿는 1.5칸만 맞고 3칸은 안 맞음(끄면 예전처럼 둘 다)',x.E.hits.some(h=>JSON.stringify(h).includes('"a"'))&&!x.E.hits.some(h=>JSON.stringify(h).includes('"b"'))&&y.E.hits.some(h=>JSON.stringify(h).includes('"b"')),[x.E.hits,y.E.hits]);}});
T('배치 영웅',()=>{/* 무한생존 배치 영웅은 자리 고정 원거리 타워(사용자 결정) — 예전 부채꼴 그대로 */
 const D=read('client-source','hero-defense-r720.js'),i=D.indexOf('function act('),act=D.slice(i,D.indexOf('\n\n',i)),reach=D.match(/^function reachPoint.*$/m)[0];
 const run=on=>{const x=world({hero:'hwando',on,post:`{const fin=Number.isFinite,G=(f,d)=>{try{return f();}catch(_){return d;}},stats={casts:{basic:0,q:0}},BEAT=1,tryQ=()=>false,trySlot=()=>false;${reach}\n${act}\nwindow.act=act;}`});
  x.E.player.r720Ally=true;const t=x.E.mk('a',6);x.E.mk('b',7.6);x.E.mk('c',6.2,.3);for(let k=0;k<6;k++){x.E.player.attackCD=0;x.w.act({tgt:t,beat:1e9},{range:7.6,pace:1},1);}return {h:x.E.hits,p:[x.E.player.x,x.E.player.y],r:x.E.HEROES.hwando.range};};
 const a=run(true),b=run(false);ok('배치 환도의 피해는 예전과 똑같다',a.h.length>0&&JSON.stringify(a.h)===JSON.stringify(b.h),[a.h.length,b.h.length]);ok('배치 영웅이 친 뒤 자리·사거리가 되돌아온다',a.p[0]===0&&a.p[1]===0&&a.r===REACH,a);});
T('밀림',()=>{const {world:W}=require('../r1559/world.cjs');const go=(hero,d,n=1)=>{const x=W({hero,files:['melee-reach-r1815.js','hit-sync-r1552.js','hit-impact-r1553.js']}),e=x.E.mk('a',d,0);for(let i=0;i<n;i++){x.E.attack(true);x.run(.8);}return {e,x};};
 for(const hero of ['hwando','slayer']){const p=go(hero,1.2).e.x-1.2;ok(hero+': 붙은 적(1.2칸)은 예전처럼 밀린다',p>.1,p);const q=go(hero,1.85,8).e.x;ok(hero+': 칼끝의 적을 사거리 밖으로 밀어내지 않는다',q<REACH,q);}});
T('끄기',()=>{const x=world({hero:'hwando',store:{'storyworld.r1815.meleeReach':'off'}});x.E.mk('a',3.2);swing(x,1);ok('끄면 예전 사거리로 돌아간다',x.E.HEROES.hwando.range===3.15&&count(x,'a')===1);});
const bad=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' :: '+JSON.stringify(c.detail).slice(0,260)));
console.log(`R1815 CPU: ${checks.length-bad.length}/${checks.length} 통과`);process.exit(bad.length?1:0);
