// R1573 제단 앞에 선 동료(정보만 주는 NPC) 때문에 길잡이가 멈추지 않게 — CPU 검사(화면 검증 아님)
//  cult06 실플레이: 일반 적을 다 잡은 뒤 라우렌 쌍둥이 기사가 제단 옆(2.2칸 안)에 서면 구역 길잡이(polish-r101 wardStep)가 제단 대신 동료에게만 말을 걸어 보스가 안 나왔다.
//  고침은 guide-r272(길잡이 덧씌우기)에 있다. 여기서는 손대지 않은 진짜 wardStep 을 진짜 덧씌우기로 감싸 돌린다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),F='guide-r272.js',polish=fs.readFileSync(path.join(R,'client-source','polish-r101.js'),'utf8'),src=fs.readFileSync(path.join(R,'client-source',F),'utf8'),run=fs.readFileSync(path.join(R,'runtime-text',F),'utf8');
const checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
ok('배포 사본·목록 해시가 원본과 같다',run===src&&man.get(F)===crypto.createHash('sha256').update(run).digest('hex'));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1573/r1573-cpu-check.cjs'));
const a=polish.indexOf('let wardPlan='),b=polish.indexOf("if(typeof guideStep==='function'){const gsBase",a);
const c0=src.indexOf('const metNpc='),wrap=c0<0?'':src.slice(c0,src.indexOf('\n// R1573 끝',c0));
function world(o={}){
 const log=[],c=vm.createContext({console,Math,window:{},log,time:10,zone:o.zone||'cult06',layer:'STORY',regionById:{cult06:{},hando02:{},last303:{}},stats:{guideActs:0},
  player:{x:15.5,y:13.5,hp:100},room:{objective:{x:15,y:13},enemies:[]},storyReady:()=>o.ready!==false,completed:()=>o.done===true,route:[],command:null,target:null,
  POL:()=>({goal:()=>({kind:'objective',x:15,y:13,...o.goal}),navPath:()=>null}),chasePackGoal:()=>false,guideTravel:d=>log.push('travel:'+d),travel(){},interact:()=>log.push('altar'),findPath:()=>[],guideDoorStep:()=>false,fail:e=>log.push('ERR '+e.message),clearLine:()=>true});
 c.window.__STORYWORLD_WORLD_COMBAT_R78__={controlled:()=>o.controlled!==false};
 c.window.__STORYWORLD_WORLD_R74__=Object.freeze({interactions:()=>(o.near||[]).map(t=>({point:{x:t.x??14.6,y:t.y??15},...t})),canUse:t=>t.can!==false,use:t=>{log.push(t.kind+':'+t.id);if(o.boom)throw Error('x');return o.used!==false;}});
 vm.runInContext(polish.slice(a,b)+';let guide='+(o.guide!==false)+';function guideStep(){wardStep();}'+wrap,c);const W0=c.window.__STORYWORLD_WORLD_R74__;for(let i=0;i<(o.n||1);i++){vm.runInContext(o.swap&&i===o.swap?'room={...room};time+=1;guideStep()':'time+=1;guideStep()',c);if(c.window.__STORYWORLD_WORLD_R74__!==W0)log.push('세계 도구가 안 돌아옴');}return log;}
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
eq('경계: 길잡이가 꺼져 있으면 손대지 않는다',{near:[npc],n:2,guide:false},['npc:lance-owner','npc:lance-owner']);
eq('경계: 구역 전투가 없는 방은 예전 그대로',{near:[npc],n:2,controlled:false},['npc:lance-owner','npc:lance-owner']);
{const g=world({near:[npc],boom:true});ok('오류가 나도 세계 도구를 되돌린다',g.length>0&&!g.includes('세계 도구가 안 돌아옴'),g);}
const bad=checks.filter(c=>!c.p);for(const c of checks)console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d??null)));console.log(`R1573 ${checks.length-bad.length}/${checks.length}`);process.exit(bad.length?1:0);
