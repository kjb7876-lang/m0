// 길이가 0 인 장면: 새 3D 몸은 처음 나타나는 장면과 방을 옮긴 장면에 흐른 시간이 0 이다. 그때 걸으며 막거나 베고 있으면
//  걸음을 고르는 셈(hero-rig-r1600.js 의 rehearse)이 끝나지 않아 게임 화면 전체가 멈췄다. 멈추지 않는지, 그 뒤 자세에 깨진 수가 없는지 본다.
//  SRC=<폴더> 를 주면 그 폴더의 코드로 돌린다(고치기 전 코드로 먼저 실패하는지 볼 때).
const fs=require('fs'),vm=require('vm'),path=require('path'),ROOT=path.join(__dirname,'../../..'),SRC=process.env.SRC||ROOT+'/r96/client-source',MOT=ROOT+'/r96/runtime-text/assets/r1600/';
const g=vm.createContext({console,TextDecoder,performance});g.window=g;for(const f of ['hero-rig-r1600.js','hero-look-r1600.js','hero-motion-r1600.js'])vm.runInContext(fs.readFileSync(SRC+'/'+f,'utf8'),Object.assign(g,{setTimeout:()=>0,setInterval:()=>0,clearInterval(){},clearTimeout(){},requestAnimationFrame:()=>0,addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},location:{search:'',href:''},document:{addEventListener(){},querySelector:()=>null,getElementById:()=>null}}),{filename:f});
const RIG=g.__STORYWORLD_HERO_RIG_R1600__,HE=g.__STORYWORLD_HERO_LOOK_R1600__.HEROES,IDS=['slayer','seoha','neon','michaela','lauren','hunter','persona','gunner','ego'].filter(id=>HE[id]&&fs.existsSync(MOT+id+'-motion.bin'));
let pass=0,fail=0;const ok=(v,t)=>{v?pass++:fail++;console.log((v?'PASS ':'FAIL ')+t);};
const load=id=>{const b=fs.readFileSync(MOT+id+'-motion.bin');return RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
// 0.5초 안에 끝나지 않으면 멈춘 것으로 본다(보통 한 장면은 2밀리초도 안 걸린다)
g.__job=null;const inTime=f=>{g.__job=f;try{vm.runInContext('__job()',g,{timeout:500});return'';}catch(e){return/timed out/.test(e.message)?'끝나지 않음':e.message;}};
const broken=r=>[...r.GP,...r.GQ,...r.LQ].some(v=>!Number.isFinite(v))||r.feet.some(f=>[...f.W,...f.wv].some(v=>!Number.isFinite(v)));
// 처음 나타나는 장면 / 걷던 몸이 새 방에서 다시 시작하는 장면 / 걷다가 게임이 멈춘 장면(시간 0 이 여러 번)
const START={'처음 나타남':r=>{},'방을 옮김':(r,I)=>{for(let i=0;i<40;i++){I.z+=.1;r.step(1/60,I);}r.reset();},'멈춤':(r,I)=>{for(let i=0;i<40;i++){I.z+=.1;r.step(1/60,I);}}};
ok(IDS.length>=8,`새 3D 몸 ${IDS.length}명을 본다`);
for(const id of IDS){const m=load(id),skill=['Q','W','E','R'].filter(k=>m.clips[k]),WHAT={'걷기':{},'걸으며 막기':{guard:true},'걸으며 베기':{attack:{id:7,lead:.2,cd:.6}},...Object.fromEntries(skill.map(k=>['걸으며 '+k,{skill:{id:7,name:k}}]))},bad=[];let n=0;
 for(const [s,go] of Object.entries(START))for(const [w,p] of Object.entries(WHAT)){const r=RIG.create(m.def,m,HE[id].body||{}),I={x:0,y:0,z:0,yaw:.3,moving:true,vel:[0,1]};n++;
  let e=inTime(()=>{go(r,I);Object.assign(I,p);for(let i=0;i<3;i++)r.step(0,I);});if(!e)e=inTime(()=>{for(let i=0;i<45;i++){I.z+=.1;r.step(1/60,I);}});if(!e&&broken(r))e='자세에 깨진 수';if(e)bad.push(s+' '+w+': '+e);}
 ok(!bad.length,`${id} 시간 0 장면 ${n}가지: 멈추거나 깨지지 않는다`+(bad.length?' → '+bad.length+'가지. '+bad.slice(0,4).join(' / '):''));}
console.log(`통과 ${pass} 실패 ${fail}`);process.exit(fail?1:0);
