// R4054 타격 빛의 층: 받아치기가 가장 세고, 문지기의 큰 한 방은 바닥까지, 예고 때는 켜지 않는지 CPU 검사(기준 싸움 환도 대 뿌리의 문지기, 박자표 R4093).
//  화면 값은 헤드리스 촬영, 실기기 GPU·자연 플레이는 미검증.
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
// ① 받아치기: 원래 값을 그대로 돌려주고, 모든 빛 가운데 가장 세다. 칼이 부딪힌 자리(영웅과 상대 사이)에 켜진다
{const e=boss('twin'),w=take('parried',e);eq(w.r,'parried','원래 값');ok(w.took.length===1&&w.took[0][0]===9&&w.took[0][1]===e&&w.took[0][2]==='x','받은 값을 그대로 넘김');eq(vm.runInContext('hurt.mark',w.sb),7,'앞선 표시를 이어받음');
 const a=last(w);ok(a&&a[0]>.2&&a[0]<1.4&&Math.abs(a[1])<1e-6,'둘 사이 '+a?.[0]);const g=h=>{const q=make();q.hit(mob(),own(h));q.draw(10);return kOf(last(q));};ok(kOf(a)>g({killed:true})*1.1&&g({killed:true})>=g({heavy:true})&&g({heavy:true})>g({}),'층: 가벼운 칼 < 센 칼 <= 마지막 < 받아치기 '+[g({}),g({heavy:true}),g({killed:true}),kOf(a)].map(v=>v.toFixed(2)));
 w.draw(10.14);ok(kOf(last(w))>0,'.14초에는 보임');w.draw(10.251);eq(kOf(last(w)),0,'.25초 안에 꺼짐');ok(!w.pool().visible,'바닥도');}
{for(const s of [{owner:'g'},{enemyId:'g'},{sourceId:'g'}]){const w=make({out:'parried'});w.sb.room.enemies=[boss('chop')];vm.runInContext('hurt',w.sb)(9,s);w.draw(10);ok(last(w)?.[0]>.2,'날아온 것의 주인을 찾음 '+JSON.stringify(s));}
 for(const s of [undefined,null,{},{owner:'none'},'x']){const w=make({out:'parried'});vm.runInContext('hurt',w.sb)(9,s);w.draw(10);ok(kOf(last(w))>0&&last(w).slice(0,4).every(Number.isFinite),'상대를 몰라도 영웅 자리에 '+JSON.stringify(s));eq(w.api.inspect().stats.errors,0,'오류 없음');}}
// ② 문지기가 때린 순간: 큰 한 방(sweep·crush)은 작은 것(chop·twin)보다 세고 바닥이 더 밝다. 받아치기보다는 약하다
{const v=m=>{const w=take('hit',boss(m));return[kOf(last(w)),flo(w)];},[c,cf]=v('chop'),[tw]=v('twin'),[s,sf]=v('sweep'),[k,kf]=v('crush');ok(c>0&&tw>0,'작은 것도 켜짐');ok(s>c&&k>=s,'큰 것이 셈 '+[c,s,k].map(q=>q.toFixed(2)));ok(sf/s>cf/c*1.1&&kf/k>cf/c*1.1,'큰 것은 바닥 몫이 더 큼');const p=take('parried',boss('chop'));ok(kOf(last(p))>k,'받아치기가 가장 셈');ok(kf<=1.25&&flo(p)<=1.25,'바닥이 하얗게 타지 않음 '+kf.toFixed(2)+' '+flo(p).toFixed(2));
 /* R4055: 넷의 크기가 달라 보이게. 쓸기는 짧은 내려치기보다 넓게, 온몸 내려찍기가 가장 넓게. 몸이 읽는 거리와 바닥 그림의 넓이가 같다 */
 {const R=m=>{const w=take('hit',boss(m));return[last(w)[3],w.pool().scale.v[0]];},[rc,pc]=R('chop'),[rt]=R('twin'),[rs,ps]=R('sweep'),[rk,pk]=R('crush');ok(rs>=rc*1.12&&rs>=rt*1.12,'쓸기가 내려치기보다 넓음 '+[rc,rt,rs,rk]);ok(rk>rs&&rk<=4.4,'내려찍기가 가장 넓음 '+rk);ok(pc===rc&&ps===rs&&pk===rk,'바닥도 같은 넓이');ok(sf<=1.25&&sf>=cf*1.6,'쓸기 바닥은 또렷하되 하얗지 않음 '+[cf,sf].map(q=>q.toFixed(2)));}
 const b=take('blocked',boss('crush'));ok(kOf(last(b))>0,'막아도 닿은 빛');}
