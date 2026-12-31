// R4039 문지기 싸움의 '맞는 몸 비우기'(R4038)를 둘만의 싸움으로 넓힌 보스 셋(거미동굴·물가·일곱 그림자)에도 켠다. node r96/qa/r4039/r4039-cpu-check.cjs
//  걷는 것은 먹과 타격 그림뿐이다. 뿌리 팔의 띠와 돌, 그것을 위해 지우던 공격 그림(R98·R163·R438·R1682)은 문지기에서만 다룬다.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..'),read=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return '';}};
let ok=0,bad=0;const t=(n,f)=>{let v=false,m='';try{v=f();}catch(e){m=' '+String(e&&e.message||e).slice(0,160);}if(v===true)ok++;else{bad++;console.log('실패 '+n+m+(v&&v!==true?' '+JSON.stringify(v).slice(0,200):''));}};
const src=read('client-source/gatekeeper-fx-r4038.js'),IDS=['mb-dist01','mb-dist02','mb-dist03'];
// o: id 보스, owns 둘만의 싸움이 맡는지(R4097. 'none' 이면 그 함수가 없는 옛 판), mode 보스 장면(R2951), first 첫 보스 무대(R2460), on 둘만의 싸움 켬, extra 같은 방의 다른 몹
function world(o={}){const W={console,Math,Number,JSON,Object,Array,String,Set,Map,WeakMap,WeakSet,Float32Array,Uint16Array,performance:{now:()=>0},localStorage:{getItem:()=>o.off?'off':null,setItem(){}},addEventListener(){}};W.window=W;W.globalThis=W;const id=o.id||'mb-dist01';
 const e={id:'x'+id,nativeId:id,boss:id==='dist00-boss',midboss:id!=='dist00-boss',hp:1000,maxHp:1000,x:10,y:10,attack:null};W.room={enemies:[...(o.extra||[]),e]};W.player={x:11,y:11,hp:100};W.time=5;W.__e=e;const log=W.__log={each:[],rubble:[],foe:[]};W.__mode=o.mode??'fight';W.__own=o.owns??true;W.__on=o.on??true;
 W.__STORYWORLD_HERO_SHADE_R1617__={kit:{each:f=>log.each.push(f),G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp:(v,a=0,b=1)=>v<a?a:v>b?b:v,host:()=>null,clock:()=>0,actor:()=>null}};
 W.__STORYWORLD_SOLID_FX_R4035__={rubble:(...a)=>{log.rubble.push(a);return true;}};W.__STORYWORLD_HERO_CLEAR_R4037__={foe:v=>log.foe.push(v)};W.__STORYWORLD_BOSS3D_R1590__={at:()=>null};
 W.__STORYWORLD_BOSS_DUEL_R4093__={inspect:()=>({on:W.__on,open:false}),...(o.owns==='none'?{}:{owns:q=>W.__own===true&&([...IDS,...(o.also||[])].includes(q.nativeId)||q.nativeId==='dist00-boss')&&q.hp>0})};
 W.__STORYWORLD_FIRST_BOSS_R2460__={inspect:()=>({mode:o.first??'sleep',stats:o.first?{cutsIn:0,deep:0}:null})};if(o.mode!==null)W.__STORYWORLD_BOSS_SCENES_R2951__={inspect:()=>({mode:W.__mode})};
 vm.createContext(W);vm.runInContext(src,W);W.Y=W.__STORYWORLD_GATEKEEPER_FX_R4038__;W.run=(dt=1/60)=>{W.time+=dt;for(const f of log.each)f({add(){}});return log.foe[log.foe.length-1]??null;};return W;}
const mv=(move,elapsed,more={})=>({id:'r4093:1',elapsed,angle:.6,committed:true,landed4093:2,r4093:{move,windup:{sweep:1,twin:.8,crush:1.5}[move],active:.16,recovery:1},...more});
const SW='assets/r945/hwando-ink-sweep.webp',ef=(id,k='effect',p='assets/x.webp',more={})=>({kind:'image',key:id,owner:{kind:k,id,...more},sourcePath:p}),ATTACK=[ef('r98:16:a'),ef('r163:pvfx-earth-rupture:24:1'),ef('r438:enemy:enemy-shockwave:3'),ef('r1682:slam:14:16','prop')],INK=n=>ef('i'+n,'effect',SW,{r1034Ink:true}),STAR=ef('r111:thread-slash:1');

for(const id of IDS){t(id+': 싸우는 동안 그 몸 위를 비운다',()=>{const W=world({id}),f=W.run();return!!f&&f.x===10&&f.y===10&&f.k>=.85&&f.tall>2.4&&f.tall<3.4&&f.wide>.9&&f.wide<1.6||f;});
 t(id+': 예고 동안에도, 벤 뒤에도 비어 있다',()=>{const W=world({id});W.run();W.__e.attack=mv('sweep',.3,{committed:false});const a=W.run(),c=W.Y.core();return a.k>=.85&&c.foe.k<=.35&&W.Y.inspect().tell===true;});}
