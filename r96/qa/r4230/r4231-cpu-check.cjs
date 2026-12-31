// R4231 버티는 힘 검사: 하드·헬의 몹이 계속 맞아도 공격을 이어 가는지, 쉬움은 그대로인지, 끊기는 길이 남아 있는지 본다. PART=1 이면 진짜 게임(빌드된 site)으로 전후를 잰다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const C=f=>{try{return fs.readFileSync(path.join(__dirname,'../../client-source',f),'utf8');}catch(_){return '';}};
let n=0;const bad=[];const ok=(m,v)=>{n++;if(!v){bad.push(m);console.log('실패: '+m);}};
const SRC=C('poise-r4231.js'),M=C('mob-density-r3740.js');
function world(tier,{store={},layer='STORY',extra=''}={}){const c={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},Math,Number,String,Object,JSON,Set,Map,WeakMap,Array};c.window=c;vm.createContext(c);
 vm.runInContext(`var time=10,layer=${JSON.stringify(layer)},player={x:0,y:0,hp:777,skillAnim:0},room={id:'dist03',layer:${JSON.stringify(layer)},difficultyR63:${JSON.stringify(tier)},squadsR373:true,enemies:[]${extra}};function hitEnemy(e,v){e.hp-=v;return true}function tickEnemies(){}
 function mk(o={}){const e={id:'m'+room.enemies.length,x:1,y:0,hp:1000,maxHp:1000,cd:0,squadR373:'q',attack:null,...o};room.enemies.push(e);return e}
 function swing(e,u=.1){e.attack={elapsed:u,shape154:{windup:1},committed:false};return e.attack}
 /* sec 초 동안 초당 k 번, 한 번에 최대 체력의 d 만큼 때린다. 공격은 1초 준비, 끊기지 않으면 닿고 .6초 뒤 다시 */
 function fight(e,sec,k,d){let land=0,start=0,cut=0,next=0,rest=0;const dt=1/30;for(let i=0;i<sec*30;i++){time+=dt;e.cd-=dt;if(e.attack){e.attack.elapsed+=dt;if(e.attack.elapsed>=1){land++;e.attack=null;e.cd=.6;}}else if(e.cd<=0){swing(e,0);start++;}
  if(time>=next){next=time+1/k;const a=e.attack;hitEnemy(e,e.maxHp*d,{});e.hp=e.maxHp;if(a&&!e.attack)cut++;}}return{land,start,cut}}`,c);
 vm.runInContext(M,c);if(SRC)vm.runInContext(SRC,c);return c;}
