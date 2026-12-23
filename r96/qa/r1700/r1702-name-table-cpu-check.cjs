// R1702 몹 그림 표에서 이름으로 찾기(mob-dir-art-r1377.js nameIdx) — CPU 검사(화면 검증 아님).
//  몹을 한 마리 그릴 때마다 표의 열쇠 수백 개를 모두 세어 '표가 늘었나'를 확인했다(사몽 P-2 한 장면의 3.4%). 게임 시간이 바뀔 때 한 번만 센다.
//  ① 고른 그림은 그대로 ② 세는 횟수는 장면마다 한두 번 ③ 도는 중에 늘어난 표·바꿔 끼운 표도 다음 순간에 쓴다(멈춘 화면에서도)
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),FILE='mob-dir-art-r1377.js',src=fs.readFileSync(path.join(R,'client-source',FILE),'utf8');
const checks=[],ok=(name,pass,detail)=>checks.push({name,pass:!!pass,detail});
const body=(name,extra={})=>({name,full:1,idle:[{path:'assets/test/old.webp',rect:[0,0,200,400],body:300,bbox:[50,40,150,380]}],cell:512,foot:488,cx:256,vis:340,sheets:{atk_up:{path:`assets/r1377/${name}/atk_up6.webp`,n:6}},...extra});
// 이름으로 찾는 표 셋 + 이름과 관계없는 표 300개
const table=()=>{const t={'a-1@dist01':body('moth',{game:'재 나방'}),'a-2@dist01':body('mothlord',{game:'재 나방 우두머리'}),'a-3@dist02':body('other',{game:'유리 망령'}),'b-9@dist01':body('own',{game:'제 번호 몹',own:1}),'d-1':body('byid',{name:undefined})};for(let i=0;i<300;i++)t['x'+i+'@far']=body('x'+i,{game:'먼 곳 '+i});return t;};
function world(){
  let counted=0;const watch=t=>new Proxy(t,{ownKeys:o=>{counted++;return Reflect.ownKeys(o);}});
  const timers=[],c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,performance:{now:()=>0},setTimeout:f=>timers.push(f),localStorage:{getItem:()=>null,setItem(){}}};c.window=c;vm.createContext(c);
  vm.runInContext(`var time=1,room={id:'dist01',layer:'STORY',enemies:[]},player={x:3,y:-20},ctx={commands:[]};
   function addImage(){} function readyImage(p){return{ready:true,image:{src:'http://x/'+p,naturalWidth:3072,naturalHeight:512}};} function project(x,y){return{x:100+(x-3)*10,y:200+(y-3)*5};}
   function drawEnemy(e){const P=project(e.x,e.y);ctx.commands.push({kind:'image',key:'enemy:'+e.id,owner:{kind:'enemy'},image:{src:'http://x/assets/test/old.webp'},imageSize:[200,400],sourcePath:'assets/test/old.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[P.x-25,P.y-95],[P.x+25,P.y-95],[P.x+25,P.y+5],[P.x-25,P.y+5]]});}`,c);
  for(const f of ['move-dir-r974-data.js','move-dir-r974.js'])vm.runInContext(fs.readFileSync(path.join(R,'client-source',f),'utf8'),c);// R1377 은 R974 의 바깥에 건다
  const data={enemies:watch(table())};c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__=data;vm.runInContext(src,c);while(timers.length)timers.shift()();
  const draw=(e,step=0)=>{c.time+=step;c.ctx.commands.length=0;c.drawEnemy(e);return(/r1377\/(\w+)\//.exec(c.ctx.commands[0].sourcePath)||[])[1]||'옛 그림';};
  const mob=(id,name,o={})=>({id:id+'#'+name,nativeId:id,name,x:3,y:3,hp:9,maxHp:9,hitTimer:0,state:'chase',...o});
  // 서 있는 크기를 배운 뒤 위로 공격하게 한다 → 표가 맞으면 그 표의 atk_up 그림이 나온다
  const strike=e=>{e.attack=null;e.state='chase';for(let i=0;i<20;i++)draw(e,1/30);e.attack={elapsed:.1,angle:0,shape154:{windup:.4,active:.1,recovery:.3}};e.state='windup';return draw(e,1/30);};
  return{c,data,draw,mob,strike,watch,counted:()=>counted,reset:()=>{counted=0;}};
}
{const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256])),out=fs.readFileSync(path.join(RT,FILE));
 ok(FILE+' 배포 사본·목록 해시가 원본과 같다',out.toString('utf8')===src&&man.get(FILE)===crypto.createHash('sha256').update(out).digest('hex'));
 ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1702-name-table-cpu-check.cjs'));}
{const w=world(),got=[['다른 번호·같은 이름',w.mob('z-7','재 나방 3'),'moth'],['긴 이름이 먼저',w.mob('z-8','재 나방 우두머리'),'mothlord'],['다른 지역 이름은 안 씀',w.mob('z-9','유리 망령'),'옛 그림'],['own 표는 이름으로 번지지 않음',w.mob('z-6','제 번호 몹'),'옛 그림'],['번호 표',w.mob('d-1','이름 없음'),'byid'],['표에 없는 몹',w.mob('z-5','처음 보는 몹'),'옛 그림']];
 for(const [name,e,want] of got){const have=w.strike(e);ok('고른 그림: '+name,have===want,have);}
 w.c.room.id='dist02';ok('고른 그림: 지역이 바뀌면 그 지역 이름 표',w.strike(w.mob('z-4','유리 망령'))==='other');}
{const w=world(),crowd=Array.from({length:50},(_,i)=>w.mob('z-'+i,'재 나방 '+i,{x:3+i*.1}));for(const e of crowd)w.draw(e);w.reset();
 for(let f=0;f<10;f++){w.c.time+=1/60;for(const e of crowd)w.draw(e);}ok('일의 양: 몹 50마리·10장면에 표를 세는 것은 장면마다 두 번까지',w.counted()<=20,w.counted());
 w.reset();for(const e of crowd)w.draw(e);ok('일의 양: 같은 순간에 다시 그리면 세지 않는다',w.counted()<=1,w.counted());}
{const w=world(),e=w.mob('z-1','새로 온 몹');ok('표에 없을 때는 옛 그림',w.strike(e)==='옛 그림');w.data.enemies['q-1@dist01']=body('late',{game:'새로 온 몹'});ok('도는 중에 늘어난 표를 쓴다',w.strike(e)==='late');}
{const w=world(),e=w.mob('z-1','재 나방 왕');ok('늘어나기 전에는 짧은 이름 표',w.strike(e)==='moth');w.data.enemies['q-3@dist01']=body('king',{game:'재 나방 왕'});const got=w.draw(e,1/60);ok('늘어난 표는 다음 순간(1/60초 뒤)부터 쓴다',got==='king',got);}
{const w=world(),e=w.mob('z-1','재 나방 왕');w.strike(e);w.data.enemies['q-2@dist01']=body('paused',{game:'재 나방 왕'});let n=0;while(n<400&&w.draw(e)!=='paused')n++;ok('게임 시간이 멈춘 화면에서도 곧 늘어난 표를 쓴다(그리기 300번 안)',n<300,n);}
{const w=world(),e=w.mob('z-1','재 나방');w.strike(e);const next=table();next['a-1@dist01']=body('swapped',{game:'재 나방'});w.data.enemies=w.watch(next);ok('열쇠 수가 같은 다른 표로 바꿔 끼우면 새 표를 쓴다',w.draw(e)==='swapped',w.draw(e));}
const failed=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail)));
console.log('R1702 CPU '+(checks.length-failed.length)+'/'+checks.length);process.exitCode=failed.length?1:0;