/* R4055: 문지기의 가시 박힘(.5초마다 체력 조금)은 주인이 문지기라 예고 중에도 '문지기가 때린 빛'을 켰다. 문지기 몸이 직접 친 것만 켠다 */
{for(const m of ['chop','twin','sweep','crush'])for(const s of [{owner:'g',kind:'r87',r87ThornDot:true},{owner:'g',kind:'field'},{enemyId:'g'},{sourceId:'g'}])for(const o of ['hit','blocked']){const w=make({out:o});w.sb.room.enemies=[boss(m)];vm.runInContext('hurt',w.sb)(1.5,s);w.draw(10);ok(!w.lamp.some(a=>kOf(a)>0)&&!w.pool()?.visible,'몸이 직접 친 것이 아니면 안 켜짐 '+m+' '+o+' '+JSON.stringify(s));}
 const w=make({out:'parried'});w.sb.room.enemies=[boss('chop')];vm.runInContext('hurt',w.sb)(1.5,{owner:'g',r87ThornDot:true});w.draw(10);ok(!w.lamp.some(a=>kOf(a)>0),'가시 박힘은 받아친 빛도 아님');}
// ③ 켜지지 말아야 할 때: 안 닿음, 이름표가 없는 공격(다른 보스·몹은 그대로), 모르는 이름, 예고
{for(const o of ['ignored','invulnerable','missed',null,false]){const w=take(o,boss('crush'));ok(!w.lamp.some(a=>kOf(a)>0),'안 닿음 '+o);}
 for(const e of [boss(null),boss('toString'),boss('nope'),{id:'m',x:1,y:0,hp:3},boss('chop',{x:NaN})]){const w=take('hit',e);ok(!w.lamp.some(a=>kOf(a)>0),'그대로 두는 공격');eq(w.api.inspect().stats.errors,0,'오류 없음');}
 {const w=make();w.sb.room.enemies=[boss('crush')];for(let t=10;t<11.5;t+=.05)w.draw(t);ok(!w.lamp.some(a=>kOf(a)>0),'예고 동안에는 안 켜짐');}
 for(const o of [{level:0},{ls:{'storyworld.r4052.strike':'off'}}]){const w=make({...o,out:'parried'});eq(vm.runInContext('hurt',w.sb)(9,boss('chop')),'parried','꺼도 원래 값');w.draw(10);ok(!w.lamp.some(a=>kOf(a)>0),'번쩍임 0·끔');}
 const x=make();x.sb.boom=true;let threw=false;try{vm.runInContext('hurt',x.sb)(1,boss('chop'));}catch(_){threw=true;}ok(threw,'원래 길의 오류를 삼키지 않음');eq(make({noHurt:true}).api.inspect().stats.errors,0,'hurt 가 없어도 멈추지 않음');}
