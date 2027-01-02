// R4062 모든 보스 무대의 바닥 빛 세기: 새 보스전(#2209)으로 모든 보스가 무대 바닥을 비추게 되면서, 밝은 병원 바닥에서는 영웅 둘레가 희게 뜨고 어두운 무대에서는 거의 안 보였다.
//  r4062-measured.json = 세기 1(R4061)일 때 무대·국면마다 잰 값 [밝은 10% 전, 후, 200 넘는 넓이 전, 후, 바닥이 밝아진 양](헤드리스 960×540, 영웅 둘레 390~570×225~335, 온몸 내려찍기 빛).
//  빛은 바닥에 곱해지므로 세기를 바꾼 값은 곧은 셈으로 미리 안다. 고친 뒤 화면은 따로 다시 찍어 잰다. 실기기 GPU·자연 플레이는 미검증.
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
const M=JSON.parse(rd('qa/r4050/r4062-measured.json')),ZONES=Object.keys(M);
const at=(zone,o={})=>{const w=make({out:'hit',stage:{active:true,mode:'fight',zone},...o}),e=boss('crush');w.sb.room.enemies=[e];vm.runInContext('hurt',w.sb)(9,e);w.draw(10);eq(w.api.inspect().stats.errors,0,'오류 없음');return w;},base=flo(at('모르는 무대')),gain=z=>flo(at(z))/base;
ok(base>0,'모르는 무대는 R4061 그대로 켜짐');near(gain(undefined),1,'무대 이름이 없어도');near(gain('constructor'),1,'이름이 이상해도');
// ① 빠진 무대가 없다: 무대 빛(R3770)이 아는 곳은 모두 쟀다
{const s=rd('client-source/boss-light-r3770.js'),all=[...s.matchAll(/^ ?'?((?:dist|ep1|u20|last|kair|hando|murder|cult)[0-9a-z]*|sz115[-A-Z0-9]*)'?:/gm)].map(q=>q[1]);ok(all.length>=66,'무대 이름을 찾음 '+all.length);for(const z of all)ok(M[z]?.length>=1,'잰 값이 있음 '+z);}
// ② 영웅 둘레: 밝은 10% <175, 200 넘는 넓이 <3%. 빛이 없어도 이미 넘는 무대(병원 형광등 등)에서는 거의 보태지 않는다
for(const z of ZONES){const g=gain(z);for(const [o,n,ao,an] of M[z]){const p=o+(n-o)*g,a=ao+(an-ao)*g;ok(p<175||o>=168&&p-o<=6,z+' 밝은 10% '+o+' → '+p.toFixed(0)+' (세기 '+g.toFixed(2)+')');ok(a<3||ao>=2.7&&a-ao<=1,z+' 200 넘는 넓이 '+ao+' → '+a.toFixed(1));}}
// ③ 어두운 무대에서도 보인다: 여유가 있는 무대는 바닥이 평균 6 넘게 밝아지거나 가장 세게(1.6배 이상)
for(const z of ZONES){const g=gain(z),free=M[z].every(([o,n,ao,an])=>o+(n-o)*g<165&&ao+(an-ao)*g<2.2),r=M[z].reduce((a,v)=>a+v[4],0)/M[z].length*g;if(free)ok(r>=6||g>=1.6,z+' 바닥이 밝아진 양 '+r.toFixed(1)+' (세기 '+g.toFixed(2)+')');ok(g>=.15&&g<=1.75,z+' 세기의 한계 '+g);}
// ④ 회귀: 바닥의 세기만 바뀐다. 몸의 빛·넓이·차례는 무대마다 같고, 공격의 층(작은 것 < 큰 것)도 그대로. 자는 무대와 무대 없는 싸움·문지기는 손대지 않는다
{const a=at('ep1a09'),b=at('cult01');near(kOf(last(a)),kOf(last(b)),'몸의 빛');near(a.pool().scale.v[0],b.pool().scale.v[0],'넓이');eq(a.pool().renderOrder,-88990,'차례');ok(flo(a)>0,'밝은 무대도 꺼지지는 않음');
 for(const z of ['ep1a09','cult01','dist04']){const f=m=>{const w=make({out:'hit',stage:{active:true,mode:'fight',zone:z}}),e=boss(m);w.sb.room.enemies=[e];vm.runInContext('hurt',w.sb)(9,e);w.draw(10);return flo(w);};ok(f('crush')>f('chop')*1.4&&f('sweep')>f('chop')*1.4,'층 '+z);}
 const plain=flo(take('hit',boss('crush')));near(flo(at('ep1a09',{stage:{active:true,mode:'sleep',zone:'ep1a09'}})),plain,'자는 무대');near(flo(at('ep1a09',{stage:{active:false,mode:null,zone:'ep1a09'}})),plain,'무대 없음');
 const w=make({stage:{active:true,mode:'fight',zone:'ep1a09'}});w.hit(mob(),own({killed:true}));w.draw(10);eq(flo(w),0,'영웅이 친 빛은 몸에만');
 const g=make({stage:{active:true,mode:'fight',zone:'ep1a09'},out:'hit'}),o=new Obj();o.name='r2460-ground';g.scene.add(o);const e=boss('crush');g.sb.room.enemies=[e];vm.runInContext('hurt',g.sb)(9,e);g.draw(10);near(flo(g),plain*1.4,'문지기 무대의 바닥은 그대로');}
console.log((fail?'FAIL ':'OK ')+(n-fail)+'/'+n);process.exit(fail?1:0);
