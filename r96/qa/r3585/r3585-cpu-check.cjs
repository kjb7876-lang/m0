// R3585 입체 몹의 수묵(먹선·흰 테·센 명암)을 절반으로. CPU 검사: 실제 파일을 vm 에서 돌린다. 화면은 따로(헤드리스), 실제 그래픽카드는 미검증.
//  (사용자 2026-12-29 "지금 수묵풍이 몹에도 들어가서 뭔가 이질적인거아니야?" → 0·현재·1 비교 그림 → 카드 "절반으로 옅게")
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+'/'+b),near=(a,b,e,m)=>ok(Math.abs(a-b)<=e,m+' '+a+'/'+b);
const FILE='client-source/mob-ink-half-r3585.js',LIGHT='client-source/mob-light-r3580.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R3585 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
class V{constructor(x=0,y=0,z=0,w=0){Object.assign(this,{x,y,z,w});}}
class Mat{constructor(o={}){this.userData={};this.opacity=1;this.version=0;Object.assign(this,o);}set needsUpdate(v){if(v)this.version++;}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString();}
 clone(){const c=new Mat({name:this.name,opacity:this.opacity,color:this.color});c.userData=JSON.parse(JSON.stringify(this.userData));return c;}addEventListener(){}dispose(){}}
// 실제 몹 파일의 명암 식을 그대로 읽어 온다
const MOBS=fs.readdirSync(path.join(R,'client-source')).filter(f=>/^mob-3d-(hf-r1410|r13\d\d[a-z]?)\.js$/.test(f)).map(f=>({f,line:/gl_FragColor\.rgb=clamp\(\(mix\(vec3\(r\w+Luma\)[^;\n]*;/.exec(rd('client-source/'+f))?.[0],luma:/float r\w+Luma=[^;\n]*;/.exec(rd('client-source/'+f))?.[0]})).filter(q=>q.line);
const tone=q=>{const m=new Mat();m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n'+q.luma+'\n'+q.line);};m.customProgramCacheKey=()=>'tone-'+q.f;return m;};
const SH=()=>({uniforms:{},vertexShader:'void main() {\n}',fragmentShader:'void main() {\ngl_FragColor=vec4(1.);\n#include <colorspace_fragment>\n}'}),text=m=>{const s=SH();m.onBeforeCompile(s);return s.fragmentShader;};
// R4350(사용자 2026-12-31 "몹·보스 모두 빼기"): 둘레선은 기본으로 안 그린다. 여기서는 되돌리기를 켜고 예전 절반을 지키고, 안 그려지는 것은 qa/r4350 이 지킨다
function make({ls={},light=false}={}){if(ls!=='throw')ls={'storyworld.r4350.outline':'on',...ls};const win={},got=[];win.window=win;win.__STORYWORLD_BOSS_LIFE_R1484__={keep:3,apply:(...a)=>{got.push(a.length);return 9;}};win.__STORYWORLD_WALK_PACE_R2380__={flinch:()=>7};
 win.__STORYWORLD_PHASE1__={controller:{state:{three:{T:{Vector3:V,Vector4:V},scene:{},renderer:{render(){}}}}}};win.__STORYWORLD_HIT_IMPACT_R1553__={state:()=>null,inspect:()=>({prefs:{white:true}}),pure:{}};
 const sb={window:win,localStorage:{getItem:k=>{if(ls==='throw')throw Error('막힘');return ls[k]??null;},setItem(k,v){ls[k]=v;}},console,time:0,room:{},player:{x:0,y:0}};vm.createContext(sb);if(light)vm.runInContext(rd(LIGHT),sb);vm.runInContext(rd(FILE),sb);
 return {sb,win,got,api:win.__STORYWORLD_MOB_INK_R3585__,draw(i,e,dead=false,t=1){win.__STORYWORLD_WALK_PACE_R2380__.flinch(i,'idle',t);return win.__STORYWORLD_BOSS_LIFE_R1484__.apply(i,e,dead,t);}};}
const shell=(o,tag='r1410')=>({isMesh:true,name:tag+'-ink-shell',userData:{[tag+'Ink']:true},material:new Mat(o)}),mesh=m=>({isMesh:true,name:'body',userData:{},material:m});
const body=meshes=>({id:'m1',g:{parent:{}},actions:{},meshes,model:{traverse(f){meshes.forEach(f);}}}),E=(o={})=>({id:'m1',name:'뿌리 추적자',hp:10,...o});
// 셰이더 식을 그대로 셈으로 옮겨 본다
const run=(src,c)=>{const at=src.indexOf('gl_FragColor.rgb=mix(clamp(');const line=src.slice(at<0?src.search(/gl_FragColor\.rgb=clamp\(\(mix/):at);const L=c[0]*.2126+c[1]*.7152+c[2]*.0722,cl=v=>Math.min(1,Math.max(0,v)),now=c.map(v=>cl(((L*(1-.9)+v*.9)*1.2-.5)*1.22+.5));const m=/^gl_FragColor\.rgb=mix\(clamp\(gl_FragColor\.rgb\*1\.2,0\.0,1\.0\),clamp\(\(mix\(vec3\(r\w+Luma\),gl_FragColor\.rgb,\.9\)\*1\.2-\.5\)\*1\.22\+\.5,0\.0,1\.0\),(\d?\.\d+)\)/.exec(line);return m?c.map((v,k)=>cl(v*1.2)*(1-+m[1])+now[k]*+m[1]):now;};

// ① 감싸기
{const w=make();ok(w.api?.revision,'전역');eq(w.draw({},null),9,'돌려주는 값');eq(w.got[0],4,'인자 그대로');eq(w.win.__STORYWORLD_BOSS_LIFE_R1484__.keep,3,'다른 함수 보존');const f=w.win.__STORYWORLD_BOSS_LIFE_R1484__;vm.runInContext(rd(FILE),w.sb);eq(w.win.__STORYWORLD_BOSS_LIFE_R1484__,f,'두 번 실어도 한 번만');for(const x of [null,undefined,{},{g:{}},{g:{},actions:{},meshes:[]},{g:{},actions:{},meshes:[null,{userData:null}]}])w.draw(x,E());eq(w.api.inspect().stats.errors,0,'깨진 몸 '+w.api.inspect().lastError);}
{const sb={window:{},console};sb.window.window=sb.window;vm.createContext(sb);vm.runInContext(rd(FILE),sb);ok(true,'앞 파일이 없어도 멈추지 않음');}
// ② 먹선·흰 테: 진하기 절반, 여러 장면·여러 몹이 같은 재질을 써도 한 번만
{const w=make(),a=shell({}),b=shell({opacity:.6}),c=shell({opacity:.7}),i=body([mesh(tone(MOBS[0])),a,b,c]);for(let k=0;k<30;k++)w.draw(i,E(),false,k);near(a.material.opacity,.5,1e-9,'먹선 절반');near(b.material.opacity,.3,1e-9,'흰 테 절반');near(c.material.opacity,.35,1e-9,'넓은 테 절반');
 const j=body([mesh(i.meshes[0].material),{...a},{...b}]);w.draw(j,E({id:'m2'}));near(a.material.opacity,.5,1e-9,'같은 재질을 쓰는 다음 몹');const v=i.meshes[0].material.version;w.draw(j,E());eq(i.meshes[0].material.version,v,'다시 굽지 않음');
 // 쓰러지며 옅어지는 복사본은 원래 값에서 이어지고 다시 반으로 줄지 않음
 const k=a.material.clone(),q=shell({});q.material=k;w.draw(body([q]),E(),true);near(k.opacity,.5,1e-9,'옅어지는 복사본');}
for(const t of ['r1312','r1316','r1322c','r1382']){const w=make(),s=shell({},t);w.draw(body([s]),E());near(s.material.opacity,.5,1e-9,t+' 껍질');}
// ③ 몸 명암: 모든 몹 파일의 식이 바뀌고, 화면 값이 끔과 현재의 한가운데
ok(MOBS.length>=10,'명암 식을 가진 몹 파일 '+MOBS.length);
for(const q of MOBS){if(/r1315/.test(q.f))continue;const w=make(),m=tone(q),was=text(m);w.draw(body([mesh(m)]),E());const s=text(m);ok(s!==was&&s.includes('mix(clamp(gl_FragColor.rgb*1.2'),q.f+' 식이 바뀜');eq((s.match(/1\.22/g)||[]).length,1,q.f+' 한 번만');if(/Tint/.test(q.line))ok(/\)\*r\w+Tint;/.test(s),q.f+' 물들임 그대로');ok(m.customProgramCacheKey().startsWith('tone-')&&m.customProgramCacheKey()!=='tone-'+q.f,q.f+' 셰이더 열쇠');eq((s.match(/\(/g)||[]).length,(s.match(/\)/g)||[]).length,q.f+' 괄호 짝');
 for(const c of [[.05,.05,.05],[.2,.15,.1],[.4,.35,.3],[.7,.68,.6],[1,1,1],[0,0,0]]){const now=run(was,c),half=run(s,c),off=c.map(v=>Math.min(1,v*1.2));half.forEach((v,k)=>near(v,(now[k]+off[k])/2,1e-9,q.f+' '+c+' 한가운데'));}}
{const w=make(),m=new Mat(),src=text(m);w.draw(body([mesh(m)]),E());eq(text(m),src,'명암 식이 없는 재질(빛·이펙트)은 그대로');}
{const w=make(),m=[tone(MOBS[0]),tone(MOBS[1])];w.draw(body([mesh(m)]),E());ok(m.every(x=>text(x).includes('mix(clamp(')),'재질이 여럿인 몸');}
// ④ 끝 보스는 그대로, 중간 보스는 몹처럼
{const w=make(),m=tone(MOBS[0]),s=shell({});w.draw(body([mesh(m),s]),E({boss:true}));ok(!text(m).includes('mix(clamp('),'끝 보스 몸');eq(s.material.opacity,1,'끝 보스 먹선');w.draw(body([mesh(m),s]),E({midboss:true}));eq(s.material.opacity,.5,'중간 보스');}
// ⑤ 끄기, 저장소가 막힌 브라우저
{const w=make({ls:{'storyworld.r3585.ink':'off'}}),m=tone(MOBS[0]),s=shell({});w.draw(body([mesh(m),s]),E());eq(s.material.opacity,1,'끄면 먹선 그대로');ok(!text(m).includes('mix(clamp('),'끄면 몸 그대로');}
{const w=make({ls:'throw'}),s=shell({});w.draw(body([s]),E());eq(s.material.visible,false,'저장소가 막혀도 켜짐(둘레선은 R4350 대로 안 그림)');}
// ⑥ 맞은 흰빛·예고 빛(R3580)과 함께: 두 식이 다 남고, 빛은 옅어진 몸 위에 더해짐
{const w=make({light:true}),m=tone(MOBS[0]);w.draw(body([mesh(m)]),E());const s=text(m);ok(s.includes('mix(clamp(gl_FragColor.rgb*1.2')&&s.includes('r3580L.rgb;'),'둘 다 심김');ok(s.indexOf('r3580L.rgb;')>s.indexOf('mix(clamp('),'빛은 맨 뒤');ok(/r3580/.test(m.customProgramCacheKey())&&/r3585/.test(m.customProgramCacheKey()),'열쇠에 둘 다');}
// ⑦ 이어 붙이기
{const h=rd('runtime-text/index.html').split('\n'),at=f=>h.findIndex(l=>l.trim()==='<script src="./'+f+'"></script>');ok(at('mob-ink-half-r3585.js')>at('mob-light-r3580.js'),'스크립트 순서');ok(at('mob-ink-half-r3585.js')>at('boss-life-r1484.js'),'감쌀 함수 뒤');eq(rd(FILE),rd('runtime-text/mob-ink-half-r3585.js'),'실행 폴더 사본');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes("'mob-ink-half-r3585.js'"),'공개 검사 목록');ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r3585/r3585-cpu-check.cjs'),'CI 줄');}
console.log(fail?`R3585 cpu-check FAIL ${fail}/${n}`:`R3585 cpu-check OK ${n}`);process.exit(fail?1:0);
