'use strict';
// R1476 CPU 검사 — 영웅 효과음(사용자 업로드 sword/bow wav 7개) 기본 공격·스킬·적중·패링 적용. 귀로 듣는 검증이 아니다.
//  환도·슬레이어: 기본 공격=light, Q=heavy, W·E·R=soul, 적중=hit(스킬 적중 hitbig), 패링=parry. 헌터: 기본 공격·스킬=bowshoot, 적중=bowhit.
//  EGO·페르소나 형상, 다른 영웅, 끄기(storyworld.r1476.sfx=0)는 예전 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,400):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const N='hero-sfx-r1476.js',API='__STORYWORLD_HERO_SFX_R1476__',SRC=rd(path.join(R,'client-source',N));
ok(SRC.length>0,N+' 있음');
ok(SRC.length>0&&rd(path.join(R,'runtime-text',N))===SRC,N+' runtime-text 사본 = client-source');
{const html=rd(path.join(R,'runtime-text','index.html')),t=x=>html.indexOf('<script src="./'+x+'"></script>');
 ok(t(N)>0&&t(N)>t('sfx-r541.js')&&t(N)>t('combat-sfx-r785.js')&&t(N)>t('hidden-hero-sfx-r1155.js')&&t(N)>t('sfx-rules-r1049.js')&&t(N)>t('sfx-mix-r993.js')&&t(N)<t('combat-r118.js'),'태그: R541·R785·R1155·R1049·R993 뒤, combat-r118 앞',{n:t(N)});}
ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1476/r1476-cpu-check.cjs'),'pages.yml CPU 검사 줄');
ok(/'hero-sfx-r1476\.js'/.test(rd(path.join(ROOT,'scripts','verify-r96-public.py'))),'공개 확인 목록');
ok(rd(path.join(R,'runtime-inputs.json')).includes(N),'runtime-inputs 에 새 파일');
ok(!/\btick\s*=\s*function/.test(SRC),'tick 직접 감싸지 않음');
ok(!/addEventListener\(\s*['"]key/.test(SRC),'새 키 없음');
// 소리 파일
const FILES={light:2,heavy:2,soul:2,hit:3,hitbig:2,parry:2,bowshoot:2,bowhit:2};
const dur=f=>{try{return parseFloat(cp.execSync('ffprobe -v error -show_entries format=duration -of csv=p=0 '+f).toString());}catch(_){return NaN;}};
const vol=f=>{try{const o=cp.execSync('ffmpeg -i '+f+' -af volumedetect -f null - 2>&1').toString();return{mean:+/mean_volume: (-?[\d.]+)/.exec(o)[1],max:+/max_volume: (-?[\d.]+)/.exec(o)[1]};}catch(e){const o=String(e.stdout||e.stderr||'');const m=/mean_volume: (-?[\d.]+)/.exec(o),x=/max_volume: (-?[\d.]+)/.exec(o);return m&&x?{mean:+m[1],max:+x[1]}:null;}};
{const miss=[],big=[],loud=[],quiet=[],long=[];for(const[k,c]of Object.entries(FILES))for(let i=1;i<=c;i++){const f=path.join(R,'runtime-text/assets/r1476/sfx',k+'-'+i+'.ogg');
  if(!fs.existsSync(f)){miss.push(k+'-'+i);continue;}if(fs.statSync(f).size>60000)big.push(k+'-'+i);const v=vol(f),d=dur(f);
  if(!v||v.max>-4)loud.push([k+'-'+i,v]);if(!v||v.mean<-28||v.mean>-20)quiet.push([k+'-'+i,v]);if(!(d>0.2&&d<1.1))long.push([k+'-'+i,d]);}
 ok(!miss.length,'소리 파일 모두 있음(assets/r1476/sfx)',miss);ok(!big.length,'파일마다 60KB 이하',big);
 ok(!loud.length,'피크 -4dB 이하(깨짐 방지)',loud);ok(!quiet.length,'평균 -28~-20dB(기존 영웅 소리 -22~-26 과 비슷)',quiet);ok(!long.length,'길이 0.2~1.1초',long);}
ok(fs.existsSync(path.join(R,'source-sfx-r1476','sword_sfx_light_slash.wav'))&&fs.readdirSync(path.join(R,'source-sfx-r1476')).filter(f=>/\.wav$/.test(f)).length===7,'원본 wav 7개 보존');
// 가짜 엔진
function env({hero='hwando',form=null,off=false,hooks=true}={}){
 const played=[];const store={};if(off)store['storyworld.r1476.sfx']='0';
 const g={console,Math,JSON,Object,Array,Map,Set,WeakMap,Number,String,Promise,queueMicrotask:f=>f(),played,
  localStorage:{getItem:k=>store[k]??null,setItem(){}},performance:{now:()=>1000},document:{readyState:'complete',addEventListener(){}},addEventListener(){}};g.window=g;vm.createContext(g);
 vm.runInContext(`var time=10,started=true,modal=null,loading=false;var player={hero:${JSON.stringify(hero)},x:0,y:0,specialCD:0,storyWER:{ready:{}}};
  var P=(p)=>[{path:p,gain:.7}];
  var soundProfiles={attack:P('a'),special:P('s'),parry:P('pa'),r546Parry:P('old-parry'),r546Atk_hwando:P('old-atk-hwando'),r546Atk_slayer:P('old-atk-slayer'),r546Atk_seoha:P('old-atk-seoha'),
   r546Sp_hwando:P('old-sp-hwando'),r546Sp_slayer:P('old-sp-slayer'),r546Sp_hunter:P('old-sp-hunter'),r546Sp_seoha:P('old-sp-seoha'),r542Bow:P('old-bow'),
   r785Hit_hwando:P('old-hit-hwando'),r785HitBig_hwando:P('old-hitbig-hwando'),r785Hit_slayer:P('old-hit-slayer'),r785HitBig_slayer:P('old-hitbig-slayer'),r785Hit_hunter:P('old-hit-hunter'),r785HitBig_hunter:P('old-hitbig-hunter'),r785Hit_seoha:P('old-hit-seoha')};
  function sound(kind){played.push({kind,paths:((typeof soundProfiles!=="undefined"&&soundProfiles&&soundProfiles[kind])||[]).map(r=>r.path)});return kind;}
  function setupAudio(){return 'audio';}`,g);
 g.__STORYWORLD_SFX_COMFORT__={aliases:{}};
 g.__STORYWORLD_EGO_SOVEREIGN_R1046__={formActive:()=>form==='ego'};g.__STORYWORLD_PERSONA_HERO_R1113__={formActive:()=>form==='persona'};
 g.__hooks=[];if(hooks)g.__STORYWORLD_POST_HOOKS__={register:(m,h)=>{if(h.tick)g.__hooks.push(h.tick);}};
 vm.runInContext(SRC,g);
 const A=g[API];const tick=()=>{for(const f of g.__hooks)f();};
 const S=k=>{g.played.length=0;vm.runInContext('sound('+JSON.stringify(k)+')',g);return g.played[g.played.length-1];};
 const set=js=>vm.runInContext(js,g);const prof=k=>vm.runInContext('(soundProfiles['+JSON.stringify(k)+']||[]).map(r=>r.path)',g);
 return{g,A,tick,S,set,prof};}
const sec=(name,f)=>{try{f();}catch(e){ok(false,name+' 실행 오류',String(e).slice(0,200));}};
const isR=(arr,kind,c)=>Array.isArray(arr)&&arr.length>=Math.min(c,2)&&arr.every(p=>new RegExp('^assets/r1476/sfx/'+kind+'-\\d\\.ogg$').test(p));
for(const h of['hwando','slayer'])sec(h,()=>{const E=env({hero:h});ok(!!E.A,'API '+API);
 ok(isR(E.prof('r546Atk_'+h),'light',2),h+' 기본 공격 프로필 = light');
 ok(isR(E.prof('r785Hit_'+h),'hit',3),h+' 적중 프로필 = hit');ok(isR(E.prof('r785HitBig_'+h),'hitbig',2),h+' 스킬 적중 프로필 = hitbig');
 ok(E.prof('r546Atk_seoha')[0]==='old-atk-seoha'&&E.prof('r785Hit_seoha')[0]==='old-hit-seoha'&&E.prof('r546Sp_seoha')[0]==='old-sp-seoha','다른 영웅(서하) 소리는 그대로');
 E.tick();E.set('player.specialCD=9');ok(isR(E.S('special').paths,'heavy',2),h+' Q(쿨다운이 막 걸림) → heavy',E.g.played);
 ok(E.prof('r546Sp_'+h)[0]==='old-sp-'+h,'Q 가 끝나면 프로필을 되돌림');
 for(const s of['w','e','r']){E.tick();E.set(`player.storyWER.ready['${h}:${s}']=time+8`);ok(isR(E.S('special').paths,'soul',2),h+' '+s.toUpperCase()+' → soul');}
 E.tick();ok(E.S('special').paths[0]==='s','변화 없는 special(적 탄 등)은 그대로');
 ok(isR(E.S('parry').paths,'parry',2)&&E.prof('r546Parry')[0]==='old-parry','패링 → parry, 끝나면 되돌림');
 ok(E.S('dodge').kind==='dodge','다른 종류(구르기)는 그대로');});
sec('hunter',()=>{const E=env({hero:'hunter'});ok(isR(E.prof('r542Bow'),'bowshoot',2),'헌터 기본 공격(r542Bow) = bowshoot');
 ok(isR(E.prof('r546Sp_hunter'),'bowshoot',2),'헌터 스킬 = bowshoot');ok(isR(E.prof('r785Hit_hunter'),'bowhit',2)&&isR(E.prof('r785HitBig_hunter'),'bowhit',2),'헌터 적중 = bowhit');
 ok(E.S('parry').paths[0]==='old-parry'||E.S('parry').paths[0]==='pa','헌터 패링은 예전 그대로(검 패링 아님)');
 ok(E.prof('r546Atk_hwando')[0].startsWith('assets/r1476/sfx/light'),'환도 프로필도 같이 바뀜(영웅 무관 등록)');});
sec('형상',()=>{for(const f of['ego','persona']){const E=env({hero:f==='ego'?'hwando':'lauren',form:f});E.tick();E.set('player.specialCD=9');ok(E.S('special').paths[0]==='s',f+' 형상 Q 는 이 오버레이가 건드리지 않음(R1155 몫)');
  ok(E.S('parry').paths[0]==='pa',f+' 형상 패링 그대로');}});
sec('다른 영웅',()=>{const E=env({hero:'seoha'});E.tick();E.set('player.specialCD=9');ok(E.S('special').paths[0]==='s'&&E.S('parry').paths[0]==='pa','서하 스킬·패링 그대로');});
sec('끄기',()=>{const E=env({off:true});ok(E.prof('r546Atk_hwando')[0]==='old-atk-hwando'&&E.S('parry').paths[0]==='pa','storyworld.r1476.sfx=0 → 그대로');});
sec('덮어씀 복구',()=>{const E=env({hero:'hwando'});E.set("soundProfiles.r785Hit_hwando=[{path:'assets/r785/sfx/hit-hwando-1.ogg',gain:.85}]");E.A.apply();ok(isR(E.prof('r785Hit_hwando'),'hit',3),'R785 가 프로필을 다시 써도 apply 가 되돌려 놓음');
});
sec('안전',()=>{const E=env({hero:'hwando'});E.set('soundProfiles=undefined');let t=false;try{E.A.apply();E.S('parry');}catch(_){t=true;}ok(!t,'soundProfiles 없어도 오류 없음');
 const F=env({hero:'hwando',hooks:false});F.set('player.specialCD=0');F.S('hurt');F.set('player.specialCD=9');ok(isR(F.S('special').paths,'heavy',2),'POST_HOOKS 없어도 호출마다 기준값을 잡아 Q 판별');
 const I=env({hero:'hwando'}).A.inspect();ok(I.stats.errors===0&&I.directListeningVerified===false,'오류 0·귀 검증 안 함 표시');});
console.log('\n'+(n-bad)+'/'+n+(bad?' — 실패 '+bad:' — 모두 통과'));process.exit(bad?1:0);
