// R4061 앞쪽 보스 무대의 바닥 빛: 기준 싸움 방식(R4093)으로 싸우는 보스가 친 순간, 무대 바닥도 그 크기만큼 밝아진다.
//  까닭: 무대 빛(R3770)이 서 있으면 타격 바닥 빛을 통째로 숨겨서, 무대가 있는 여섯 보스의 큰 한 방이 바닥에는 안 보였다(문지기 싸움은 보임).
//  화면 밝기(영웅 둘레 밝은 10% <175, 200 넘는 넓이 <3%)와 비용은 촬영으로 따로 잰다. 실기기 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+' / '+b),near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e,m+' '+a+' / '+b);
const src=rd('client-source/strike-light-r4052.js');
class V{constructor(...a){this.v=a;}set(...a){this.v=a;return this;}setScalar(s){this.v=[s,s,s];return this;}}
class Obj{constructor(g,m){this.geometry=g;this.material=m;this.userData={};this.layers={mask:1};this.position=new V(0,0,0);this.scale=new V(1,1,1);this.visible=true;this.parent=null;}updateMatrixWorld(){this.fresh=(this.fresh||0)+1;}}
const T={Vector4:V,Vector3:V,Mesh:Obj,ShaderMaterial:class{constructor(o){Object.assign(this,o);}},BufferGeometry:class{constructor(){this.a={};}setAttribute(k,v){this.a[k]=v;}setIndex(i){this.i=i;}},BufferAttribute:class{constructor(a,s){this.array=a;this.itemSize=s;}},CustomBlending:5,DstColorFactor:208,OneFactor:201,ZeroFactor:200,AddEquation:100,DoubleSide:2};
function make({ls={},level=1,stage=null,light=true,juice=true,out='hit',noHurt=false}={}){const win={},calls=[],hits=[];win.window=win;const scene={children:[],add(o){o.parent=this;this.children.push(o);}},gl={render(s){calls.push(['render',s]);return 7;}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{T,scene,camera:{},renderer:gl}}}};const lamp=[];
 if(light)win.__STORYWORLD_ACTOR_LIGHT_R4050__={on:()=>true,strike:(...a)=>{lamp.push(a);}};
 if(juice)win.__STORYWORLD_HIT_JUICE_R1560__=Object.freeze({tag:1,onHit:(e,h)=>{hits.push([e,h]);return 'base';}});
 win.__STORYWORLD_FEEL_R1421__={flash:()=>level};if(stage)win.__STORYWORLD_BOSS_LIGHT_R3770__={inspect:()=>stage};
 let rolls=0;const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);M.random=()=>{rolls++;return .5;};const timers=[];
 const sb={window:win,Math:M,console,time:10,room:{id:'dist00'},player:{x:0,y:0,hp:5},localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=String(v);}},setInterval:f=>{timers.push(f);return 1;},document:{readyState:'complete'},performance:{now:()=>0}};
 const took=[];if(!noHurt){sb.hurt=function(d,q,...r){took.push([d,q,...r]);if(sb.boom)throw Error('boom');return out;};sb.hurt.mark=7;}sb.player.x=0;
 vm.createContext(sb);vm.runInContext(src,sb);timers.forEach(f=>f());const draw=(t)=>{if(t!==undefined)sb.time=t;return gl.render(scene,{});};
 return{took,win,sb,scene,gl,lamp,hits,ls,draw,rolls:()=>rolls,api:win.__STORYWORLD_STRIKE_LIGHT_R4052__,hit:(e,h)=>win.__STORYWORLD_HIT_JUICE_R1560__.onHit(e,h),pool:()=>scene.children.find(o=>o.name==='r4052-floor-light')};}
const mob=(o={})=>({id:'a',x:2,y:0,hp:10,combatProfile:{spriteRect:{height:1}},...o}),own=(o={})=>({own:true,heavy:false,killed:false,dx:1,dy:0,...o});
const kOf=a=>a?.[4]?Math.max(...a[4]):0;
const boss=(move,o={})=>({id:'g',x:2,y:0,hp:900,boss:true,combatProfile:{spriteRect:{height:2}},attack:move?{elapsed:.8,r4093:{move,windup:.65,active:.14,recovery:.75}}:{elapsed:.8},...o});
const flo=w=>{const f=w.pool();return f&&f.visible?Math.max(...f.material.uniforms.uC.value.v):0;},last=w=>w.lamp.at(-1);
const take=(out,e,t=10)=>{const w=make({out}),r=vm.runInContext('hurt',w.sb)(9,e,'x');w.draw(t);return Object.assign(w,{r});};
const ST={active:true,mode:'fight'},MOVES=['chop','twin','sweep','crush'];
const on=(e,o={})=>{const w=make({out:'hit',stage:ST,...o});w.sb.room.enemies=[e];vm.runInContext('hurt',w.sb)(9,e);w.draw(10);eq(w.api.inspect().stats.errors,0,'오류 없음');return w;};
// ① 무대에서 친 순간 바닥이 켜지고, 큰 것이 더 밝고 넓다. 몸 빛은 그대로
{const v=Object.fromEntries(MOVES.map(m=>{const w=on(boss(m));return[m,{f:flo(w),r:w.pool()?.scale.v[0]||0,k:kOf(last(w))}];}));
 for(const m of MOVES){ok(v[m].f>0,'무대 바닥이 켜짐 '+m);near(v[m].k,kOf(last(take('hit',boss(m)))),'몸 빛은 그대로 '+m);}
 ok(Math.min(v.sweep.f,v.crush.f)>=Math.max(v.chop.f,v.twin.f)*1.5,'큰 것이 또렷이 밝음 '+JSON.stringify(v));ok(v.crush.r>v.sweep.r&&v.sweep.r>v.chop.r,'넓이도 셋');ok(MOVES.every(m=>v[m].f<=.7)&&v.crush.f>=.4,'하얗게 타지 않되 보임 '+v.crush.f);
 /* 여섯 무대를 재 보니 한가운데만 밝으면 영웅 둘레가 희게 뜬다: 무대에서는 보통 바닥보다 옅고 넓게 */const H=w=>w.pool()?.material.uniforms.uH.value||0;ok(H(on(boss('crush')))>H(take('hit',boss('crush')))*1.5,'더 고르게 퍼짐');ok(on(boss('crush')).pool().scale.v[0]>=take('hit',boss('crush')).pool().scale.v[0]*1.4,'무대 바닥 넓게');ok(flo(on(boss('crush')))<flo(take('hit',boss('crush'))),'더 옅음');}
