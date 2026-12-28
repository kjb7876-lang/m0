'use strict';
// R3550 게임 속 영상 끄기(배신 장면만 남김): 빌드 연결 · 기본값·경계값 · 실제 영상 모듈을 가짜 문서에서 돌려 <video> 가 만들어지는지.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,300));};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},src=f=>rd(path.join(R,'client-source',f));
const N='video-switch-r3550.js',S=src(N),html=rd(path.join(R,'runtime-text/index.html'));
const MODS={opening:'intro-video-r309.js',rootgate:'root-gate-video-r372.js',poison:'poison-city-video-r369.js',hwando:'hwando-fall-video-r617.js',title:'title-bg-video-r667.js',betrayal:'betrayal-video-r368.js'};
// ① 연결
const at=x=>html.indexOf('src="./'+x+'"');
ok(at(N)>0&&Object.values(MODS).every(f=>at(f)>at(N)),'index.html: 스위치가 모든 영상 모듈보다 먼저');
const files=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files;
for(const f of [N,...Object.values(MODS),'first-tale-r2067.js']){const row=files.find(x=>x.path===f);ok(!!row&&!!src(f)&&row.sha256===crypto.createHash('sha256').update(src(f)).digest('hex')&&rd(path.join(R,'runtime-text',f))===src(f),'배포 목록·사본 일치 '+f);}
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'공개판 확인 목록');
ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3550/r3550-cpu-check.cjs'),'pages.yml 검사 줄');
for(const f of ['r372/opening-book.mp4','r372/root-gate.mp4','r369/poison-city.mp4','r617/knight.mp4','r617/fall.mp4','r617/beach.mp4','r667/title-video/loop.mp4','r2066/title-loop.mp4','r368/betrayal.mp4'])ok(fs.existsSync(path.join(R,'runtime-text/assets',f)),'원본 영상 보존 '+f);
// ② 스위치 값
const K='storyworld.r3550.videos',sw=(st={},search='')=>{const w={location:{search}};if(!S)return null;vm.runInNewContext(S,{window:w,location:w.location,localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=String(v);}}});return w.__STORYWORLD_VIDEO_SWITCH_R3550__;};
const offs=x=>x?Object.keys(MODS).filter(k=>x.off(k)):null,ALL=Object.keys(MODS).filter(k=>k!=='betrayal');
ok(JSON.stringify(offs(sw()))===JSON.stringify(ALL),'기본: 배신 장면만 켜짐',offs(sw()));
for(const b of ['{깨진','null','[]','3','{"opening":"yes"}'])ok(JSON.stringify(offs(sw({[K]:b})))===JSON.stringify(ALL),'깨진 설정이면 기본값 '+b);
ok(offs(sw({[K]:'{"poison":true}'}))?.includes('poison')===false&&offs(sw({[K]:'{"poison":true}'}))?.includes('opening'),'한 편만 다시 켤 수 있음');
ok(sw({[K]:'{"betrayal":false}'})?.off('betrayal')===true,'배신 장면도 따로 끌 수 있음');
ok(sw()?.off('없는것')===false,'모르는 이름은 막지 않음');
{const st={},x=sw(st);x?.set({opening:true});ok(x?.off('opening')===false&&sw(st)?.off('opening')===false&&sw(st)?.off('poison')===true,'켠 값이 저장되고 다른 영상은 그대로');}
ok(offs(sw({},'?videos3550=1'))?.length===0,'주소 표시 ?videos3550=1 이면 모두 켬(점검용)');
// ③ 실제 모듈: 가짜 문서에서 만든 <video> 를 센다. saved = 전에 켜 둔 채 저장된 설정(지금 쓰는 사람)
const LS={'storyworld.r309.opening':'{"on":true}','storyworld.r372.rootgate':'{"on":true,"seen":false}','storyworld.r369.poison':'{"on":true,"seen":false}','storyworld.r617.hwandofall':'{"on":true,"seen":[]}','storyworld.r667.titlebg':'{"on":true}','storyworld.r368.betrayal':'{"on":true,"tint":true,"seen":false}'};
function world(id,o={}){const made=[],st={...LS,...(o.ls||{})},calls=[];
 const el=tag=>{const e={tagName:tag.toUpperCase(),style:{setProperty(){}},dataset:{},children:[],classList:{s:new Set(),add(x){this.s.add(x);},remove(x){this.s.delete(x);},contains(x){return this.s.has(x);},toggle(){}},setAttribute(){},removeAttribute(){},addEventListener(){},removeEventListener(){},appendChild(c){c.parentNode=e;e.children.push(c);return c;},insertBefore(c){return e.appendChild(c);},append(...a){a.forEach(e.appendChild);},querySelector:s=>s==='#newBtn'?(o.title?el('button'):null):el('i'),remove(){e.gone=true;},focus(){},load(){},pause(){},play:()=>Promise.resolve(),isConnected:true,currentTime:0,volume:1};if(tag==='video')made.push(e);return e;};
 const ids={modal:el('div'),panel:el('div')},doc={createElement:el,head:el('head'),body:el('body'),getElementById:i=>ids[i]||null,querySelector:()=>null,addEventListener(){},activeElement:null};
 const w={document:doc,localStorage:{getItem:k=>st[k]??null,setItem(k,v){st[k]=v;}},navigator:{webdriver:false},location:{search:''},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,requestAnimationFrame(){},performance:{now:()=>1e6},console,URLSearchParams,matchMedia:()=>({matches:false}),addEventListener(){},
  settings:{sound:true,volume:.5,bgm:.5},keys:new Set(),started:true,loading:false,modal:null,storyScene:null,layer:'STORY',player:{x:0,y:0,hp:10},effects:[],
  regionById:{hub:{id:'hub'},dist00:{id:'dist00'},ep1a10:{id:'ep1a10'},last301:{id:'last301'},last302:{id:'last302'},ep1a09b:{id:'ep1a09b',bosses:[]}},
  room:o.room||{id:'hub',layer:'STORY',enemies:[]},urlFor:p=>p,newGame:async()=>true,tick(){calls.push('tick');},interact(){calls.push('interact');return 'base';},enterNarrative(d){calls.push('narr:'+d.id);},playScenes(s){calls.push('scenes:'+s.map(x=>x.key));},
  readScenes:new Set(o.read||[]),killEnemy(e){e.deadRecorded=true;},restoreSave:async()=>true,serializeSave:()=>({settings:{}})};
 w.enterRegion=async i=>{w.room=o.rooms?.[i]||{id:i,layer:'STORY',enemies:i==='hub'?[]:[{hp:1}]};return true;};w.window=w;w.globalThis=w;w.__STORYWORLD_NARRATIVE_R75__={special:(t,z)=>({key:'STORY:r75:'+t,id:z,text:'첫 문장이다. 둘째 문장이다.'})};
 if(o.cinema)w.__STORYWORLD_CINEMA_MODE_R370__={prefs:()=>({on:true})};if(o.coop)w.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};if(o.webdriver)w.navigator.webdriver=true;
 if(o.state){w.__STORYWORLD_WORLD_COMBAT_R78__=o.state;}
 vm.createContext(w);if(S)vm.runInContext(S,w);if(id==='opening')vm.runInContext(src('first-tale-r2067.js'),w);vm.runInContext(src(MODS[id]),w);return{w,made,calls,st};}
