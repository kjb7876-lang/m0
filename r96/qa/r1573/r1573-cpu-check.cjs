// R1573 제단 앞에 선 동료(정보만 주는 NPC) 때문에 길잡이가 멈추지 않게 — CPU 검사(화면 검증 아님)
//  cult06 실플레이: 일반 적을 다 잡은 뒤 라우렌 쌍둥이 기사가 제단 옆(2.2칸 안)에 서면 구역 길잡이(polish-r101 wardStep)가 제단 대신 동료에게만 말을 걸어 보스가 안 나왔다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),F='polish-r101.js',src=fs.readFileSync(path.join(R,'client-source',F),'utf8'),run=fs.readFileSync(path.join(R,'runtime-text',F),'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
ok('배포 사본·목록 해시가 원본과 같다',run===src&&man.get(F)===crypto.createHash('sha256').update(run).digest('hex'));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1573/r1573-cpu-check.cjs'));
const a=src.indexOf('let wardPlan='),b=src.indexOf("if(typeof guideStep==='function'){const gsBase",a);
function world(o={}){
 const log=[],c=vm.createContext({console,Math,window:{},log,time:10,zone:o.zone||'cult06',layer:'STORY',regionById:{cult06:{},hando02:{},last303:{}},stats:{guideActs:0},
  player:{x:15.5,y:13.5,hp:100},room:{objective:{x:15,y:13},enemies:[]},storyReady:()=>o.ready!==false,completed:()=>o.done===true,route:[],command:null,target:null,
  POL:()=>({goal:()=>({kind:'objective',x:15,y:13,...o.goal}),navPath:()=>null}),chasePackGoal:()=>false,guideTravel:d=>log.push('travel:'+d),travel(){},interact:()=>log.push('altar'),findPath:()=>[],guideDoorStep:()=>false,fail:e=>log.push('ERR '+e.message),clearLine:()=>true});
 c.window.__STORYWORLD_WORLD_R74__={interactions:()=>(o.near||[]).map(t=>({point:{x:t.x??14.6,y:t.y??15},...t})),canUse:t=>t.can!==false,use:t=>{log.push(t.kind+':'+t.id);return o.used!==false;}};
 vm.runInContext('const wardMet=new WeakMap();'+src.slice(a,b),c);for(let i=0;i<(o.n||1);i++){vm.runInContext(o.swap&&i===o.swap?'room={...room};time+=1;wardStep()':'time+=1;wardStep()',c);}return log;}
const npc={id:'lance-owner',kind:'npc'},door={id:'door-1',kind:'door'};
const eq=(n,o,want)=>{const g=world(o);ok(n,JSON.stringify(g)===JSON.stringify(want),g);};
eq('동료에게 한 번 말을 건 다음에는 제단을 쓴다',{near:[npc],n:3},['npc:lance-owner','altar','altar']);
eq('동료가 둘이어도 한 번씩만 말을 걸고 제단으로 간다',{near:[npc,{...npc,id:'shaman-owner'}],n:3},['npc:lance-owner','npc:shaman-owner','altar']);
eq('동료에게 말을 건 뒤 옆의 문을 쓴다',{near:[npc,door],n:2},['npc:lance-owner','door:door-1']);
eq('방을 새로 들어가면 다시 한 번 말을 건다',{near:[npc],n:3,swap:2},['npc:lance-owner','altar','npc:lance-owner']);
eq('회귀: 옆에 아무도 없으면 제단',{},['altar']);
eq('회귀: 문은 몇 번이든 쓴다',{near:[door],n:2},['door:door-1','door:door-1']);
eq('회귀: 성문 권한처럼 동료 쓰기가 아직 안 됐으면 다시 시도한다',{zone:'hando02',near:[npc],used:false,n:2},['npc:lance-owner','npc:lance-owner']);
eq('경계: 닿지 않는 동료는 건너뛴다',{near:[{...npc,can:false}]},['altar']);
const bad=checks.filter(c=>!c.p);for(const c of checks)console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d??null)));console.log(`R1573 ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