// ② 그리는 자리: 무대 바닥(차례 -89010~-89000, 층 3) 바로 위, 몸과 이펙트 아래. 탑의 결투단에서는 들린 만큼 올라간다
{const q=on(boss('crush')).pool();ok(!!q,'판');if(q){eq(q.layers.mask,8,'층 3');ok(q.renderOrder>-89000&&q.renderOrder<-80000,'무대 바닥 위, 나머지 아래 '+q.renderOrder);ok(q.position.v[1]>.03&&q.position.v[1]<.1,'무대 바닥보다 조금 위 '+q.position.v[1]);}
 const w=make({out:'hit',stage:ST});w.win.__STORYWORLD_BOSS_ROOMS_R3080__={lift:()=>.5};w.sb.room.enemies=[boss('crush')];vm.runInContext('hurt',w.sb)(9,w.sb.room.enemies[0]);w.draw(10);near(w.pool()?.position.v[1]??0,(q?.position.v[1]??9)+.5,'들린 단');}
// ③ 빠르게 사라지고 예고에는 안 켜진다. 빗나가 땅을 친 것과 받아친 것도 보인다
{const w=on(boss('crush'));w.draw(10.12);ok(flo(w)>0,'.12초에는 보임');w.draw(10.251);eq(flo(w),0,'.25초 안에 꺼짐');
 const z=make({stage:ST});z.sb.room.enemies=[boss('crush')];for(let t=10;t<11.5;t+=.05)z.draw(t);eq(flo(z),0,'예고 동안에는 안 켜짐');
 const s=make({stage:ST});s.api.slam(3,1,'sweep');s.draw(10);ok(flo(s)>0&&s.pool().position.v[0]===3,'빗나가 땅을 친 자리');
 ok(flo(on(boss('chop'),{out:'parried'}))>0,'받아친 순간');eq(flo(on(boss('crush'),{out:'ignored'})),0,'안 닿음');}
// ④ 그대로 두는 것: 영웅이 친 빛(잦아서 바닥이 깜빡인다), 이름표 없는 보스(무대 예순 곳은 R3770 이 심사받은 그대로), 자는 무대, 무대 없는 싸움, 문지기 무대, 끔
{const w=make({stage:ST});w.hit(mob(),own({killed:true}));w.draw(10);ok(kOf(last(w))>0&&flo(w)===0,'영웅이 친 빛은 몸에만');
 for(const o of ['hit','parried']){const e=boss(null,{midboss:true,combatProfile:{spriteRect:{height:2},attackShape:{windup:1.4}}}),q=on(e,{out:o});ok(kOf(last(q))>0&&flo(q)===0,'이름표 없는 보스는 몸에만 '+o);}
 const plain=take('hit',boss('crush')),nap=on(boss('crush'),{stage:{active:true,mode:'sleep'}});near(flo(nap),flo(plain),'자는 무대');eq(nap.pool().renderOrder,plain.pool().renderOrder,'보통 바닥의 차례');eq(plain.pool().layers.mask,4,'보통 바닥의 층');
 eq(flo(on(boss('crush'),{ls:{'storyworld.r4052.strike':'off'}})),0,'끔');eq(flo(on(boss('crush'),{level:0})),0,'번쩍임 0');near(flo(on(boss('crush'),{level:.5})),flo(on(boss('crush')))/2,'번쩍임 절반');}
// ⑤ 앞 빛이 남긴 것이 다음 빛에 섞이지 않는다: 무대에서 보스 → 영웅, 무대가 끝난 뒤
{const w=on(boss('crush'));w.hit(mob(),own({killed:true}));w.draw(10.2);w.sb.time=10.3;w.hit(mob(),own({killed:true}));w.draw(10.3);eq(flo(w),0,'보스 빛 뒤의 영웅 빛');
 const s=take('hit',boss('crush'));s.win.__STORYWORLD_BOSS_LIGHT_R3770__={inspect:()=>ST};s.draw(10.02);eq(s.pool().layers.mask,8,'무대가 켜지면 무대 층으로');s.win.__STORYWORLD_BOSS_LIGHT_R3770__={inspect:()=>({active:false})};s.draw(10.04);eq(s.pool().layers.mask,4,'무대가 꺼지면 보통 층으로');eq(s.scene.children.filter(o=>o.name==='r4052-floor-light').length,1,'판은 하나');}
console.log((fail?'FAIL ':'OK ')+(n-fail)+'/'+n);process.exit(fail?1:0);