t('문지기의 몸 크기는 그대로다',()=>{const W=world({id:'dist00-boss',first:'fight'}),f=W.run();return f.tall===2.75&&f.wide===1.08||f;});
t('심지(R4036)가 옅어지는 자리도 그 보스의 몸이다',()=>{const W=world({id:'mb-dist02'}),f=W.run(),c=W.Y.core();return c.foe.tall===f.tall&&c.foe.wide===f.wide/2;});
t('먹 자국은 벤 순간에만, 하나만 남는다',()=>{const W=world();W.run();return W.Y.sift([INK(1),INK(2),ef('body','enemy')]).length===1;});
t('가슴의 흰 별도 벤 순간에만',()=>{const W=world();W.run();return W.Y.sift([STAR]).length===0;});
t('이 보스들의 공격 그림은 그대로 둔다(대신할 띠와 돌이 없다)',()=>IDS.every(id=>{const W=world({id});W.run();return W.Y.sift(ATTACK).length===4;}));
t('먹과 공격 그림이 섞여 있으면 먹만 걷는다',()=>{const W=world();W.run();return W.Y.sift([ATTACK[0],INK(1),STAR,ATTACK[2]]).map(c=>c.key).join()==='r98:16:a,r438:enemy:enemy-shockwave:3';});
t('문지기에서는 예전처럼 공격 그림도 걷는다(회귀)',()=>{const W=world({id:'dist00-boss',first:'fight'});W.run();return W.Y.sift(ATTACK).length===0;});
t('돌 파편은 문지기에서만 튄다',()=>{const n=o=>{const W=world(o);W.run();for(const m of['crush','twin']){W.__e.attack=mv(m,1.52,{id:'r4093:'+m});for(let i=0;i<5;i++)W.run();}return W.__log.rubble.length;};return IDS.every(id=>n({id})===0)&&n({id:'dist00-boss',first:'fight'})>0;});
t('받아치기 불꽃은 세 보스에서도 센다',()=>{const W=world();W.run();W.__e.r4093={at:W.time};W.run();return W.Y.inspect().stats.sparks===1;});
t('벤 칼은 체력이 줄어든 것으로 안다(무대가 세지 않는 보스)',()=>{const W=world();const pts=[{j:1}];W.__STORYWORLD_HWANDO_INK_BAND_R2576__={pts:()=>pts};W.run();W.run(1);pts.push({j:2});W.__e.hp-=20;const f=W.run();return f.k<.6||f;});
// 켜지지 않아야 하는 때
t('둘만의 싸움이 그 보스를 맡지 않으면 쉰다',()=>{const W=world({owns:false});return W.run()===null&&W.Y.core()===null&&W.Y.sift(ATTACK).length===4;});
t('owns 가 없는 옛 판(R4097 전)에서는 아무 일도 없다',()=>{const W=world({owns:'none'});return W.run()===null&&W.Y.inspect().stats.errors===0;});
t('둘만의 싸움을 끄면 쉰다',()=>world({on:false}).run()===null);
t('보스 장면이 잠들었거나 없으면 쉰다',()=>world({mode:'sleep'}).run()===null&&world({mode:''}).run()===null&&world({mode:null}).run()===null);
t('넷째 보스(악마잔영)는 제 크기로 비운다',()=>{const W=world({id:'mb-dist04',also:['mb-dist04']}),f=W.run();return!!f&&f.tall===3&&f.wide===1.2||f;});
t('크기 표에 없어도 둘만의 싸움이 맡은 보스면 기본 크기로 비운다',()=>['mb-dist05','dist06-boss','mb-new'].every(id=>{const W=world({id,also:[id]}),f=W.run(),c=W.Y.core();return f?.tall===2.9&&f.wide===1.2&&f.k>=.85&&c.foe.wide===.6&&W.Y.sift(ATTACK).length===4&&W.Y.inspect().stats.errors===0;}));
t('이름이 객체의 기본 속성과 같은 적도 탈이 없다',()=>{const W=world({id:'constructor',also:['constructor']}),f=W.run();return f?.tall===2.9||f;});
t('문지기는 제 무대가 잠들어 있으면 기본 크기로도 켜지지 않는다',()=>world({id:'dist00-boss'}).run()===null);
t('싸움이 맡지 않은 보스는 건드리지 않는다',()=>world({id:'mb-dist04'}).run()===null);
t('죽으면 바로 놓는다',()=>{const W=world();W.run();W.__e.hp=0;return W.run()===null&&W.Y.core()===null;});
t('스스로 끄면 쉰다',()=>world({off:true}).run()===null);
t('싸움이 끝나 잠들면 놓는다',()=>{const W=world();W.run();W.__mode='sleep';return W.run()===null;});
t('앞의 문지기 무대가 덜 꺼져 있어도 새 보스를 찾는다',()=>{const W=world({first:'fight'}),f=W.run();return!!f&&f.tall>2.75||f;});
t('같은 방에 빈 칸·죽은 몹이 섞여도 찾는다',()=>{const W=world({extra:[null,{nativeId:'mb-dist02',hp:0,midboss:true},{id:'m',hp:5}]}),f=W.run();return!!f&&f.x===10&&W.Y.inspect().stats.errors===0;});
t('보스가 바뀌면 몸 크기도 바뀐다',()=>{const W=world({id:'mb-dist02'}),a=W.run(),e={...W.__e,nativeId:'mb-dist03',x:3};W.room.enemies=[e];const b=W.run();return b.x===3&&b.wide!==a.wide;});
t('적의 값은 읽기만 한다',()=>{const W=world();W.__e.attack=mv('sweep',.3);const a=JSON.stringify(W.__e);for(let i=0;i<9;i++)W.run();return JSON.stringify(W.__e)===a;});
t('게임에 싣는 벌과 원본이 같고, 자동 검사에 들어 있다',()=>!!src&&read('runtime-text/gatekeeper-fx-r4038.js')===src&&/r4039-cpu-check/.test(read('../.github/workflows/pages.yml')));
console.log(`R4039 CPU ${ok}/${ok+bad}`);process.exit(bad?1:0);
