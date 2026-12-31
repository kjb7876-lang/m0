// R4052 타격 빛: 칼이 닿은 곳에서 퍼지는 빛이 영웅·몹·바닥을 함께 비추는지 CPU 검사(사용자 2026-12-31 "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서").
//  화면 값은 헤드리스 촬영, 실기기 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+' / '+b),near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e,m+' '+a+' / '+b);
const FILE='client-source/strike-light-r4052.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R4052 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
const src=rd(FILE),act=rd('client-source/actor-light-r4050.js');
class V{constructor(...a){this.v=a;}set(...a){this.v=a;return this;}setScalar(s){this.v=[s,s,s];return this;}}
class Obj{constructor(g,m){this.geometry=g;this.material=m;this.userData={};this.layers={mask:1};this.position=new V(0,0,0);this.scale=new V(1,1,1);this.visible=true;this.parent=null;}updateMatrixWorld(){this.fresh=(this.fresh||0)+1;}}
const T={Vector4:V,Vector3:V,Mesh:Obj,ShaderMaterial:class{constructor(o){Object.assign(this,o);}},BufferGeometry:class{constructor(){this.a={};}setAttribute(k,v){this.a[k]=v;}setIndex(i){this.i=i;}},BufferAttribute:class{constructor(a,s){this.array=a;this.itemSize=s;}},CustomBlending:5,DstColorFactor:208,OneFactor:201,ZeroFactor:200,AddEquation:100,DoubleSide:2};
function make({ls={},level=1,stage=null,light=true,juice=true}={}){const win={},calls=[],hits=[];win.window=win;const scene={children:[],add(o){o.parent=this;this.children.push(o);}},gl={render(s){calls.push(['render',s]);return 7;}};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{T,scene,camera:{},renderer:gl}}}};const lamp=[];
 if(light)win.__STORYWORLD_ACTOR_LIGHT_R4050__={on:()=>true,strike:(...a)=>{lamp.push(a);}};
 if(juice)win.__STORYWORLD_HIT_JUICE_R1560__=Object.freeze({tag:1,onHit:(e,h)=>{hits.push([e,h]);return 'base';}});
 win.__STORYWORLD_FEEL_R1421__={flash:()=>level};if(stage)win.__STORYWORLD_BOSS_LIGHT_R3770__={inspect:()=>stage};
 let rolls=0;const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);M.random=()=>{rolls++;return .5;};const timers=[];
 const sb={window:win,Math:M,console,time:10,room:{id:'dist00'},player:{x:0,y:0,hp:5},localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=String(v);}},setInterval:f=>{timers.push(f);return 1;},document:{readyState:'complete'},performance:{now:()=>0}};
 vm.createContext(sb);vm.runInContext(src,sb);timers.forEach(f=>f());const draw=(t)=>{if(t!==undefined)sb.time=t;return gl.render(scene,{});};
 return{win,sb,scene,gl,lamp,hits,ls,draw,rolls:()=>rolls,api:win.__STORYWORLD_STRIKE_LIGHT_R4052__,hit:(e,h)=>win.__STORYWORLD_HIT_JUICE_R1560__.onHit(e,h),pool:()=>scene.children.find(o=>o.name==='r4052-floor-light')};}
const mob=(o={})=>({id:'a',x:2,y:0,hp:10,combatProfile:{spriteRect:{height:1}},...o}),own=(o={})=>({own:true,heavy:false,killed:false,dx:1,dy:0,...o});
const kOf=a=>a?.[4]?Math.max(...a[4]):0;
// ① 밝기 곡선: 닿는 순간 가장 밝고 곧 꺼진다
{const {at,RULE}=make().api.pure;near(at(0,1,.13),1,'닿는 순간 가득');eq(at(.13,1,.13),0,'끝나면 0');eq(at(-.01,1,.13),0,'앞선 시간은 0');for(const b of [NaN,Infinity,undefined])eq(at(b,1,.13),0,'이상한 시간 '+b);
 let last=2;for(let t=0;t<.13;t+=.01){const v=at(t,1,.13);ok(v<=last&&v>=0,'줄기만 함 '+t.toFixed(2));last=v;}ok(at(.033,1,RULE.len)>.35,'한 장(1/30초) 뒤에도 보임');ok(RULE.len<=.16&&RULE.long<=.26,'번쩍임이 길게 남지 않음');ok(RULE.killed>RULE.heavy&&RULE.heavy>RULE.plain,'세기 차례');}
