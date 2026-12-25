/* R2079 새로 칠한 맵만 수묵화풍 옅게(사용자 2026-12-25 카드 "새로 칠한 맵만 옅게") — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  완료 조건: 이야기 맵 꾸밈 목록(R1740)에 든 맵은 먹빛 세기 .4, 그 밖(사몽 방·탑·무한생존·목록에 없는 맵)은 1 그대로 /
 *   끄면 0 / 종이 결만 쓰는 성능 단계는 그대로 / 맵을 옮길 때 갑자기 바뀌지 않는다 / 꾸밈을 끄면 예전 세기 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
const F='ink-wash-r1055.js';ok('배포 사본이 원본과 같다',fs.readFileSync(path.join(R,'runtime-text',F),'utf8')===C(F));
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r2079/r2079-cpu-check.cjs'));
function el(){const e={children:[],style:{},appendChild(c){e.children.push(c);return c;},setAttribute(){}};return e;}
function boot(o={}){let clock=0;const store=new Map(o.ink?[['storyworld.r1055.inkWash',JSON.stringify(o.ink)]]:[]);const sb={console,Math,JSON,performance:{now:()=>clock},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{getElementById:()=>null,createElement:el},room:o.room===undefined?{id:'hub',layer:'STORY'}:o.room};
 sb.window=sb;sb.__STORYWORLD_PERF7_R1043__={step:()=>o.step??7};
 if(o.set!==null)sb.__STORYWORLD_STORY_SET_R1740__=o.set||{keyOf:r=>r?.id,specOf:r=>['hub','dist01'].includes(r?.id)&&r.layer==='STORY'?{props:[]}:null,data:{look:{hub:{file:'p1m'},dist01:{file:'p1a'}}},hue:()=>[1,1,1]};
 class TR{render(){}}TR.prototype.render=function(){};sb.StoryPhase1={ThreeRenderer:TR};vm.createContext(sb);vm.runInContext(C(F),sb);
 const r=new TR();r.T={};r.scene={children:[],traverse(){}};r.renderer={domElement:{width:1280,height:720}};
 const run=(n=120,dt=1000/60)=>{const K=[];for(let i=0;i<n;i++){clock+=dt;r.render({layer:sb.room?.layer});K.push(sb.__STORYWORLD_INK_WASH_R1055__.inspect().k);}return K;};return{sb,run,I:sb.__STORYWORLD_INK_WASH_R1055__};}
const end=a=>a[a.length-1],near=(a,b)=>Math.abs(a-b)<.01;
{const w=boot();const k=end(w.run(300));ok('새로 칠한 거점은 먹빛 .4',near(k,.4),k);}
{const w=boot({room:{id:'dist01',layer:'STORY'}});ok('목록의 다른 지역도 .4',near(end(w.run(300)),.4));}
for(const [n,room] of [['목록에 없는 지역',{id:'ep1b06',layer:'STORY'}],['사몽 방',{id:'sz115-S01-2',layer:'DREAM',samongR103:{zone:'sz115-S01-2'}}],['무한생존(같은 이름이라도 이야기 층이 아님)',{id:'hub',layer:'SURVIVAL'}]]){const w=boot({room}),k=end(w.run(300));ok(n+'은 예전 세기 1',near(k,1),k);}
{const w=boot({ink:{mode:'off'}});ok('수묵화풍을 끄면 0',end(w.run(60))===0);}
{const w=boot({ink:{mode:'all',style:'sumi'}});ok('다른 화풍을 골라도 새로 칠한 맵은 .4',near(end(w.run(300)),.4));}
{const w=boot({step:3}),k=end(w.run(300));ok('종이 결만 쓰는 단계(3)는 그대로 1',near(k,1)&&w.I.inspect().level==='paper',k);}
{const w=boot({step:1});ok('가장 낮은 단계(1)는 쉰다',end(w.run(60))===0);}
{const w=boot();w.run(300);w.sb.room={id:'ep1b06',layer:'STORY'};const K=w.run(200);let j=0;for(let i=1;i<K.length;i++)j=Math.max(j,Math.abs(K[i]-K[i-1]));ok('맵을 옮기면 서서히 1로',near(end(K),1)&&j<.06&&K[0]<.5,[K[0],j,end(K)]);
 w.sb.room={id:'hub',layer:'STORY'};const B=w.run(300);ok('돌아오면 서서히 .4로',near(end(B),.4)&&B[0]>.9,[B[0],end(B)]);}
{const w=boot({set:null});ok('꾸밈 창구가 없으면 1',near(end(w.run(300)),1));}
{const w=boot({set:{specOf:()=>{throw new Error('x');},hue:()=>null}});ok('창구가 던져도 멈추지 않고 1',near(end(w.run(300)),1));}
{const w=boot({set:{keyOf:r=>r.id,specOf:()=>null,data:{look:{hub:{}}},hue:()=>null}});ok('꾸밈을 끄면(자리가 없으면) 1',near(end(w.run(300)),1));}
{const w=boot({set:{keyOf:r=>r.id,specOf:()=>({}),data:{look:{}},hue:()=>null}});ok('가구만 놓고 바닥을 새로 칠하지 않은 맵은 1',near(end(w.run(300)),1));}
{const w=boot({room:null});let good=true;try{good=end(w.run(10))===0;}catch(e){good=false;}ok('방이 없어도 던지지 않는다',good&&w.I.inspect().stats.errors===0);}
{const set={keyOf:r=>r.id,specOf:()=>({}),data:{look:{last302:{},last303:{},last304:{},u204:{},u203:{}}},hue:()=>null};for(const [id,v] of [['last302',.7],['last303',.7],['u204',.7],['last304',.4],['u203',.4]]){const w=boot({set,room:{id,layer:'STORY'}}),k=end(w.run(300));ok((v===.7?'세 곳은 지역 빛깔이 살게 덜 깎는다(.7) ':'그 옆 지역은 .4 ')+id,near(k,v),k);}}
{const w=boot();ok('지금 방의 세기를 물을 수 있다',w.I.strength?.({id:'hub',layer:'STORY'})===.4&&w.I.strength?.({id:'zzz',layer:'STORY'})===1);}
// 실제 목록: 본편 지역은 들고 사몽 방 꾸밈(R1620)은 들지 않는다
{const w={console};w.window=w;vm.createContext(w);for(const f of fs.readdirSync(path.join(R,'client-source')).filter(f=>/^story-set-r1740-/.test(f)))vm.runInContext(C(f),w);const look=Object.assign({},...w.__STORYWORLD_STORY_SET_PACKS_R1740__.map(p=>p.look)),ids=Object.keys(look);
 ok('목록에 거점과 1~8부가 있다',['hub','dist01','ep1b04','u206','last302','kair05','hando01','murder04','cult01'].every(k=>look[k]),ids.length);ok('사몽 1~7장 방은 목록에 없다',!ids.some(k=>/^sz115-(S0|R|P)/.test(k)));}
const n=rows.filter(Boolean).length;console.log(`R2079 ${n}/${rows.length}`);process.exit(n===rows.length?0:1);
