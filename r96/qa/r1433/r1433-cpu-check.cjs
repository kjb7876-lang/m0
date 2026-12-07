// R1433 — R92 지역 등불 소품이 한 프레임에 여러 번 그려지던 것 CPU 검사.
//  실측(PC RTX 4060 Ti, 공개판, kair03, 환도 칠묵영 분신 7체): 영웅 그리기 한 번에 그리기 명령 765개, 그중 392개가 같은 자리 등불(r92:light) 중복.
//  원인: R92 는 등불을 drawHero 덧씌우기에서 그린다('프레임당 한 번' 전제). 분신·소환 기능이 drawHero 사슬 전체를 다시 부르면(R945 분신 7체 × 2겹 = 14번) 등불도 그만큼 다시 그려진다
//        → 프레임 처리 41ms(등불 끄면 32ms) + 분신 먹빛 필터가 걸린 등불·그림자가 14겹 덧칠.
//  완료 조건: ① 프레임당 한 번 부르면 등불마다 한 번 그린다(기존 동작) ② 같은 프레임에 여러 번 불려도 한 번만 ③ 새 프레임(명령 목록이 새 배열)에는 다시 그린다
//  ④ 새 프레임이 같은 배열을 비우고 다시 쓰는 경우에도 다시 그린다 ⑤ 게임 시간이 멈춘 프레임(일시정지)에도 프레임마다 그린다 ⑥ 명령 기록기가 없는 그리기(옛 캔버스)는 예전 그대로 부를 때마다
//  ⑦ 첫 호출 때 등불이 하나도 안 그려졌으면(그림 아직 없음) 같은 프레임 다음 호출에서 그린다 ⑧ 명령 목록이 중간에 걸러져도 오류 없음 ⑨ 등불 끄기 설정 유지.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'client-source','visual-r92.js'),'utf8');
let fail=0,n=0;const ok=(name,pass,detail)=>{n++;console.log(pass?'PASS':'FAIL',name,pass||detail===undefined?'':JSON.stringify(detail).slice(0,400));if(!pass)fail++;};
ok('실행본이 원본과 같음',fs.readFileSync(path.join(R,'runtime-text','visual-r92.js'),'utf8')===src);
// R92 의 등불 그리기 함수와 그 앞의 상태 선언을 그대로 떼어 와 돌린다(r155 검사와 같은 방식). 나머지(자리 계획·그림 읽기)는 가짜로 채운다.
const m=src.match(/\n( (?:let [^\n]*\n )?function drawLights\(\)\{[\s\S]*?)\n if\(typeof groundImage==='function'\)/);
ok('drawLights 함수를 찾음',!!m);if(!m){console.log('R1433 cpu FAIL');process.exit(1);}
ok('drawHero 덧씌우기에서 등불을 그림(구조 그대로)',/drawHero=function\(\.\.\.args\)\{const result=base\.apply\(this,args\);try\{drawLights\(\);\}catch\(e\)\{fail\(e\);\}return result;\};/.test(src));
function world(o={}){
 const sb={Math,Number,Array,Set,Map,JSON,Object,console,performance:{now:()=>0}};sb.window=sb;vm.createContext(sb);
 vm.runInContext(`let prefs={lightProps:true},storyOn=true,zone='kair03',lights=[],ready=true,hasScope=${o.noRecorder?'false':'true'};const stats={propDraws:0,errors:0};
  const story=()=>storyOn,current=()=>({lights}),preload=()=>{},sightOk=()=>true,inView=()=>true,byId=id=>({id,path:'p/'+id+'.png',w:100,h:200}),image=it=>ready?{naturalWidth:100,naturalHeight:200}:null,fail=e=>{stats.errors++;};
  const project=(x,y)=>({x:x*10,y:y*10}),actorHeight=()=>66;let shadows=0;const shadow=()=>{shadows++;if(ctx.commands)ctx.commands.push({kind:'fill',owner:ctx.owner});};
  const ctx={commands:${o.noRecorder?'undefined':'[]'},owner:null,save(){},restore(){},translate(){},scale(){},drawImage(){if(this.commands)this.commands.push({kind:'image',owner:this.owner});}};
  if(hasScope)ctx.scope=function(owner,fn){const prev=this.owner;this.owner=owner;try{fn();}finally{this.owner=prev;}};
  ${m[1]}
  this.api={draw:()=>drawLights(),stats,ctx,set lights(v){lights=v;},set ready(v){ready=v;},set on(v){prefs.lightProps=v;},set story(v){storyOn=v;},get shadows(){return shadows;}};`,sb);
 const a=sb.api;a.lights=Array.from({length:o.n??7},(_,i)=>({x:i*3,y:5,item:'lamp'+(i%3)}));
 const lightImgs=()=>(a.ctx.commands||[]).filter(c=>c.kind==='image'&&c.owner&&c.owner.r92Light).length;
 const newFrame=(reuse=false)=>{if(!a.ctx.commands)return;if(reuse)a.ctx.commands.length=0;else a.ctx.commands=[];};
 return{a,lightImgs,newFrame};}
// ① 정상: 프레임마다 한 번 부르면 등불 7개씩
{const w=world();const per=[];for(let f=0;f<5;f++){w.newFrame();w.a.draw();per.push(w.lightImgs());}ok('① 프레임당 한 번 → 등불 7개씩 그림',per.every(x=>x===7)&&w.a.stats.propDraws===35,{per,draws:w.a.stats.propDraws});}
// ② 회귀: 같은 프레임에 15번(영웅 1 + 분신 14)
{const w=world();const per=[];for(let f=0;f<4;f++){w.newFrame();for(let k=0;k<15;k++){w.a.draw();if(w.a.ctx.commands)for(let j=0;j<4;j++)w.a.ctx.commands.push({kind:'fill',owner:{kind:'hero'}});}per.push(w.lightImgs());}
 ok('② 같은 프레임에 15번 불려도 등불은 7개(수정 전 105개)',per.every(x=>x===7),per);ok('② 그림자도 한 번씩만',w.a.shadows===28,w.a.shadows);ok('② 통계 propDraws 도 프레임당 7',w.a.stats.propDraws===28,w.a.stats.propDraws);}
// ③④ 새 프레임 감지: 새 배열 / 같은 배열 비우기
{const w=world();w.newFrame();w.a.draw();w.a.draw();const a1=w.lightImgs();w.newFrame(true);const cleared=w.lightImgs();w.a.draw();w.a.draw();const a2=w.lightImgs();
 ok('④ 같은 배열을 비우고 다시 쓰는 새 프레임에도 다시 그림',a1===7&&cleared===0&&a2===7,{a1,cleared,a2});}
{const w=world();const per=[];for(let f=0;f<3;f++){w.newFrame(f%2===1);w.a.ctx.commands.push({kind:'image',owner:{kind:'ground'}},{kind:'fill',owner:{kind:'hero'}});w.a.draw();w.a.draw();w.a.draw();per.push(w.lightImgs());}
 ok('③ 앞에 다른 명령이 있어도 프레임마다 7개',per.every(x=>x===7),per);}
// ④ 경계: 새 프레임에 같은 배열·같은 길이 자리까지 다른 명령이 찬 뒤 불려도 다시 그림
{const w=world();w.newFrame();w.a.draw();const len=w.a.ctx.commands.length;w.newFrame(true);for(let i=0;i<len+3;i++)w.a.ctx.commands.push({kind:'fill',owner:{kind:'prop',id:'other'}});w.a.draw();
 ok('④ 비운 배열이 다른 명령으로 다시 차도(같은 자리 다른 명령) 다시 그림',w.lightImgs()===7,w.lightImgs());}
// ⑤ 일시정지: 시간은 그대로여도 프레임마다 그린다(시간으로 판단하지 않음)
{const w=world();const per=[];for(let f=0;f<6;f++){w.newFrame();w.a.draw();per.push(w.lightImgs());}ok('⑤ 게임 시간이 멈춘 프레임에도 매번 그림',per.every(x=>x===7),per);}
// ⑥ 기록기 없는 그리기: 예전 그대로
{const w=world({noRecorder:true});for(let k=0;k<3;k++)w.a.draw();ok('⑥ 명령 기록기가 없으면 부를 때마다 그림(예전 동작)',w.a.stats.propDraws===21,w.a.stats.propDraws);}
// ⑦ 첫 호출에 그림이 없어 0개 → 같은 프레임 다음 호출에서 그림
{const w=world();w.newFrame();w.a.ready=false;w.a.draw();const z=w.lightImgs();w.a.ready=true;w.a.draw();w.a.draw();ok('⑦ 첫 호출에 하나도 못 그렸으면 다음 호출에서 그림(그 뒤로는 한 번만)',z===0&&w.lightImgs()===7,{z,after:w.lightImgs()});}
// ⑧ 목록이 중간에 걸러짐(다른 덧씌우기가 명령을 빼냄): 오류 없이 동작
{const w=world();w.newFrame();w.a.draw();w.a.ctx.commands.splice(0,3);let threw=false;try{w.a.draw();}catch(_){threw=true;}ok('⑧ 명령 목록이 중간에 걸러져도 오류 없음',!threw&&w.a.stats.errors===0,{threw});}
// ⑨ 설정·모드
{const w=world();w.newFrame();w.a.on=false;w.a.draw();const off=w.lightImgs();w.a.on=true;w.a.draw();ok('⑨ 등불 끄기 설정이면 0개, 켜면 그 프레임에 바로 7개',off===0&&w.lightImgs()===7,{off,on:w.lightImgs()});}
{const w=world({n:0});w.newFrame();let threw=false;try{w.a.draw();w.a.draw();}catch(_){threw=true;}ok('등불이 없는 지역: 오류 없음',!threw&&w.lightImgs()===0);}
console.log(fail?`R1433 cpu FAIL ${fail}/${n}`:`R1433 cpu PASS ${n}/${n}`);process.exit(fail?1:0);