// ② 맞으면 닿은 쪽에 켜지고, 원래 하던 일은 그대로 한다
{const w=make(),e=mob(),h=own();eq(w.hit(e,h),'base','원래 값을 돌려줌');ok(w.hits.length===1&&w.hits[0][0]===e&&w.hits[0][1]===h,'원래 길도 그대로 부름');eq(w.win.__STORYWORLD_HIT_JUICE_R1560__.tag,1,'다른 이름은 그대로');
 eq(w.draw(10),7,'그림은 그대로 나감');const a=w.lamp.at(-1);ok(a&&a[0]>1&&a[0]<2,'몹의 맞은 쪽(영웅 쪽) '+a?.[0]);near(a[1],0,'옆으로 안 벗어남');ok(a[2]>.4&&a[2]<1.6,'가슴 높이 '+a[2]);ok(a[3]>1&&a[3]<4,'닿는 거리 '+a[3]);ok(kOf(a)>.2,'켜짐 '+kOf(a));
 const f=w.pool();ok(f&&f.visible,'바닥도 밝아짐');eq(f.material.blending,5,'바닥 그림에 곱해지는 빛');eq(f.material.blendSrc,208,'곱하기');eq(f.material.blendDst,201,'더하기');ok(f.material.depthWrite===false&&f.userData.r1055Skip===true&&f.userData.r451===true,'먹선·국지 조명이 건드리지 않음');eq(f.renderOrder,-12,'바닥 뒤, 몸 앞');
 const k0=kOf(a);w.draw(10.05);ok(kOf(w.lamp.at(-1))<k0&&kOf(w.lamp.at(-1))>0,'옅어짐');w.draw(10.5);eq(kOf(w.lamp.at(-1)),0,'꺼짐');eq(w.pool().visible,false,'바닥도 꺼짐');const m=w.lamp.length;w.draw(10.6);w.draw(10.7);eq(w.lamp.length,m,'꺼진 뒤에는 일하지 않음');}
// 이미 밝은 곳은 더 태우지 않는다(심사 기준: 영웅 둘레에서 밝기 200 을 넘는 넓이 3% 아래. 밝은 정원에서 3.5% 가 나왔다). 셰이더 글의 셈을 그대로 돌려 본다
{const a=act.indexOf('vec3 v=r4052C*('),r=act.indexOf('return c+v*',a),line=act.slice(a,act.indexOf(';',r)+1);ok(a>0&&r>a,'타격 빛 셈을 찾음');const js=line.replace(/max\(([cv])\.r,max\(\1\.g,\1\.b\)\)/g,'$1').replace('vec3 v=r4052C*','let v=').replace('float h=','let h=').replace('return c+v*','return v*');ok(!/[a-z]\.[rgb]\b/.test(js),'한 값으로 바꿈 '+js.slice(0,90));
 const cl=(v,p,q)=>Math.min(q,Math.max(p,v)),add=new Function('c','f','k','q','clamp','smoothstep','max','min',js),A=(c,q=0)=>add(c,.8,.9,q,cl,(p,z,v)=>{const u=cl((v-p)/(z-p),0,1);return u*u*(3-2*u);},Math.max,Math.min);
 ok(A(.25)>.25,'어두운 몸은 확 밝아짐 '+A(.25).toFixed(2));ok(A(.05,1)>.15,'까만 몸은 가장자리가 탐 '+A(.05,1).toFixed(2));for(const q of [0,1]){ok(A(.8,q)<.03,'이미 밝은 곳은 그대로 '+A(.8,q).toFixed(3));for(let c=0;c<=1.0001;c+=.05)ok(A(c,q)>=0&&c+A(c,q)<=Math.max(c,.80)+.06,'밝기 '+c.toFixed(2)+' 가 하얗게 안 뜸 '+(c+A(c,q)).toFixed(2));}
 ok(make().api.pure.RULE.floor<=1,'바닥은 두 배를 넘지 않음');}
// ③ 센 한 방·마지막 한 방은 더 밝고 길다. 잇단 약한 타격은 눈부시지 않게 옅다
{const g=(h,t=10)=>{const w=make();w.hit(mob(),own(h));w.draw(t);return kOf(w.lamp.at(-1));};ok(g({heavy:true})>g({}),'센 타격');ok(g({killed:true})>=g({heavy:true}),'마지막 한 방');ok(g({killed:true},10.15)>0&&g({},10.15)===0,'길이');
 const w=make();w.hit(mob(),own());w.draw(10);const a=kOf(w.lamp.at(-1));w.draw(10.2);w.sb.time=10.2;w.hit(mob(),own());w.draw(10.2);const b=kOf(w.lamp.at(-1));ok(b<a&&b>0,'잇단 타격은 옅게 '+b+' < '+a);w.sb.time=12;w.hit(mob(),own());w.draw(12);near(kOf(w.lamp.at(-1)),a,'쉬었다 치면 다시 가득');}
