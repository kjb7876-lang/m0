// R4232 하드·헬에서 손전투 보상의 크기 검사: 피해 배수만 눌리고, 쉬움·보통·다른 모드는 한 자리도 안 바뀐다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const C=f=>{try{return fs.readFileSync(path.join(__dirname,'../../client-source',f),'utf8');}catch(_){return '';}};let n=0;const bad=[];const ok=(m,v)=>{n++;if(!v){bad.push(m);console.log('실패: '+m);}},near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
function world(tier,{auto=false,store={},layer='STORY',extra=''}={}){const el=[];const c={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},Math,Number,String,Object,JSON,Array,performance:{now:()=>0}};c.window=c;vm.createContext(c);
 vm.runInContext(`var auto=${auto},guide=${auto},time=0,route=[],layer='${layer}',room={layer:'${layer}',engaged:true,difficultyR63:'${tier}',enemies:[{x:1,y:0,hp:1e9}]${extra}},player={x:0,y:0,ego:0,hp:9,attackCD:0,blinkCD:0,specialCD:0},dealt=[],taken=[];function hitEnemy(e,v){dealt.push(v)}function hurt(d){taken.push(d);return'hit'}function tick(dt){time+=dt;for(const k of ['attackCD','ego'])player[k]=Math.max(0,player[k]-dt)}`,c);for(const f of ['power-flow-r4230.js','manual-bonus-r274.js'])vm.runInContext(C(f),c);return c;}
const R=(c,s)=>vm.runInContext(s,c),hit=c=>{R(c,'dealt=[];hitEnemy(room.enemies[0],100)');return R(c,'dealt[0]')/100;},ego=c=>{for(let i=0;i<4;i++)R(c,'player.ego=3;for(let i=0;i<420;i++)tick(1/60);player.ego=0;tick(1/60)');};
const base=world('normal');const b0=hit(base);ego(base);const b1=hit(base);
ok('보통은 예전 그대로 2.54배',near(b0,2.54));ok('쉬움도 그대로',near(hit(world('easy')),2.54));
for(const [t,lo,hi] of [['hard',1.35,1.6],['hell',1.7,2.1]]){const c=world(t),k=hit(c);ok(t+': 직접 싸우는 이점은 남되 눌린다('+k.toFixed(2)+')',k>=lo&&k<=hi);ego(c);const q=hit(c);ok(t+': EGO 를 켜면 여전히 더 세다('+q.toFixed(2)+')',q>k*1.2&&q<b1*.75);
 R(c,'taken=[];hurt(100)');const w=world('normal');ego(w);R(w,'taken=[];hurt(100)');ok(t+': 받는 피해 줄이기는 그대로',near(R(c,'taken[0]'),R(w,'taken[0]'),1e-6));}
ok('하드가 헬보다 더 눌린다(헬은 적 체력이 이미 세 배)',hit(world('hard'))<hit(world('hell')));
ok('반자동은 하드에서도 그대로 1배',near(hit(world('hard',{auto:true})),1));
for(const [m,o] of [['사몽',{layer:'DREAM'}],['무한생존',{extra:',survivalR600:true'}],['무한의 탑',{extra:',towerR1431:true'}],['사몽 구역',{extra:',samongR103:{}'}]])ok(m+'은 그대로',near(hit(world('hard',o)),2.54));
ok('끄면 하드도 예전 그대로',near(hit(world('hard',{store:{'storyworld.r4230.flow':'{"on":false}'}})),2.54));
{const c=world('hard');ok('화면 글도 실제 값을 말한다',R(c,'__STORYWORLD_POWER_FLOW_R4230__.shown(2.54)')===Math.round((hit(c)-1)*100));}
ok('아래 칩이 그 값을 쓴다',/shown/.test(C('manual-bonus-r274.js')));
// 하드의 적은 더 아프게 때린다: 적이 준 피해만, 하드 본편에서만
{const bite=(t,src,o={})=>{const c=world(t,o);R(c,"window.__STORYWORLD_CAMPAIGN_R63R1__={incomingDamageFactor:(s,t)=>s&&s.foe?1.2:1}");R(c,`taken=[];hurt(100,${src})`);return R(c,'taken[0]')/100;};
 const h=bite('hard','{foe:true}');ok('하드 적의 피해 1.25~1.6배('+h+')',h>=1.25&&h<=1.6);for(const t of ['easy','normal','hell'])ok(t+' 적의 피해는 그대로',near(bite(t,'{foe:true}'),1));ok('적이 아닌 피해(독·장치)는 그대로',near(bite('hard','{}'),1)&&near(bite('hard','undefined'),1));
 ok('무한생존 하드는 그대로',near(bite('hard','{foe:true}',{extra:',survivalR600:true'}),1));ok('끄면 그대로',near(bite('hard','{foe:true}',{store:{'storyworld.r4230.flow':'{"on":false}'}}),1));}
// 뿌리의 문지기 기준 싸움(R4093)은 제 난이도 배수를 따로 갖는다 → 켜져 있는 보스전에서는 겹치지 않는다
{const c=world('hard');R(c,"room.id='dist00';window.__STORYWORLD_CAMPAIGN_R63R1__={incomingDamageFactor:()=>1.2};window.__STORYWORLD_BOSS_DUEL_R4093__={inspect:()=>({on:true})}");ok('R4093 보스전에서는 누르지 않는다',near(hit(c),2.54));R(c,'taken=[];hurt(100,{foe:true})');ok('R4093 보스전에서는 적의 피해도 더 올리지 않는다',near(R(c,'taken[0]'),100));
 R(c,'room.engaged=false');ok('그 지역의 길 싸움에는 걸린다',hit(c)<1.6);R(c,"room.engaged=true;window.__STORYWORLD_BOSS_DUEL_R4093__={inspect:()=>({on:false})}");ok('R4093 이 꺼지면 다시 걸린다',hit(c)<1.6);}
console.log(JSON.stringify({ok:!bad.length,checks:n,failed:bad.length}));process.exit(bad.length?1:0);