// R4056: 이름표가 없는 다른 보스·중간보스도 무기나 몸으로 직접 친 순간에는 켜진다. 크기는 영웅이 읽은 예고의 길이로 셋(짧음 < 넓음 < 온몸). 일반 몹·장판·탄·독·장면 공격은 그대로
{const B=(w,o={},a={})=>({id:'b',x:2,y:0,hp:900,midboss:true,combatProfile:{spriteRect:{height:2},attackShape:{windup:w}},attack:{id:'k',elapsed:w,...a},...o}),lit=(e,s=e,out='hit')=>{const w=make({out});w.sb.room.enemies=[e];vm.runInContext('hurt',w.sb)(9,s);w.draw(10);eq(w.api.inspect().stats.errors,0,'오류 없음');return w;},K=w=>[kOf(last(w)),last(w)?.[3]||0];
 const [s,sr]=K(lit(B(.64))),[m,mr]=K(lit(B(1.02))),[l,lr]=K(lit(B(1.42)));ok(s>0&&m>s&&l>m,'예고가 길수록 셈 '+[s,m,l]);ok(mr>sr&&lr>mr,'넓기도 '+[sr,mr,lr]);
 for(const [q,want] of [[.89,s],[.9,m],[1.29,m],[1.3,l],[9,l],[.05,s]])near(K(lit(B(q)))[0],want,'경계 '+q);
 near(K(lit(B(.64,{},{castWindup150:1.4})))[0],l,'실제 예고(castWindup150)가 먼저');near(K(lit(B(.64,{},{shape154:{windup:1.02}})))[0],m,'그다음 그 공격의 모양');
 for(const o of [{midboss:false,boss:true},{midboss:false,miniBoss:true}])ok(K(lit(B(.64,o)))[0]>0,'보스 표시 '+JSON.stringify(o));
 {const e=B(1.02);near(K(lit(e,{id:'k',owner:'b',ownerId:'b',attack:e.attack}))[0],m,'무기가 닿았다고 알리는 길(병원)');}
 const none=(w,t)=>ok(!w.lamp.some(a=>kOf(a)>0),t);none(lit(B(.64,{midboss:false})),'일반 몹');for(const q of [0,-1,NaN,Infinity,undefined,null,'x'])none(lit(B(q)),'예고를 모르면 안 켬 '+q);none(lit(B(.64,{attack:null})),'공격 중이 아님');none(lit(B(.64,{hp:0})),'이미 쓰러짐');
 for(const q of [{owner:'b',type:'field'},{r1346:1,r3050:'x',source:'b',enemy:'b'},{owner:'b',r87ThornDot:true},{owner:'b',attack:{id:'old'}},{owner:'b',type:'status',periodic:true}])none(lit(B(1.4),q),'직접 친 것이 아님 '+JSON.stringify(q));for(const o of ['ignored','invulnerable','missed'])none(lit(B(1.4),undefined,o),'안 닿음 '+o);
 /* 보스 무대(R3770)는 이미 밝다(영웅 둘레 상한 175): 하얗게 보태지 않고 옅고 더 붉게. 자는 무대와 문지기 이름표는 그대로 */
 {const go=(e,stage)=>{const w=make({out:'hit',stage});w.sb.room.enemies=[e];vm.runInContext('hurt',w.sb)(9,e);w.draw(10);return last(w);},Y=a=>a[4][0]*.2126+a[4][1]*.7152+a[4][2]*.0722,warm=a=>a[4][0]/a[4][2],n=go(B(.64)),st=go(B(.64),{active:true,mode:'fight'}),z=go(B(.64),{active:true,mode:'sleep'});ok(Y(st)<=Y(n)*.68&&Y(st)>=Y(n)*.45,'무대에서는 옅게 '+(Y(st)/Y(n)).toFixed(2));ok(warm(st)>warm(n)*1.2,'더 붉게');near(Y(z),Y(n),'자는 무대는 그대로');near(Y(go(boss('chop'),{active:true,mode:'fight'})),Y(go(boss('chop'))),'이름표는 그대로');}
 const t=boss('chop');t.attack.castWindup150=1.4;near(K(lit(t))[0],s,'이름표가 있으면 이름표가 먼저');ok(kOf(last(lit(B(1.4),undefined,'parried')))>l,'받아치기가 가장 셈');}
// ④ 빗나간 내려찍기도 땅에 닿는 순간 바닥을 비춘다(R4093 이 닿는 순간 부른다)
{const w=make();eq(w.api.slam(3,1,'crush'),true,'땅을 침');w.draw(10);const a=last(w);near(a[0],3,'그 자리');near(a[1],1,'그 자리 y');ok(flo(w)>0,'바닥 빛');for(const q of [[NaN,1,'crush'],[1,1,'nope'],[1,1],[1,undefined,'sweep'],[1,1,'constructor']])eq(make().api.slam(...q),false,'이상한 값 '+q);
 const z=make({out:'parried'});vm.runInContext('hurt',z.sb)(9,boss('crush'));z.api.slam(3,1,'crush');z.draw(10);ok(last(z)[0]<2,'받아치기 빛을 덮지 않음');}