// ④ 한꺼번에 여럿: 빛은 하나, 가장 센 것
{const w=make();w.hit(mob({x:2}),own());w.hit(mob({id:'b',x:-2}),own({dx:-1,killed:true}));w.hit(mob({id:'c',x:2,y:2}),own());w.draw(10);const a=w.lamp.at(-1);ok(a[0]<0,'가장 센 한 방 자리 '+a[0]);eq(w.scene.children.length,1,'바닥 빛도 하나');}
// ⑤ 켜지지 말아야 할 때
{for(const [m,o,h] of [['내 타격이 아님',{},{own:false}],['번쩍임 설정 0',{level:0},{}],['끔',{ls:{'storyworld.r4052.strike':'off'}},{}]]){const w=make(o);eq(w.hit(mob(),own(h)),'base',m+' 원래 길');w.draw(10);ok(!w.lamp.some(a=>kOf(a)>0)&&!w.pool()?.visible,m+' 이면 안 켜짐');}
 const w=make({level:.5});w.hit(mob(),own());w.draw(10);const f=make();f.hit(mob(),own());f.draw(10);near(kOf(w.lamp.at(-1)),kOf(f.lamp.at(-1))*.5,'번쩍임 설정을 따름');
 const s=make({stage:{active:true,mode:'fight'}});s.hit(mob(),own());s.draw(10);ok(kOf(s.lamp.at(-1))>0&&!s.pool()?.visible,'보스 무대에서는 바닥은 무대가 맡고 몸만');const z=make({stage:{active:true,mode:'sleep'}});z.hit(mob(),own());z.draw(10);ok(z.pool()?.visible,'보스가 자는 방은 보통 방');
 for(const e of [null,mob({x:NaN}),mob({y:undefined})]){const q=make();eq(q.hit(e,own()),'base','이상한 적');q.draw(10);ok(!q.lamp.some(a=>a.slice(0,4).some(v=>!Number.isFinite(v))),'이상한 자리를 안 넘김');eq(q.api.inspect().stats.errors,0,'오류 없음');}
 const h=make();eq(h.hit(mob(),{own:true}),'base','방향이 없는 타격');h.draw(10);ok(h.lamp.at(-1).slice(0,4).every(Number.isFinite),'방향이 없어도 자리는 있음');
 const r=make();r.hit(mob(),own({killed:true}));r.sb.room={id:'dist01'};r.draw(10.01);ok(!r.lamp.some(a=>kOf(a)>0),'방을 옮기면 꺼짐');const b=make();b.hit(mob(),own());b.draw(3);ok(!b.lamp.some(a=>kOf(a)>0),'시간이 되돌아가면 꺼짐');
 for(const o of [{light:false},{juice:false}]){const q=make(o);q.draw(10);eq(q.api.inspect().stats.errors,0,'짝이 없어도 멈추지 않음');}
 const c=make();c.hit(mob(),own());c.draw(10);c.api.set(false);c.draw(10.01);eq(kOf(c.lamp.at(-1)),0,'끄면 바로 꺼짐');eq(c.ls['storyworld.r4052.strike'],'off','끔 저장');}
// ⑥ 큰 몹은 빛도 높고 넓게, 그래도 한도 안
{const at=h=>{const w=make();w.hit(mob({combatProfile:{spriteRect:{height:h}}}),own());w.draw(10);return w.lamp.at(-1);};ok(at(3)[2]>at(1)[2]&&at(3)[3]>=at(1)[3],'큰 몹');ok(at(99)[2]<=2&&at(99)[3]<=4,'한도');}
// ⑦ 몸 셰이더(R4050): 자리·빛깔 값, 국지 조명이 없는 방에서도, 0 이면 그대로
{const lit=act.slice(act.indexOf('vec3 r4050Lit('));ok(act.includes('uniform vec4 r4052P')&&/uniform vec\d r4052C|,r4052C/.test(act),'셰이더 값');ok(/r4052P\s*:\s*\{value/.test(act)&&/r4052C\s*:\s*\{value/.test(act),'모든 몸이 같은 값을 함께 씀');ok(act.includes('strike'),'넣는 길');
 ok(lit.indexOf('r4052Hit(')>=0,'몸 빛에서 부름');ok(act.includes('if(r4052P.w<=0.)return c;'),'꺼지면 아무 일도 안 함');}
// ⑧ 규칙과 배선
ok(!/Math\.random/.test(src),'게임 난수 안 씀');ok(!/\.hp\s*[-+*]?=[^=]|player\.\w+\s*=[^=]/.test(src),'체력·영웅에 적지 않음');ok(!/drop-shadow|ctx\.filter/.test(src),'필터 안 씀');
{const F='strike-light-r4052.js',h=rd('runtime-text/index.html'),R0=path.join(R,'..'),tag=f=>h.indexOf('<script src="./'+f+'"></script>');ok(fs.existsSync(path.join(R,'runtime-text',F))&&rd('runtime-text/'+F)===src,'원본 = 배포본');ok(tag(F)>tag('actor-light-r4050.js')&&tag(F)>tag('strike-focus-r3790.js'),'차례');
 for(const p of ['runtime-inputs.json','runtime-manifest.json'])ok(rd(p).includes(F),p);ok(fs.readFileSync(path.join(R0,'scripts/verify-r96-public.py'),'utf8').includes(F),'공개 확인 목록');ok(fs.readFileSync(path.join(R0,'.github/workflows/pages.yml'),'utf8').includes('r4052-cpu-check.cjs'),'CI');}
console.log('R4052 cpu-check '+(fail?'FAIL':'OK')+' '+(n-fail)+'/'+n);process.exit(fail?1:0);
