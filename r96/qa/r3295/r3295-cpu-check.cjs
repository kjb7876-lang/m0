'use strict';
// R3295 — 제미나이 679번 효과음 팩: 거의 순수한 전자음이던 네 자리(단추·구슬·미카엘라 기본 공격·회피)와 지역 정리음 한 장, 소리가 없던 재해 셋(유성우·낙석·지진 균열).
// 브라우저 없이 잰다. 귀로 들은 검증이 아니다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},CS=f=>rd(path.join(R,'client-source',f)),NAME='sfx-organic-r3295.js',src=CS(NAME),DIR='assets/r3295/sfx/';

// ── 파일 ──
let idx={files:[]};try{idx=JSON.parse(rd(path.join(R,'runtime-text',DIR,'index.json')));}catch(_){}
const by=k=>idx.files.filter(f=>f.kind===k),SWAP=['r544Click','pickup','r546Atk_michaela','r546Dodge'];
ok(SWAP.every(k=>by(k).length>=2)&&by('r3295Quake').length>=2,'다섯 소리 모두 두 가지 이상');
ok(idx.files.length>0&&idx.files.every(f=>{try{const b=fs.readFileSync(path.join(R,'runtime-text',f.path));return b.length===f.bytes&&b.slice(0,4).toString()==='OggS'&&crypto.createHash('sha256').update(b).digest('hex')===f.sha256;}catch(_){return false;}}),'파일 크기·sha256 이 목록과 같다');
ok(idx.files.length>0&&idx.files.every(f=>Object.entries(f.sources).every(([s,h])=>{try{return crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'source-sfx-r3295',s+'.wav'))).digest('hex')===h;}catch(_){return false;}})),'받은 원본을 그대로 보존했다');
for(const k of SWAP)ok(by(k).length&&by(k).every(f=>f.tone<=.45&&f.toneBefore-f.tone>=.3),`${k}: 한 음에 몰린 몫이 .45 아래이고 예전보다 .3 넘게 줄었다`,by(k).map(f=>[f.toneBefore,f.tone]));
ok(by('r3295Quake').length&&by('r3295Quake').every(f=>f.tone<=.45&&f.low150<=.1),'재해 소리는 전자음도 낮은 쿵도 아니다');
ok(idx.files.length>0&&idx.files.every(f=>!f.violations.length&&f.riseMs>=5&&Math.abs(f.peakDb+11)<=1),'소리 대규칙 위반 없음, 크기 고름, 시작이 뚝 튀지 않음',idx.files.map(f=>[f.riseMs,f.peakDb]));
ok(by('r544Click').length&&by('r544Click').every(f=>f.dur<=.16),'단추 소리는 짧다(.16초 아래)');

// ── 겹 ──
function layer(store={},raw=false){const sb={localStorage:{getItem:k=>k in store?store[k]:null,setItem(){}},Math,JSON,Object,Number,String,Array,Map,Set,WeakMap,Promise,RegExp,Date,isFinite,performance:{now:()=>1e6},soundProfiles:{},setInterval(){},setTimeout(){},addEventListener(){},reg:[],register(p){sb.reg.push(p);},document:{readyState:'complete',addEventListener(){}},played:[]};
 sb.window=sb;sb.__STORYWORLD_SFX_COMFORT__={aliases:{}};vm.createContext(sb);
 vm.runInContext('var settings={sound:true},room=null,player={hero:"michaela"};var sound=function(k){played.push([k,(soundProfiles[k]||[]).map(r=>r.path)]);};var setupAudio=function(){for(const k of Object.keys(soundProfiles))soundProfiles[k]=[];};',sb);
 vm.runInContext(CS('sfx-r541.js'),sb);if(!raw)try{vm.runInContext(src,sb);}catch(e){console.log('load',e.message);}return sb;}
const paths=(sb,k)=>(sb.soundProfiles[k]||[]).map(r=>r.path);
{const sb=layer(),old=layer({},true);
 for(const k of SWAP)ok(paths(sb,k).length>=2&&paths(sb,k).every(p=>p.startsWith(DIR)),k+' 이 새 소리로 난다',paths(sb,k));
 ok(paths(sb,'r546Clear').length===1&&/clear-1\.ogg$/.test(paths(sb,'r546Clear')[0]),'지역 정리음은 순수한 전자음이던 둘째 장을 뺀다',paths(sb,'r546Clear'));
 const same=Object.keys(old.soundProfiles).filter(k=>!SWAP.includes(k)&&k!=='r546Clear');ok(same.length>30&&same.every(k=>JSON.stringify(paths(sb,k))===JSON.stringify(paths(old,k))),'다른 소리(다른 영웅·보스·몹)는 그대로',same.length);
 ok(SWAP.every(k=>sb.soundProfiles[k]?.[0]?.gain===old.soundProfiles[k]?.[0]?.gain),'음량 값은 예전 그대로');ok(sb.reg.filter(p=>p.startsWith(DIR)).length>=8,'새 파일을 받아 오도록 등록한다');
 sb.sound('attack');sb.sound('dodge');ok(sb.played.length===2&&sb.played.every(([,p])=>p.length&&p.every(q=>q.startsWith(DIR))),'미카엘라의 공격과 회피를 실제로 부르면 새 소리가 난다',sb.played);
 vm.runInContext('player.hero="neon";played.length=0;sound("attack")',sb);ok(sb.played[0]?.[1].every(p=>/atk-neon/.test(p)),'네온의 공격은 그대로',sb.played);
 sb.setupAudio();ok(SWAP.every(k=>paths(sb,k).length>=2&&paths(sb,k).every(p=>p.startsWith(DIR))),'엔진이 소리 표를 다시 만들거나 비워도 새 소리로 돌아온다');
 ok(paths(sb,'r3295Quake').length>=2,'재해 소리도 표에 있다');}
{const sb=layer({'storyworld.r3295.sfx':'0'}),old=layer({},true);ok(!!sb.__STORYWORLD_SFX_R3295__&&JSON.stringify(sb.soundProfiles)===JSON.stringify(old.soundProfiles)&&sb.__STORYWORLD_SFX_R3295__.cues('meteor').length===0,'끄면 모두 예전 그대로');}
{const sb=layer({'storyworld.r541.sfx':'0'});ok(SWAP.every(k=>!paths(sb,k).length),'효과음 겹 전체를 끈 사람에게 되살리지 않는다');}