// ⑤ 보스 몸(그림판, R1590)도 닿은 쪽 가장자리가 빛난다. 그 판의 등불 값은 장면마다 새로 적히므로 그리기 바로 앞에 얹기만 한다
{const card=(x,y,o={})=>{const q=new Obj(null,{uniforms:{uLamp:{value:{x:-.6,y:.8,z:.5,w:.1,set(...a){[this.x,this.y,this.z,this.w]=a;}}},uLampC:{value:{x:1,y:.95,z:.86,w:1,set(...a){[this.x,this.y,this.z,this.w]=a;}}}}});q.name='r1590-boss3d-card';q.position={x,y:1,z:y};Object.assign(q,o);return q;};
 const go=(q,f,t=10)=>{const w=make({out:'parried'});w.sb.project=(x,y)=>({x:(x-y)*32,y:(x+y)*16});w.scene.children.push(q);f(w);w.draw(t);return w;},U=q=>q.material.uniforms;
 {const q=card(2,0),w=go(q,w=>w.hit(mob(),own({heavy:true})));const l=U(q).uLamp.value,c=U(q).uLampC.value;ok(l.z>1&&l.z<=1.5,'가장자리가 켜짐 '+l.z);ok(l.x<-.3,'영웅이 선 화면 왼쪽에서 옴 '+l.x);near(Math.hypot(l.x,l.y),1,'방향 길이');eq(l.w,.1,'닿는 폭은 그대로');eq(c.w,1,'깊이 값은 그대로');ok(c.x>1.2&&c.x<=2.4&&c.x>c.z,'달궈진 쇠 빛 '+c.x);
  l.set(-.6,.8,.5,.1);c.set(1,.95,.86,1);w.draw(10.5);eq(l.z,.5,'꺼지면 안 건드림');eq(c.x,1,'꺼지면 빛깔도');}
 const z=(f,t)=>{const q=card(2,0);go(q,f,t);return U(q).uLamp.value.z*U(q).uLampC.value.x;};ok(z(w=>vm.runInContext('hurt',w.sb)(9,boss('chop')))>z(w=>w.hit(mob(),own())),'받아치기가 더 셈');ok(z(w=>w.hit(mob(),own({heavy:true})),10.12)<z(w=>w.hit(mob(),own({heavy:true}))),'옅어짐');
 for(const [m,q] of [['멀리 선 보스',card(12,0)],['안 보이는 판',card(2,0,{visible:false})],['다른 그림',card(2,0,{name:'r1590-boss3d-shade'})]]){go(q,w=>w.hit(mob(),own()));eq(U(q).uLamp.value.z,.5,m+' 은 그대로');}
 {const q=card(2,0);q.material.uniforms={};const w=go(q,w=>w.hit(mob(),own()));eq(w.api.inspect().stats.errors,0,'값이 없는 판');ok(kOf(last(w))>0,'다른 빛은 그대로');}
 {const q=card(2,0),w=make();w.scene.children.push(q);w.hit(mob(),own());w.draw(10);ok(Number.isFinite(U(q).uLamp.value.x+U(q).uLamp.value.y),'화면 자리를 몰라도 셈이 섬');eq(w.api.inspect().stats.errors,0,'오류 없음');}}
// ⑥ 뿌리의 문지기 무대(R2460)는 제 바닥 그림을 나중에 덮는다 → 그 위, 뿌리 아래에 깐다. 다른 방은 예전 자리
{const g=(v)=>{const w=make(),q=new Obj(null,{});q.name='r2460-ground';q.visible=v;w.scene.children.push(q);w.hit(mob(),own());w.draw(10);return w.pool();},a=g(true),b=g(false);ok(a.layers.mask===8&&a.renderOrder>-89000&&a.renderOrder<-88000&&a.position.v[1]>.03,'무대 바닥 위 '+[a.layers.mask,a.renderOrder,a.position.v[1]]);ok(b.layers.mask===4&&b.renderOrder===-12&&b.position.v[1]===.012,'무대가 없으면 예전 자리');}
// 어두운 바닥에서는 바닥 몫을 올린다: 문지기 무대 1.4배, 동굴 1.15배(심사 권고: 거미굴에서 먼지와 섞여 안 보임). 몸이 받는 빛은 그대로
{const g=(o={})=>{const w=make();if(o.ground){const q=new Obj(null,{});q.name='r2460-ground';w.scene.children.push(q);}if(o.place)w.win.__STORYWORLD_LOCAL_LIGHT_R451__={inspect:()=>({place:o.place})};if(o.bad)w.win.__STORYWORLD_LOCAL_LIGHT_R451__={inspect(){throw Error('x');}};w.hit(mob(),own());w.draw(10);eq(w.api.inspect().stats.errors,0,'오류 없음');return[flo(w),kOf(last(w))];},n0=g();
 near(g({ground:true})[0]/n0[0],1.4,'문지기 무대',1e-6);near(g({place:'cave'})[0]/n0[0],1.15,'동굴',1e-6);for(const o of [{place:'out'},{place:'in'},{bad:true}])near(g(o)[0],n0[0],'다른 방은 그대로');near(g({ground:true})[1],n0[1],'몸은 그대로');near(g({place:'cave'})[1],n0[1],'몸은 그대로');}
// ⑦ 규칙
ok(!/Math\.random/.test(src)&&!/\.hp\s*[-+*]?=[^=]|player\.\w+\s*=[^=]/.test(src),'난수·체력·영웅에 안 적음');ok(rd('runtime-text/strike-light-r4052.js')===src,'원본 = 배포본');ok(fs.readFileSync(path.join(R,'..','.github/workflows/pages.yml'),'utf8').includes('r4054-cpu-check.cjs'),'CI');
console.log('R4054 cpu-check '+(fail?'FAIL':'OK')+' '+(n-fail)+'/'+n);process.exit(fail?1:0);
