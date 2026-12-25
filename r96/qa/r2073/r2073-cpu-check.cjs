'use strict';
// R2073 첫 화면·오프닝 소리: 빌드 연결 · 언제 나는지 · 설정 존중 · 옅어지며 사라짐 · 고르는 소리 · 오프닝 영상 소리의 오르내림(R2067).
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}};
const N='first-sound-r2073.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),t=x=>html.indexOf('<script src="./'+x+'"></script>');
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');ok(t(N)>t('first-face-r2066.js')&&t('first-face-r2066.js')>0,'index.html: 첫 화면 모듈 다음');
const row=JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.find(f=>f.path===N);ok(row&&row.sha256===crypto.createHash('sha256').update(src).digest('hex'),'배포 목록의 해시 일치');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'"),'verify-r96-public.py 기대 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r2073/r2073-cpu-check.cjs'),'pages.yml CPU 검사 줄');
const idx=JSON.parse(rd(path.join(R,'runtime-text/assets/r308/bgm/index.json')));
function world(o={}){const els=[],X={els,now:0,title:true,tale:false,timers:[],handlers:{},navigator:{webdriver:!!o.bot,userActivation:{hasBeenActive:!!o.active}},settings:{music:true,bgm:.5,sound:true,volume:.8,...o.settings},started:false,
  localStorage:{getItem:k=>o.store?.[k]??null},performance:{now:()=>X.now},setInterval(f){X.timers.push(f);},urlFor:p=>p,
  Audio:function(s){Object.assign(this,{src:s||'',volume:1,paused:true,currentTime:0,loop:false,on:{},plays:0,addEventListener(k,f){this.on[k]=f;},pause(){this.paused=true;},play(){this.plays++;if(!X.navigator.userActivation.hasBeenActive)return Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'}));this.paused=false;return Promise.resolve();}});els.push(this);},
  document:{hidden:false,addEventListener(k,f){X.handlers['d:'+k]=f;},getElementById:id=>id==='r309v'?(X.tale?{classList:{contains:c=>c==='r2067'}}:X.plain?{classList:{contains:()=>false}}:null):id==='campaignNew54'?(X.title?{}:null):null}};
 X.addEventListener=(k,f)=>{(X.handlers[k]=X.handlers[k]||[]).push(f);};X.window=X;vm.createContext(X);vm.runInContext(src,X);X.api=X.__STORYWORLD_FIRST_SOUND_R2073__;
 X.run=s=>{for(let i=0;i<s*20;i++){X.now+=50;for(const f of X.timers)f();}};X.fire=k=>{for(const f of X.handlers[k]||[])f({type:k});};X.music=()=>els.find(e=>/r308/.test(e.src));return X;}
{const X=world();X.run(1);ok(!X.music()||X.music().paused,'누르기 전에는 브라우저 규칙대로 조용히 기다림');X.navigator.userActivation.hasBeenActive=true;X.fire('pointerdown');X.run(.2);const m=X.music();ok(m&&!m.paused&&m.loop,'처음 누르면 첫 화면 곡이 흐름');
 const row=Object.values(idx.tracks).find(t=>t.path===m?.src);ok(row&&/CC0|Public domain/i.test(row.license),'곡은 게임에 이미 있는 CC0·퍼블릭 도메인 녹음',m?.src);
 const v0=m.volume;ok(v0<.1,'툭 켜지지 않고 작게 시작',v0);X.run(4);const v1=m.volume;ok(v1>.12&&v1<=.5*.6,'배경음 설정보다 크지 않게',v1);
 X.settings.bgm=.1;X.run(3);ok(m.volume<v1*.35,'배경음 음량을 줄이면 따라 줄어듦',m.volume);X.settings.music=false;X.run(3);ok(m.paused,'음악을 끄면 멈춤');X.settings.music=true;X.settings.bgm=.5;X.run(3);ok(!m.paused&&m.volume>.12,'다시 켜면 이어짐');
 X.document.hidden=true;X.handlers['d:visibilitychange']?.();ok(m.paused,'창을 숨기면 바로 멈춤');X.document.hidden=false;X.run(3);ok(!m.paused,'돌아오면 이어짐');
 X.title=false;X.run(2);ok(!m.paused,'칸 고르기·불러오는 화면에서도 이어짐');X.started=true;X.run(.3);const a=m.volume;ok(!m.paused&&a>0,'게임이 시작되면 툭 끊지 않고');X.run(3);ok(m.paused,'서서히 사라져 멈춤');
 m.currentTime=20;X.settings.bgm=0;X.tale=true;X.run(3);ok(!m.paused&&m.volume>.03&&m.volume<v1*.7,'오프닝에서는 같은 곡이 녹음 밑에 낮게(오프닝이 배경음을 0 으로 잠근 동안에도)',m.volume);ok(m.currentTime===20,'첫 화면에서 듣던 곳부터');
 X.tale=false;X.settings.bgm=.5;X.run(.2);ok(!m.paused,'오프닝이 닫혀도 툭 끊지 않고');X.run(3);ok(m.paused,'사라져 정원의 곡에 넘김');ok(X.api.inspect().lastError===null,'오류 없음',X.api.inspect().lastError);}
{const X=world({active:true,settings:{bgm:0}});X.run(2);ok(!X.music()||X.music().paused,'배경음 0 이면 첫 화면도 조용');X.started=true;X.tale=true;X.run(2);ok(!X.music()||X.music().paused,'배경음 0 이면 오프닝도 조용');}
{const X=world({active:true});X.title=false;X.run(2);ok(!X.music(),'첫 화면이 뜬 적 없으면 받지도 않음');X.plain=true;X.started=true;X.run(2);ok(!X.music(),'프롤로그를 얹지 않은 오프닝에는 끼어들지 않음');}
{const X=world({active:true});X.run(2);const m=X.music();m.on.error?.();X.run(2);ok(m.paused&&X.els.filter(e=>/r308/.test(e.src)).length===1,'곡을 못 읽으면 조용히 그만둠');}
ok(!world({active:true,bot:true}).timers.length,'자동 검사 브라우저에서는 쉼');ok(!world({active:true,store:{'storyworld.r2073.sound':'off'}}).timers.length,'끄기');
{const X=world({active:true}),k=()=>X.els.filter(e=>/menu_navi/.test(e.src)).reduce((s,e)=>s+e.plays,0),b={},c={};X.api.pick(b);ok(k()===1,'고른 줄이 바뀌면 작은 소리');X.now+=200;X.api.pick(b);ok(k()===1,'같은 줄에서는 다시 안 남');X.now+=10;X.api.pick(c);X.now+=10;X.api.pick(b);ok(k()===2,'빠르게 훑어도 따닥거리지 않음',k());
 const e=X.els.find(e=>/menu_navi/.test(e.src));ok(e.volume>0&&e.volume<=.8*.2,'누르는 소리보다 훨씬 작음',e.volume);X.settings.sound=false;X.now+=500;X.api.pick({});ok(k()===2,'효과음을 끄면 안 남');}
// ── 오프닝 영상 소리(R2067) ──
{const s=rd(path.join(R,'client-source/first-tale-r2067.js')),X={performance:{now:()=>0},localStorage:{getItem:()=>null},addEventListener(){},requestAnimationFrame(){}};X.window=X;vm.createContext(X);vm.runInContext(s,X);const f=X.__STORYWORLD_FIRST_TALE_R2067__.pure.swell;
 ok(typeof f==='function','영상 소리 오르내림 함수가 있음');if(f){let v=0,l=[];for(let i=0;i<60;i++){v=f(v,1/60,2,true);l.push(v);}ok(l[0]<.1&&v===1&&l.every((x,i)=>!i||x-l[i-1]<.1),'다시 흐를 때 부드럽게 커짐',l.slice(0,4));
  l=[];for(let x=.5;x>0;x-=1/60){v=f(v,1/60,x,true);l.push(v);}ok(v<.08&&l.every((x,i)=>!i||l[i-1]-x<.1),'멈추기 전에 부드럽게 잦아듦',l.slice(-3));ok(f(.5,1/60,2,false)===0,'멈춰 있거나 빨리 돌리는 동안은 0');ok(f(1,1/60,Infinity,true)===1,'마지막 장면은 끝까지 제 음량');}}
console.log(`R2073 cpu ${n-bad}/${n}`);process.exit(bad?1:0);
