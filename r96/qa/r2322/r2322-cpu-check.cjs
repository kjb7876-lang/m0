// R2322 새 3D 몹이 겨눌 때 몸은 한 걸음 물러나는데 발밑 접촉 그림자(R206)는 앞에 남던 것 — 그림자가 발을 따라간다.
//  모델(부조 인형)이 제 발이 얼마나 옮겨 갔는지 재서(R1410 step) R206 에 알려 준다. 판정·위치는 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},near=(a,b,m)=>ok(Math.abs(a-b)<1e-6,m+' '+a+' / '+b);
const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
// ---- R1410: 발 자리 재기 ----
class V{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}applyMatrix4(m){return m(this);}}
const src=rd('client-source/mob-3d-hf-r1410.js'),cut=src.match(/^\/\/ R2322[^\n]*\n([\s\S]*?)\n\/\/ R2322 끝/m);ok(!!cut,'R1410 에 발 자리 재기(footRow·stepOf)');
if(cut){const F=vm.runInNewContext('(T=>{'+cut[1]+';return{footRow,stepOf};})')({Vector3:V});
 // 발 둘(x -.2, .4)과 몸통. sh = 뼈가 옮긴 양
 const mesh=(sh=0,world=v=>v)=>{const P=[[-.2,0],[.4,.02],[0,1],[.9,1.7],[-.8,.9]];return{geometry:{attributes:{position:{count:P.length}}},matrixWorld:world,getVertexPosition(k,v){return v.set(P[k][0]+(P[k][1]<.5?sh:0),P[k][1],0);}};};
 const row=F.footRow(mesh());near(row.x,.1,'발 가운데');ok(row.list.length===2&&row.list.includes(0)&&row.list.includes(1),'바닥에 닿은 점만 고름(몸통·든 팔은 뺌)');
 const inst=(o,q={})=>({visible:true,pose:'attack',card:{view:{v:'S',m:1},art:'0',by:{S0:o,S1:o},foot:{S0:row,S1:row,x:row.x}},g:{updateMatrixWorld(){}},...q});
 let s=F.stepOf(inst(mesh(0)));near(s.x,0,'안 움직이면 0');near(s.y,0,'안 움직이면 0');
 s=F.stepOf(inst(mesh(-.3)));near(s.x,-.3,'물러난 만큼');
 // 돌고 커진 몸: 게임 좌표로 바꿔 준다(세계 z = 게임 y)
 s=F.stepOf(inst(mesh(-.3,v=>v.set(5+v.y*0+v.z,v.y,7-2*v.x))));near(s.x,0,'돌린 몸 x');near(s.y,.6,'돌린 몸 y(배율 2)');
 ok(F.stepOf(inst(mesh(-.3),{pose:'walk'}))===null,'걷거나 설 때는 그대로(걸음마다 그림자가 흔들리지 않게)');
 ok(F.stepOf(inst(mesh(-.3),{visible:false}))===null,'3D 가 안 보이면 그대로');ok(F.stepOf(null)===null&&F.stepOf({visible:true,pose:'attack'})===null,'경계: 없는 몸·부조가 아닌 3D');
 ok(F.stepOf(inst(mesh(-.3),{card:{...inst(mesh()).card,view:{v:'F',m:1}}}))===null,'앞·뒤 모습은 발이 옆으로 안 옮겨 가니 그대로');
 ok(F.stepOf(inst(mesh(NaN)))===null,'경계: 깨진 값');ok(Math.abs(F.stepOf(inst(mesh(-9))).x)<=1.2+1e-9,'경계: 멀리 튀지 않음');}
ok(/step:id=>/.test(src),'R1410 이 step 을 내놓음');
// ---- R206: 그림자 자리 ----
function ground(api){const E=[],win=api===undefined?{}:{__STORYWORLD_MOB3D_R1410__:api};win.window=win;const g={owner:{kind:'enemy',id:'enemy:a'},globalAlpha:1,p:[],save(){},restore(){},beginPath(){this.p=[];},moveTo(x,y){this.p.push([x,y]);},lineTo(x,y){this.p.push([x,y]);},closePath(){},ellipse(){},fill(){E.push({owner:this.owner,p:this.p});},scope(o,f){const w=this.owner;this.owner=o;try{f();}finally{this.owner=w;}}};
 const sb={window:win,localStorage:{getItem:()=>null,setItem(){}},console,ctx:g,time:1,zoom:1,project:(x,y)=>({x:100*(x-y),y:50*(x+y)}),drawEnemy(e){sb.shadow(0,0,30,{});},shadow(){}};vm.createContext(sb);vm.runInContext(rd('client-source/mob-ground-r206.js'),sb);
 return e=>{E.length=0;sb.drawEnemy({id:'a',hp:5,x:3,y:2,spawnState:'active',name:'수호기사',...e});if(E.length!==1)return E.length;const p=E[0].p,m=i=>p.reduce((s,q)=>s+q[i],0)/p.length;return{x:m(0),y:m(1),kind:E[0].owner.kind};};}
{let q=ground(undefined)({});near(q.x,100,'회귀: 3D 가 없으면 몹 자리 x');near(q.y,250,'회귀: 몹 자리 y');ok(q.kind==='contact','접촉 겹');
 let asked=null;q=ground({step:id=>{asked=id;return{x:-.3,y:.1};}})({});near(q.x,60,'발을 따라감 x');near(q.y,240,'발을 따라감 y');ok(asked==='a','그 몹의 id 로 물음');
 q=ground({step:()=>null})({});near(q.x,100,'null 이면 몹 자리');q=ground({})({});near(q.x,100,'경계: step 없는 옛 판');
 q=ground({step(){throw Error('x');}})({});ok(q.x===100,'경계: 3D 쪽 오류여도 그림자는 몹 자리에');
 ok(ground({step:()=>({x:-.3,y:.1})})({hp:0})===0,'회귀: 죽은 몹은 그림자 없음');}
for(const f of ['mob-ground-r206.js','mob-3d-hf-r1410.js'])ok(rd('client-source/'+f)===rd('runtime-text/'+f),'원본 = 사본 '+f);
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2322/r2322-cpu-check.cjs'),'CI 줄');
if(fail){console.log('R2322 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R2322 cpu-check PASS '+n);