// ── 재해: 진짜 재해 파일을 가짜 엔진에 올려 소리 나는 때를 잰다 ──
function disaster(store={}){const calls=[],W={},boss={id:'b',name:'보스',boss:true,hp:100,maxHp:100,x:8,y:5,damage:20,spawnState:'active',r330Next:1e9},rm={id:'z',enemies:[boss]};
 const env={window:W,localStorage:{getItem:k=>k in store?store[k]:null,setItem(){}},hazards:[],effects:[],player:{x:5,y:5,hp:1e6,invincible:0},started:true,ctx:{scope:(o,f)=>f()},project:(x,y)=>({x:x*32,y:y*16}),actorHeight:()=>60,toast(){},hurt(){},blocked:()=>false,uid:0,register(){},soundProfiles:{pickup:[{path:'x',r541:true}]},addEventListener(){},document:{readyState:'complete'}};
 const G=new Function(...Object.keys(env),'log','let time=0,room=null,tick=function(){},drawEffect=function(){},drawHazard=function(){},moveActor=function(){},sound=function(k){log.push([k,+time.toFixed(2)]);};'+CS('sfx-r3290.js')+'\n;'+src+'\n;'+CS('disaster-r330.js')+';return{setT:v=>{time=v;},setRoom:r=>{room=r;},tick:()=>tick()};')(...Object.values(env),calls);
 G.setRoom(rm);const D=W.__STORYWORLD_DISASTER_R330__;return{go:(k,sec=8,at)=>{calls.length=0;G.setT(10);G.tick();D.cast(boss,k);for(let i=1;i<=sec*20;i++){at?.(i/20,boss);G.setT(10+i/20);G.tick();}return calls.map(c=>[c[0],+(c[1]-10).toFixed(2)]);},hz:env.hazards,boss};}
const HIT={meteor:Array.from({length:8},(_,i)=>1+i*.22+.95),rockfall:Array.from({length:11},(_,i)=>1+i*.2+.9),quake:Array.from({length:7},(_,i)=>1+i*.14+.5)};
for(const [k,name]of[['meteor','유성우'],['rockfall','낙석'],['quake','지진 균열']]){const c=disaster().go(k);
 ok(c.length>=1&&c.length<=3&&c.every(q=>q[0]==='r3295Quake'),name+'에 소리가 한두 번에서 세 번 난다',c);ok(c.length&&c.every(q=>HIT[k].some(t=>Math.abs(t-q[1])<=.11)),name+' 소리는 실제로 떨어지는 때와 맞는다',c);ok(c.every((q,i)=>!i||q[1]-c[i-1][1]>=.6),name+' 소리끼리 뭉치지 않는다');}
for(const k of['blizzard','flood','eclipse','bomb'])ok(disaster().go(k).length===0,k+' 재해는 건드리지 않는다');
{const c=disaster().go('volcano');ok(c.length===3&&c.every(q=>q[0]==='r3290Volcano'),'화산은 예전 소리 그대로',c);}
{const c=disaster().go('rockfall',8,(t,b)=>{if(t>=2.1)b.hp=0;});ok(c.length===1,'보스가 쓰러지면 남은 소리는 나지 않는다',c);}
ok(disaster({'storyworld.r3295.sfx':'0'}).go('meteor').length===0,'끄면 유성우는 예전처럼 조용하다');
ok(/r3295Quake/.test(CS('sfx-mix-r993.js').split('\n').find(l=>l.includes("'disaster'"))||''),'음량 정리표의 재해 줄에 들어 있다');

// ── 연결 ──
const html=rd(path.join(R,'runtime-text/index.html')),at=f=>html.indexOf(`"./${f}"`);
for(const f of[NAME]){ok(CS(f)&&CS(f)===rd(path.join(R,'runtime-text',f)),f+' 사본 일치');ok(html.split(`"./${f}"`).length===2,f+' 태그 한 번');ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(`'${f}'`),f+' 공개판 기대 목록');}
ok(at(NAME)>at('sfx-r541.js')&&at(NAME)>at('hero-sfx-r1476.js')&&at(NAME)>at('sfx-r3290.js'),'예전 소리 겹들보다 뒤에 실린다');
ok(idx.files.length>0&&idx.files.every(f=>rd(path.join(R,'runtime-manifest.json')).includes(f.path)),'새 소리가 배포 목록에 있다');
console.log(`R3295 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