const API={rootgate:'ROOT_GATE_VIDEO_R372',poison:'POISON_CITY_VIDEO_R369',hwando:'HWANDO_FALL_VIDEO_R617'};
(async()=>{const settle=()=>new Promise(r=>setImmediate(r));
 for(const [saved,ls] of [['처음 하는 사람',{...Object.fromEntries(Object.keys(LS).map(k=>[k,undefined]))}],['켜 둔 설정이 저장된 사람',{}]]){
  {const x=world('title',{title:true,ls});await settle();ok(x.made.length===0&&x.w.__STORYWORLD_TITLE_BG_R667__.inspect().mode==='poster'&&x.w.__STORYWORLD_TITLE_BG_R667__.inspect().shown,'첫 화면: 영상 없이 정지 그림 · '+saved,x.w.__STORYWORLD_TITLE_BG_R667__.inspect());}
  {const x=world('opening',{ls});await x.w.newGame();await x.w.enterRegion('hub');await x.w.enterRegion('dist00','hub');ok(x.made.length===0&&x.calls.join()==='narr:hub,scenes:STORY:r75:prologue.pre','오프닝: 영상 없이 프롤로그 글이 첫 전투 전에 뜸 · '+saved,[x.made.length,x.calls]);
   x.calls.length=0;await x.w.enterRegion('hub','dist00');await x.w.enterRegion('dist00','hub');ok(!x.calls.some(c=>c.startsWith('scenes')),'오프닝: 다시 들어가면 되풀이하지 않음 · '+saved,x.calls);}
  {const x=world('poison',{ls});await x.w.enterRegion('ep1a10');for(let i=0;i<5;i++)x.w.tick();const i=x.w['__STORYWORLD_'+API.poison+'__'].inspect();ok(x.made.length===0&&!i.open&&!i.pending&&i.prefs.on===false&&x.calls.length===5,'중독의 도시: 안 뜨고 게임이 멈추지 않음 · '+saved,i);}
  for(const z of ['last301','last302']){const x=world('hwando',{ls,rooms:{last301:{id:'last301',layer:'STORY',engaged:true,r75Falling:true,enemies:[{nativeId:'l301-boss',hp:9,spawnState:'active'}]}}});await x.w.enterRegion(z);for(let i=0;i<5;i++)x.w.tick();const H=x.w['__STORYWORLD_'+API.hwando+'__'];ok(x.made.length===0&&!H.inspect().open&&H.want()===null&&H.inspect().prefs.on===false&&x.calls.length===5,'환도의 기억 '+z+': 안 뜨고 게임이 멈추지 않음 · '+saved,H.inspect());}
  {const x=world('rootgate',{ls,room:{id:'dist00',layer:'STORY',enemies:[]}}),r=x.w.interact();for(let i=0;i<9;i++)x.w.tick();ok(x.made.length===0&&r==='base'&&x.w['__STORYWORLD_'+API.rootgate+'__'].inspect().prefs.on===false,'뿌리의 문지기 문: 바로 원래 문 처리 · '+saved);}
  {const boss={name:'발록',boss:true,hp:0},x=world('betrayal',{ls,room:{id:'ep1a09b',layer:'STORY',enemies:[boss]}});x.w.killEnemy(boss);ok(x.made.length===1&&/betrayal\.mp4/.test(x.made[0].src)&&x.w.__STORYWORLD_BETRAYAL_VIDEO_R368__.inspect().open,'배신 장면: 지금처럼 나옴 · '+saved,x.made.length);}}
 // 경계: 다른 모드에서는 프롤로그 창을 열지 않는다(예전 오프닝 글과 같은 조건), 이미 읽었으면 안 연다, 자동 검사에서는 예전과 같다
 for(const [m,o] of [['영화 모드',{cinema:true}],['협동',{coop:true}],['이미 읽음',{read:['STORY:r75:prologue.pre']}],['자동 검사',{webdriver:true}],['프롤로그 끔',{ls:{'storyworld.r2067.tale':'{"on":false}'}}]]){const x=world('opening',o);await x.w.newGame();await x.w.enterRegion('dist00','hub');ok(x.made.length===0&&x.calls.join()==='narr:dist00',m+': 프롤로그 창 없이 원래 입장 서사',x.calls);}
 {const x=world('opening');await x.w.newGame();await x.w.enterRegion('dist00','hub',{noStory:true});ok(x.calls.length===0,'서사 없이 들어가라는 입장에는 글을 열지 않음',x.calls);}
 // 되돌리기: 스위치만 켜면 예전 그대로 나오고, 끈 동안 사용자가 저장해 둔 값을 덮어쓰지 않는다
 {const x=world('opening',{ls:{[K]:'{"opening":true}'}});await x.w.newGame();await x.w.enterRegion('dist00','hub');ok(x.made.length===1&&!x.calls.length,'오프닝을 다시 켜면 영상이 나옴',[x.made.length,x.calls]);}
 {const x=world('poison',{ls:{[K]:'{"poison":true}'}});await x.w.enterRegion('ep1a10');ok(x.made.length===1,'중독의 도시를 다시 켜면 영상을 받음');}
 for(const k of ['rootgate','poison']){const x=world(k);x.w['__STORYWORLD_'+API[k]+'__'].setPrefs({seen:false});const key=k==='poison'?'storyworld.r369.poison':'storyworld.r372.rootgate';ok(JSON.parse(x.st[key]).on===true&&x.w['__STORYWORLD_'+API[k]+'__'].inspect().prefs.on===false,'끈 동안 저장된 원래 값(켜짐)을 덮지 않음 '+k,x.st[key]);}
 console.log(JSON.stringify({checks:n,failed:bad}));process.exit(bad?1:0);})().catch(e=>{console.log('FAIL 예외',e.stack);process.exit(1);});