const R=(c,s)=>vm.runInContext(s,c);
try{
 ok('새 파일이 있다',!!SRC);
 const F=t=>R(world(t),'fight(mk(),30,3,.12*1.5)');const e=F('easy'),h=F('hard'),l=F('hell'),m=F('normal');console.log(JSON.stringify({easy:e,normal:m,hard:h,hell:l}));
 ok('하드: 계속 맞아도 시작한 공격의 넷 중 셋은 닿는다',h.land/h.start>=.75);ok('헬: 열에 아홉은 닿는다',l.land/l.start>=.85);ok('난이도가 높을수록 덜 끊긴다',l.cut<=h.cut&&h.cut<m.cut+1&&h.cut<e.cut);
 {const c=world('easy',{store:{'storyworld.r4231.poise':'{"on":false}'}});const o=R(c,'fight(mk(),30,3,.12*1.5)');ok('쉬움은 이 파일이 없을 때와 같다',JSON.stringify(o)===JSON.stringify(e));}
 {const k=m.cut/Math.max(1,e.cut);ok('보통은 많이 달라지지 않는다(끊김이 쉬움의 절반 이상)',k>=.5);}
 // 끊기는 길은 남는다: 준비 초반의 큰 한 방
 for(const t of ['normal','hard','hell']){const c=world(t);ok(t+': 준비 초반의 큰 한 방은 끊는다',R(c,`(()=>{const e=mk();swing(e,.05);hitEnemy(e,900,{});return e.attack===null})()`));
  ok(t+': 내리치기 직전에는 평타로 못 끊는다',R(c,`(()=>{const e=mk();swing(e,.95);hitEnemy(e,900,{});return e.attack!==null})()`));}
 {const c=world('hard');ok('끊긴 뒤 한동안은 또 끊기지 않는다',R(c,`(()=>{const e=mk();swing(e,.05);hitEnemy(e,900,{});e.hp=1000;time+=5;swing(e,.05);hitEnemy(e,900,{});return e.attack!==null})()`));}
 // 밀림: 처음 몇 대는 그대로, 이어 맞으면 버틴다, 쉬면 돌아온다
 {const c=world('hard'),P='__STORYWORLD_POISE_R4231__';R(c,'var E=mk()');ok('첫 한 대의 밀림은 그대로',R(c,`${P}.push(E)`)===1);R(c,'for(let i=0;i<5;i++){hitEnemy(E,1,{});time+=.15}');ok('이어 맞으면 밀림이 줄어 다가온다',R(c,`${P}.push(E)`)<=.3);R(c,'time+=4');ok('맞지 않고 쉬면 밀림이 돌아온다',R(c,`${P}.push(E)`)===1);
  R(c,'for(let i=0;i<5;i++){hitEnemy(E,1,{});time+=.15};time=0');ok('시간이 되감겨도 버팀이 남지 않는다',R(c,`${P}.push(E)`)===1);}
 {const c=world('easy');R(c,'var E=mk();for(let i=0;i<9;i++)hitEnemy(E,1,{})');ok('쉬움은 밀림도 그대로',R(c,'__STORYWORLD_POISE_R4231__.push(E)')===1);}
 for(const [k,o] of [['보스',{boss:true}],['중간보스',{midboss:true}]]){const c=world('hell');R(c,`var E=mk(${JSON.stringify(o)});for(let i=0;i<9;i++)hitEnemy(E,1,{})`);ok(k+'는 건드리지 않는다',R(c,'__STORYWORLD_POISE_R4231__.push(E)')===1);}
 {const c=world('hell',{layer:'DREAM'});R(c,'var E=mk();for(let i=0;i<9;i++)hitEnemy(E,1,{})');ok('사몽은 그대로',R(c,'__STORYWORLD_POISE_R4231__.push(E)')===1);}
 {const c=world('hell',{extra:',survivalR600:true'});R(c,'var E=mk();for(let i=0;i<9;i++)hitEnemy(E,1,{})');ok('무한생존은 그대로',R(c,'__STORYWORLD_POISE_R4231__.push(E)')===1);}
 /* r2440 boss 검사 실패의 까닭(12-31): 보스 곁의 분신·부하가 안 밀리고 버티면 보스가 걸을 자리를 잃고 되돌아선다 */
 for(const [k,o] of [['보스',"boss:true"],['중간보스',"midboss:true"]]){const c=world('hell'),P='__STORYWORLD_POISE_R4231__';R(c,`var E=mk(),B=mk({${o},x:3,y:0});for(let i=0;i<9;i++)hitEnemy(E,1,{})`);ok(k+' 곁의 부하는 전처럼 밀린다',R(c,`${P}.push(E)`)===1);
  R(c,'B.x=40');ok(k+'가 멀면 버틴다',R(c,`${P}.push(E)`)<1);R(c,'B.x=3;B.hp=0');ok('쓰러진 '+k+' 곁에서는 버틴다',R(c,`${P}.push(E)`)<1);R(c,"B.hp=9;B.spawnState='hidden'");ok('아직 숨은 '+k+' 곁에서는 버틴다',R(c,`${P}.push(E)`)<1);}
}catch(e){bad.push(String(e.message));console.log('실패(멈춤): '+e.message);}
ok('밀어내는 두 곳이 버팀을 묻는다',/POISE_R4231/.test(C('play-r113.js'))&&/POISE_R4231/.test(C('hit-impact-r1553.js')));
{const Q=path.join(__dirname,'../..'),rd=f=>{try{return fs.readFileSync(path.join(Q,f),'utf8');}catch(_){return '';}};ok('빌드에 이어져 있다',!!SRC&&rd('runtime-text/poise-r4231.js')===SRC&&rd('runtime-text/index.html').includes('<script src="./poise-r4231.js"></script>')&&rd('../scripts/verify-r96-public.py').includes('poise-r4231.js')&&rd('../.github/workflows/pages.yml').includes('r4231-cpu-check.cjs'));}
console.log(JSON.stringify({ok:!bad.length,checks:n,failed:bad.length}));process.exit(bad.length?1:0);
