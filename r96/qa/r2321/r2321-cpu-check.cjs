// R2321 3D 몹이 죽을 때 2D 검은 그림이 옆에 한 번 더 나오던 것.
//  원인 둘: ① R2275 가 죽는 몸 명령에 r350 표시를 달았고 R1336 이 그 표시째 'enemy' 주인으로 옮겨, 3D 오버레이(r350 은 유령으로 보고 건너뜀)가 2D 몸을 빼지 못했다.
//           ② R2130 이 죽은 몸을 날려 보내는데 3D 몸은 제자리에 남았다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}};const near=(a,b,m)=>ok(Math.abs(a-b)<1e-6,m+' '+a+'/'+b);
const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const LOOK='assets/r1394/23-revived-buckler-comrade/idle_side4.webp',mark=rd('client-source/mob-death-r462.js').match(/^function markBody\(fx,from\)\{[\s\S]*?\n[^\n]*\n/m)[0],flyText=rd('client-source/action-r2130.js').match(/^const flightAt=.*$/m)[0];
function make({fly=true,action=true}={}){
 const win={__STORYWORLD_MOB3D_R1410__:{inspect:()=>({instances:[{id:'m1',visible:true},{id:'m2',visible:false}]})}};win.window=win;
 const sb={window:win,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,console,ctx:{commands:[]},time:10};vm.createContext(sb);
 vm.runInContext('const fin=v=>typeof v==="number"&&Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));'+flyText+';globalThis.__flightAt=flightAt;'+mark+';globalThis.__mark=markBody;',sb);
 if(action)win.__STORYWORLD_ACTION_R2130__={pure:{flightAt:sb.__flightAt}};
 sb.drawBurnDeath3=function(fx){const from=sb.ctx.commands.length;for(const p of ['https://h/m0/'+LOOK,'https://h/m0/assets/r462/smoke.webp'])sb.ctx.commands.push({kind:'image',sourcePath:p,owner:{kind:'scene',id:'scene',x:0,y:0}});sb.__mark(fx,from);};sb.drawBurnDeath3.__r462=true;
 vm.runInContext(rd('client-source/mob-3d-death-r1336.js'),sb);
 const draw=(fx,t)=>{sb.time=t;const k=sb.ctx.commands.length;sb.drawBurnDeath3(fx);return sb.ctx.commands.slice(k);};
 return {sb,win,draw,at:sb.__flightAt,fx:(o={})=>({sourceId:'m1',x:6,y:2,age:.05,r462:{look:{path:LOOK,name:'되살아난 방패동료'}},...(fly?{r2130Fly:{x:4,y:3,t:.4,h:.3,turn:1}}:{}),...o})};}
const body=C=>C.find(c=>c.sourcePath.includes(LOOK)),smoke=C=>C.find(c=>/smoke/.test(c.sourcePath));
{const w=make({fly:false}),C=w.draw(w.fx(),10),b=body(C);
 ok(b.owner.kind==='enemy'&&b.owner.id==='enemy:m1'&&b.owner.alive===false,'3D 몹의 죽는 몸은 enemy 주인');
 ok(!b.owner.r350,'R2275 의 r350 표시를 떼어 3D 오버레이가 2D 몸을 뺀다');near(b.owner.x,6,'날지 않으면 죽은 자리 x');near(b.owner.y,2,'날지 않으면 죽은 자리 y');
 ok(smoke(C).owner.kind==='scene'&&!smoke(C).owner.r350,'연기는 그대로');
 const D=body(w.draw(w.fx({sourceId:'m2'}),10));ok(D.owner.kind==='scene'&&D.owner.r350===true,'회귀: 2D 로 보이던 몹의 몸은 R2275 표시 그대로');}
{const w=make(),fx=w.fx();let b=body(w.draw(fx,10));near(b.owner.x,4,'날기 시작한 순간은 맞은 자리');near(b.owner.y,3,'날기 시작한 순간은 맞은 자리 y');
 b=body(w.draw(fx,10.2));const g=w.at(.5).go;ok(g>.5&&g<1,'가운데 '+g);near(b.owner.x,4+2*g,'나는 가운데 x');near(b.owner.y,3-g,'나는 가운데 y');ok(b.owner.r1336Dying===true,'나는 몸 표시');
 b=body(w.draw(fx,10.4));near(b.owner.x,6,'떨어진 자리 x');b=body(w.draw(fx,12));near(b.owner.x,6,'끝난 뒤에도 그 자리');b=body(w.draw(fx,9));near(b.owner.x,4,'경계: 시각이 거꾸로 가도 맞은 자리 밖으로 안 나감');}
{const w=make({action:false}),b=body(w.draw(w.fx(),10));near(b.owner.x,6,'경계: R2130 이 없으면 죽은 자리');}
{const w=make(),b=body(w.draw(w.fx({r2130Fly:{x:NaN,y:3,t:.4}}),10));near(b.owner.x,6,'경계: 날기 값이 깨지면 죽은 자리');const q=body(w.draw(w.fx({r2130Fly:{x:4,y:3,t:0}}),10));near(q.owner.x,6,'경계: 나는 시간 0');}
{const m=rd('client-source/mob-3d-hf-r1410.js').match(/^const bodyOwner=.*$/m);ok(!!m,'R1410 bodyOwner');if(m){const f=vm.runInNewContext('('+m[0].replace(/^const bodyOwner=/,'').replace(/;\s*(\/\/.*)?$/,'')+')');
 const a={owner:{x:4}},d={owner:{x:5,r1336Dying:true}},e={owner:{x:6,r1336Dying:true}};ok(f([a,d,e])===e.owner,'여러 겹이면 맨 끝(잔상이 아닌 몸)');ok(f([a])===a.owner,'살아 있을 때는 첫 줄');ok(f([d,a])===d.owner,'순서가 바뀌어도 죽는 몸');}
 ok(/const w0=bodyOwner\(b\.rows\)/.test(rd('client-source/mob-3d-hf-r1410.js'))||/b\.owner=bodyOwner\(b\.rows\)/.test(rd('client-source/mob-3d-hf-r1410.js')),'R1410 이 자리를 bodyOwner 로');}
for(const f of ['mob-3d-death-r1336.js','mob-3d-hf-r1410.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),'원본 = 사본 '+f);
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2321/r2321-cpu-check.cjs'),'CI 줄');
if(fail){console.log('R2321 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R2321 cpu-check PASS '+n);
