/* R2951 제1부 보스 여섯의 등장·국면 전환·처치 장면. 뿌리의 문지기 무대(R2460)의 방식을 이야기마다 다른 장면으로 잇는다.
 *  거미동굴: 거미줄이 팽팽해지고 끊기며 포털이 열린다 · 늪: 물밑의 손과 얼굴이 떠올랐다 사람의 얼굴로 돌아온다 · 무너진 성: 일곱 그림자와 봉인 사슬
 *  되살아난 밤: 칼마다 새겨진 동료의 문양이 켜졌다 하나씩 꺼진다 · 일곱 기둥: 불이 차례로 붙고 차례로 꺼진다 · 추락: 진이 깨지고 검은 소용돌이가 모든 것을 삼킨다
 * 규칙 고정: 그림과 카메라뿐이다. 피해·체력·판정·기믹·키를 바꾸지 않는다. 등장과 전환 동안 보스가 잠깐 서 있을 뿐이다.
 * 그림은 지역마다 시트 한 장(qa/r2951/stage-sheets.py), 그리기 호출은 여섯 안팎. 방을 벗어나면 모두 치운다.
 * 끄기: localStorage 'storyworld.r2951.scenes'='off' 또는 설정 창. 자동 검사 브라우저(webdriver)에서는 'on' 을 적은 때만 켜진다. */
(()=>{'use strict';
const REV='R2951',KEY='storyworld.r2951.scenes',SEEN='storyworld.r2951.seen',FELL='storyworld.r2951.fell';
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k);return k*k*(3-2*k);},out=k=>1-Math.pow(1-clamp(k),3),TAU=Math.PI*2,rnd=(a=1,b=0)=>b+(a-b)*Math.random();
const V=(x,h,y)=>[x,h,y];

// ── 셈(그림과 떨어져 검사할 수 있는 것) ──
const RULE=Object.freeze({turn:Object.freeze([.65,.3]),see:9,snap:1.75,intro:3.4,again:1.1,turnT:1.8,held:1.35,brisk:1.8,seat:Object.freeze({x:16,y:13}),max:Object.freeze({strand:72,thing:120}),
 /* 처치 장면의 길이(초)와, 다음 이야기로 넘기기 전까지 붙드는 시각 */ dead:Object.freeze({dist01:4.4,dist02:4.8,dist03:4,dist04:4.6,dist05:4.6,dist06:5.4}),rest:.5});
const stageOf=f=>f<=RULE.turn[1]?2:f<=RULE.turn[0]?1:0;
const bez=(p,t)=>{const u=1-t;return[0,1,2].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i]);};
/* 띠 하나를 t 에서 둘로 자른다. 뒤 토막은 끝(끊긴 자리)이 마지막 점이 되도록 거꾸로 돌려준다 */
const split=(p,t)=>{const L=(a,b)=>a.map((v,i)=>mix(v,b[i],t)),a=L(p[0],p[1]),b=L(p[1],p[2]),c=L(p[2],p[3]),d=L(a,b),e=L(b,c),m=L(d,e);return[[p[0].slice(),a,d,m],[p[3].slice(),c,e,m.slice()]];};
/* 방 한가운데를 둘러싼 자리. 각도 0 = 화면 위쪽(x+y 가 줄어드는 쪽), + 는 화면 오른쪽으로 */
const seat=()=>G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.seat(),null)||(S?.dream?DREAM().seat():null)||S?.D.seat||RULE.seat,around=(a,r)=>{const c=seat();return[c.x+Math.cos(a-Math.PI*.75)*r,c.y+Math.sin(a-Math.PI*.75)*r];};
/* 뒤에 선 것은 높이, 앞에 선 것은 낮게: 싸움을 가리지 않는다 */
const back=a=>.5+.5*Math.cos(a);

/* 장면마다 필요한 것만 적는다. K = 띠 줄, C = 칸 번호(stage-sheets.py 와 같은 차례) */
const SCENES={
 dist01:{id:'mb-dist01',name:'거미줄과 포털',K:{silk:0,web:1,beam:2,soul:3},C:{cocoon:0,skull:1,sword:2,feather:3,bone:4,shard:5,spark:6,blade:7},src:'assets/r4528/dist01.webp'/* R4528: 7번 칸에 검 한 자루를 더한 시트(tools/r4528/angel-sword.py). 나머지 칸은 그대로 */,tint:[.05,.025,.09],ground:'web',count:{line:9,hang:6}},
 dist02:{id:'mb-dist02',name:'물밑의 얼굴',K:{weed:0,water:1,beam:2,soul:3},C:{hand:0,hand2:1,hand3:2,face:3,weed:4,feather:5,drop:6,spark:7,warm:8},tint:[.01,.045,.045],ground:'swamp',water:true,count:{hand:6,face:4}},
 dist03:{id:'mb-dist03',name:'일곱 그림자',K:{chain:0,shade:1,beam:2,flame:3},C:{link:0,stone:1,ash:2,spark:3},tint:[.06,.02,.02],ground:'shade',count:{chain:7}},
 dist04:{id:'mb-dist04',name:'지워지지 않은 문양',K:{soul:0,chain:1,beam:2,flame:3},C:{sword:0,hand:1,grave:2,crest:3,ash:4,stone:5,spark:6,blade:7},tint:[.02,.035,.06],ground:'grave',cold:true,count:{sword:7}},
 dist05:{id:'mb-dist05',name:'차례로 붙는 불',K:{chain:0,flame:1,beam:2,soul:3},C:{lock:0,stone:1,spark:2,ash:3},tint:[.06,.025,.012],ground:'pillar',count:{pillar:7}},
 dist06:{id:'dist06-boss',name:'추락',K:{chain:0,flame:1,beam:2,dark:3},C:{web:0,swamp:1,grave:2,rune:3,arms:4,sword:5,stone:6,spark:7,ash:8,boulder:9},src:'assets/r4528/dist06.webp'/* R4528: 9번 칸에 떨어진 바위를 더한 시트(tools/r4528/boulder.py) */,tint:[.07,.015,.02],ground:'fall',tall:1.15,far:.86,dim:.3,count:{chain:6,flame:5}}};
for(const z of Object.keys(SCENES))SCENES[z].src=SCENES[z].src||'assets/r2951/'+z+'.webp';

// ── 켜고 끄기 ──
const DEF=()=>!G(()=>navigator.webdriver===true,false);
const load=()=>{const v=G(()=>localStorage.getItem(KEY),null);return v==='off'?false:v==='on'?true:DEF();};
let on=load(),lastError=null,installed=false;const stats={intros:0,turns:0,deaths:0,events:0,errors:0};
const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
const T=()=>G(()=>time,0),P=()=>G(()=>player,null),R=()=>G(()=>room,null);
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
const low=()=>G(()=>settings.lowFx===true,false)||G(()=>JSON.parse(localStorage.getItem('storyworld.r1043.perf7')).step<=2,false);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__.mode(),null);return !m||m==='off';};
const busy=()=>G(()=>!!(modal||loading||typeof storyScene!=='undefined'&&storyScene),false);
const cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const seenOf=(k,z)=>G(()=>JSON.parse(localStorage.getItem(k)||'[]'),[]).includes(z),mark=(k,z)=>G(()=>{const l=JSON.parse(localStorage.getItem(k)||'[]');if(!l.includes(z)){l.push(z);localStorage.setItem(k,JSON.stringify(l));}});
/* 이야기의 그 보스 방과, 같은 보스를 쓰는 이야기의 문·탑 쿼터뷰(R3080)에서만. 무한생존 본진·완전 3D·되찾아온 방·영화 모드·함께하기에서는 원래 전투 그대로 */
/* R2966 사몽의 대면 구역: 열쇠는 구역 id, 자리는 단상, 보스는 그 방이 세운 보스, 국면은 진술·매듭이 풀린 만큼 */
const DREAM=()=>window.__STORYWORLD_DREAM_BOSS_R2966__,dream=()=>G(()=>DREAM().key(),null),at=()=>dream()||G(()=>zone,'');
const ROOMS=()=>window.__STORYWORLD_BOSS_ROOMS_R3080__,roomKind=()=>G(()=>ROOMS().kind(),null);
function here(){const r=R();return !!(on&&r&&G(()=>started,false)&&SCENES[at()]&&(r.layer==='STORY'||!!dream())&&!r.egoVisitId151&&solo()&&!cinema()
 &&(roomKind()||!r.survivalR600&&!G(()=>window.__STORYWORLD_SURVIVAL_R600__.active(),false)&&!G(()=>window.__STORYWORLD_TOWER_R1431__.here(),false)));}
const alive=e=>!!e&&e.hp>0&&!e.deadRecorded&&(!e.spawnState||e.spawnState==='active');
const bossIn=(r,id)=>{const L=(r?.enemies||[]).filter(e=>e&&!e.r945Clone&&!e.r61Summoned);const M=L.filter(e=>e.nativeId===id||e.id===id||SCENES[at()]?.id===id&&SCENES[at()].also===e.nativeId/* R4433: 같은 무대를 먼저 쓰는 앞 보스 */);/* R4117: 이름표가 같은 둘(병원의 감독과 집도의)은 지금 나와 있는 쪽 */return M.find(e=>e.hp>0&&!e.deadRecorded&&e.spawnState!=='hidden'&&e.spawnState!=='dead'/* 이미 쓰러진 앞 보스가 무대를 쥐고 있지 않게 */)||M[0]||roomKind()==='door'&&L.find(e=>e.r1430Duel&&!e.r61Clone)||null;};/* R3660: 이야기에서 둘이 함께 나오는 보스(한리안·백이온)는 문에 한 명만 선다 → 그 일기토 보스가 장면의 임자 */
const B3=()=>window.__STORYWORLD_BOSS3D_R1590__,act3=(k,o)=>G(()=>B3().act(S.e,k,o),null)||null,form3=n=>G(()=>B3().form(S.e,n),null);

// ── 진행 ──
let S=null;const FORE=2.8,lasts=()=>S.fore?FORE:S.D.dead||RULE.dead[S.z],/* 이야기가 정한 패배(R75)는 보스의 체력을 남긴 채 끝난다 */lost=()=>S.room?.r75Falling===true&&!roomKind()/* 이야기의 문·탑은 이 값을 늘 참으로 두어 그 패배를 끈다 */,/* 뒤 글을 놓아주는 때 */handAt=()=>S.cut??lasts()-RULE.rest;const clock={game:0,real:0,dt:0},slow={k:1,left:0};
function fresh(r,e,z){return{z,D:SCENES[z],room:r,e,dream:!!dream(),mode:'sleep',t:0,stage:0,holdTo:0,hx:e.x,hy:e.y,snap:RULE.snap,end:RULE.intro,snapped:false,acted:false,named:false,later:null,cut:null,pace:1,q:[],wave:[9,0],open:0,want:0,lit:0,litTo:0,go:0,goTo:0,die:0,dieTo:0,flash:0,dark:1,done:false,seen:seenOf(SEEN,z)};}
function slowmo(k,sec){if(calm())return;slow.k=k;slow.left=sec;}
function hold(sec){S.holdTo=Math.max(S.holdTo,T()+sec);S.hx=S.e.x;S.hy=S.e.y;S.e.r1640Quiet=Math.max(+S.e.r1640Quiet||0,S.holdTo+.4);}
/* 장면의 사건: 시각(장면 안의 초) → 할 일. 차례대로 한 번씩 */
const on1=(t,f)=>S.q.push({t,f});
function cue(){S.q.sort((a,b)=>a.t-b.t);while(S&&S.q.length&&S.q[0].t<=S.t+1e-9){const c=S.q.shift();stats.events++;c.f();}}
function go(mode){S.mode=mode;S.t=0;S.q.length=0;}
const level=f=>S.dream?DREAM().stage(f):stageOf(f);
function begin(){const e=S.e,f=e.hp/Math.max(1,+e.maxHp||1);S.stage=level(f);
 if(S.stage>0||f<.985){/* 이어 하기: 지나간 등장은 다시 보여 주지 않는다 */go('fight');S.snapped=true;ACTS[S.z].ready();form3(S.stage);return;}
 stats.intros++;go('intro');ACTS[S.z].intro(S.snap);S.t=calm()||S.seen?RULE.again:0;hold(RULE.intro-S.t);mark(SEEN,S.z);if(S.t<.01)thump(.8);}
function turn(n){S.stage=n;stats.turns++;go('turn');hold(RULE.held);S.wave=[0,1.3];slowmo(.35,.45);shake(.5);form3(n);act3('form'+n);thump(1);ACTS[S.z].turn(n);}
/* R4441: 뒤에 같은 무대를 쓸 보스가 아직 숨어 기다리면(감독 → 집도의, 웃는 가면 → 루시퍼) 이 지역 이야기의 마지막 장면은 아껴 두고 짧게 무너진다 */
const waits=()=>!S.dream&&!roomKind()&&(S.room.enemies||[]).some(e=>e&&e!==S.e&&!e.r945Clone&&!e.r61Summoned&&!e.r61Clone&&e.hp>0&&!e.deadRecorded&&e.spawnState==='hidden'&&(e.id===S.D.id||e.nativeId===S.D.id));
function crumble(){const e=S.e,C=S.D.C,bit=C.shard??C.glass??C.splinter??C.spark,leaf=C.paper??C.black??C.dust??C.leaf??bit;spray(e.x,1.6,e.y,bit,12,4.6,{s:.28});spray(e.x,1.2,e.y,leaf,12,3.6,{leaf:true,s:.38});
 /* 무대 장치가 하나씩 힘을 잃고 걷힌다 */things.filter(q=>q.life===Infinity).forEach((q,i)=>{q.life=q.age+.7+Math.min(1.2,i*.07);q.out=.6;});strands.filter(q=>q.life===Infinity).forEach((q,i)=>{q.life=q.age+.6+Math.min(1.2,i*.05);});S.litTo=0;on1(.5,()=>rumble(.6,1));}
function die(){stats.deaths++;S.fore=waits();if(S.fore){go('dead');S.holdTo=0;slowmo(.08,.22);shake(.7);thump(1);S.flash=1;crumble();return;}const again=seenOf(FELL,S.z);go('dead');S.holdTo=0;S.pace=again?RULE.brisk:1;mark(FELL,S.z);slowmo(.08,.22);shake(.7);thump(1);S.flash=1;ACTS[S.z].dead();}
function tickStage(dt){const e=S.e;S.t+=dt*S.pace;
 if(S.mode!=='dead'&&(e.hp<=0||e.deadRecorded||lost())){if(S.mode==='sleep')ACTS[S.z].ready();die();return;}
 const f=e.hp/Math.max(1,+e.maxHp||1);
 if(S.mode==='sleep'){const p=P();if(alive(e)&&p&&!busy()&&!(e.r4619Wait>time)/* 앞을 막아선 사념체가 쓰러질 때까지(R4619) */&&Math.hypot(e.x-p.x,e.y-p.y)<RULE.see)begin();return;}
 if(S.mode==='intro'){if(!S.acted&&S.t>=S.snap-1.2){S.acted=true;const a=act3('intro');if(a?.marks?.snap>0){const d=S.t+a.marks.snap-S.snap;if(d>0){for(const c of S.q)if(c.t>=S.snap-.02)c.t+=d;S.snap+=d;S.end+=d;}hold(S.end-S.t);}}
  cue();if(!S.snapped&&S.t>=S.snap){S.snapped=true;S.wave=[0,1.6];S.flash=.7;shake(.8);thump(1);rumble(.9,1);slowmo(.3,.26);ACTS[S.z].snap();nameCard();}if(S.t>=S.end)go('fight');return;}
 cue();if(S.mode==='turn'&&S.t>=RULE.turnT)go('fight');
 if(S.mode==='fight'){const n=level(f);if(n>S.stage)turn(S.dream?S.stage+1:n);}
 if(S.mode==='dead'&&!S.done&&S.t>=lasts())S.done=true;}
function step(dt){const r=R();if(!here()){if(S)leave();return;}if(S&&(S.room!==r||S.z!==at()))leave();if(S&&!S.dream&&S.mode==='sleep'&&!r.enemies?.includes(S.e))leave();/* R4117: 아직 안 깨운 보스가 방에서 사라졌으면 남은 쪽을 기다린다 */
 /* R4117: 앞 보스의 마지막 장면이 끝난 뒤 같은 방에 다음 보스가 나오면 무대를 넘긴다 */if(S&&!S.dream&&S.mode==='dead'&&S.done&&!S.later){const e=bossIn(r,SCENES[S.z].id);if(e&&e!==S.e&&alive(e)&&e.spawnState!=='hidden')leave();}
 if(!S){const z=at(),e=dream()?DREAM().boss(r):bossIn(r,SCENES[z].id);if(!e||!(e.hp>0)||e.deadRecorded)return;S=fresh(r,e,z);if(S.dream){css();lamp(true);}ACTS[z].set();}
 tickStage(dt);if(S?.mode==='dead'&&S.t>=handAt()&&S.later){const f=S.later;S.later=null;f();}}
/* R3355: 붙들어 둔 끝맺음은 그 보스의 방에서만 돌린다. 문을 먼저 나서면 다음 맵이 깬 것으로 적혔다 */
function leave(){const f=S?.later,r=S?.room;S=null;slow.left=0;undress();if(f&&r===R()&&G(()=>started,false)&&R()?.cleared!==true)G(f);}

// ── 카메라·흔들림·소리 ──
let shakeA=0,raw=null,shown=null;const cam={z:1,x:0,y:0};
const shake=a=>{if(!calm()&&G(()=>settings.shake!==false,true))shakeA=Math.max(shakeA,a);};
function shot(){const e=S.e,p=P(),C=seat();if(calm()||!p)return[1,0,0];const see=(k,z,m)=>[mix(1,z,k),(e.x-p.x)*m*k,(e.y-p.y)*m*k];
 if(S.mode==='intro'){const a=ease(S.t/.6),d=ease((S.t-S.end+.9)/.85),wide=S.snapped?ease((S.t-S.snap)/.2):0;const k=a*(1-d),tall=S.D.tall||0/* 키가 큰 보스는 머리가 띠에 잘린다 */;return[mix(1,mix(tall?1.18:1.42,tall?.98:1.08,wide),k),(mix(C.x,e.x,ease(S.t/1.2))-p.x)*.85*k-tall*k,(mix(C.y,e.y,ease(S.t/1.2))-p.y)*.85*k-tall*k];}
 if(S.mode==='turn')return see(ease(S.t/.22)*(1-ease((S.t-1.1)/.65)),S.t<.55?1.3:1.04,.6);
 if(S.mode==='dead'){const L=lasts(),k=ease(S.t/.2)*(1-ease((S.t-L+1)/.9));return see(k,S.t<.8?1.38:S.D.far||1.02,.7);}
 /* R4097: 둘만의 싸움에서는 둘 사이를 본다(확대는 그대로) */const q=S.mode==='fight'&&G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.owns(e)&&window.__STORYWORLD_BOSS_DUEL_R4093__.look(clock.dt||0),null)||[0,0];return[1,q[0],q[1]];}
function camera(base,self,args,dt){if(raw!==null&&G(()=>zoom===shown,false))zoom=raw;raw=null;const p=P();let z=1,x=0,y=0;if(S&&p&&!busy()){[z,x,y]=shot();if(S.dream&&!calm()&&!(S.mode==='dead'&&S.done))z*=1.17;/* 사몽의 큰 방에서는 이야기 방의 대결(R2130)만큼 다가선다 */}
 const g=1-Math.exp(-dt/.09);cam.z+=(z-cam.z)*g;cam.x+=(x-cam.x)*g;cam.y+=(y-cam.y)*g;if(Math.abs(cam.z-1)<.002&&z===1)cam.z=1;if(Math.hypot(cam.x,cam.y)<.01&&!x&&!y)cam.x=cam.y=0;
 let sx=0,sy=0;if(shakeA>.01){const t=clock.real*47;sx=Math.sin(t)*shakeA*.16;sy=Math.sin(t*1.31+2)*shakeA*.16;shakeA*=Math.exp(-dt*6.5);}else shakeA=0;
 const X=cam.x+sx,Y=cam.y+sy;let r;if(p&&(X||Y)){const a=p.x,b=p.y;p.x=a+X;p.y=b+Y;try{r=base.apply(self,args);}finally{p.x=a;p.y=b;}}else r=base.apply(self,args);
 if(cam.z!==1&&G(()=>zoom>0,false)){raw=zoom;zoom=shown=raw*cam.z;}return r;}
// Use the existing short, conditioned game recordings. The normal SFX
// bus owns master volume, voice stealing, cooldowns and scene cancellation.
const cues713={thump:'lauren-hit',rumble:'ego-hit',clank:'hwando-hit',chime:'michaela-hit',
 grit:'persona-hit',splash:'neon-launch',whoosh:'hunter-launch'};
// 작게 부른 소리(.6 아래)는 따로 여린 종류로 튼다: 잔소리가 큰 한 방과 같은 크기로 울리거나 다른 소리를 누르지 않게.
function sceneSound(name,amount){
 if(!(amount>0)||typeof sound!=='function'||typeof soundProfiles==='undefined')return;
 try{
  if(typeof settings!=='undefined'&&(!settings.sound||!(settings.volume>0)))return;
  const kind='r713_'+name+(amount<.6?'_soft':'');
  if(!soundProfiles[kind]?.length)soundProfiles[kind]=[1,2].map(i=>({
   key:kind+'_'+i,path:'assets/sw38/'+cues713[name]+'-'+i+'.mp3',gain:.8,r541:true
  }));
  sound(kind)?.catch?.(()=>{});
 }catch(_){/* a missing audio device must not abort the boss scene */}
}
const thump=(v=1)=>sceneSound('thump',v),chime=(n,v=1)=>sceneSound('chime',v),
 clank=(v=1)=>sceneSound('clank',v),/* 옛 잡음의 세기는 .03~.34 로 적혀 있다 */noise=(v=.17)=>sceneSound('grit',v*6),
 rumble=(v=1)=>sceneSound('rumble',v),splash=(v=1)=>sceneSound('splash',v),whoosh=(v=1)=>sceneSound('whoosh',v);

// ── 띠와 조각 ── 단위는 바닥 칸, 높이 1 = 한 칸
const strands=[],things=[];let seq=0;
const Z=(x,y)=>x+y;
/* 띠: 네 점으로 휘는 리본. to 만큼 자라고, 끝은 용수철로 흔들리며, vib 는 튕긴 줄의 떨림 */
const foot=(x,y,o={})=>/* 불 밑동의 빛: 바닥에 납작하게 깔린 타원. 앞으로 당기고 그만큼 들어야 바닥에 묻히지 않는다(화면에서는 제자리) */strand({p:[V(x-.36,.42,y+1.16),V(x+.1,.42,y+.7),V(x+.7,.42,y+.1),V(x+1.16,.42,y-.36)],row:S.D.K.beam,w:.46,grow:1,a:.75,add:.9,sway:0,rep:.1,kind:'foot',...o});
function strand(o){if(strands.length>=RULE.max.strand)return null;const q={p:o.p,row:o.row,w:o.w??.2,w1:o.w1??o.w??.2,grow:o.grow??0,to:o.to??1,speed:o.speed??3,wait:o.wait??0,life:o.life??Infinity,a:o.a??1,add:o.add??0,sway:o.sway??.03,flow:o.flow??0,rep:o.rep??.5,vib:o.vib??0,seed:(seq=(seq+37)%997)/997,o:[0,0,0],v:[0,0,0],rest:[0,0,0],kind:o.kind||'',i:o.i??0,age:0,fade:0,front:o.front??null,soft:false,tone:o.tone||null};strands.push(q);return q;}
const kick=(s,x,h,y)=>{if(!s)return;s.v[0]+=x;s.v[1]+=h;s.v[2]+=y;};
const pluck=(s,v)=>{if(s)s.vib=Math.max(s.vib,v);};
const endOf=(s,t=1)=>{const q=bez(s.p,t*s.grow),k=t*s.grow,b=3*(1-k)*(1-k)*k*.2+3*(1-k)*k*k*.62+k*k*k;return[q[0]+s.o[0]*b,q[1]+s.o[1]*b,q[2]+s.o[2]*b];};
/* 끊는다: 두 토막이 팽팽하던 힘으로 튕겨 나가 늘어진다 */
function cut(s,t=.5,power=1){const i=strands.indexOf(s);if(i<0)return[];strands.splice(i,1);const got=[];for(const p of split(s.p,t)){const q=strand({...s,p,grow:1,to:1,wait:0,life:1.5,vib:.12,kind:'cut'});if(!q)continue;const dx=p[0][0]-p[3][0],dh=p[0][1]-p[3][1],dy=p[0][2]-p[3][2],up=p[0][1]>p[3][1]+.6;q.soft=true;q.rest=up?[dx*.9,-Math.min(1.2,dh*.2),dy*.9]:[dx*.2,-Math.max(0,p[3][1]-.1),dy*.2];kick(q,dx*3.4*power,dh*2.6*power,dy*3.4*power);got.push(q);}return got;}
/* 조각: 화면을 보는 그림 한 장. base = 바닥에 선 것(rise 만큼 땅에서 솟는다) */
function thing(o){if(things.length>=RULE.max.thing)return null;const q={x:o.x,h:o.h??0,y:o.y,cell:o.cell,s:o.s??.4,rot:o.rot??0,spin:o.spin??0,vx:o.vx??0,vy:o.vy??0,vh:o.vh??0,g:o.g??0,drag:o.drag??0,life:o.life??Infinity,out:o.out??.35,in:o.in??0,a:o.a??1,add:o.add??0,base:!!o.base,rise:o.rise??1,riseTo:o.riseTo??o.rise??1,speed:o.speed??3,wait:o.wait??0,flip:o.flip?-1:1,flat:o.flat??1,tint:o.tint||[1,1,1],hang:o.hang||null,bob:o.bob??0,move:o.move||null,glow:o.glow||0/* R4609 테두리 빛: 빛깔(1 붉음=위험, 2 푸름=쳐낼 것, 3 금=기회, 4 흼) + 세기(0~.98). 물건의 제 빛깔은 그대로 두고 윤곽에만 얹는다 */,kind:o.kind||'',i:o.i??0,age:0,front:o.front??null};things.push(q);return q;}
/* 작은 조각을 한꺼번에 흩뿌린다. leaf = 깃·재처럼 나풀거리는 것 */
function spray(x,h,y,cell,n,v,o={}){if(low())n=Math.ceil(n*.45);for(let i=0;i<n;i++){const a=rnd(TAU),s=v*rnd(1,.35),L=!!o.leaf;thing({x:x+Math.cos(a)*.15,h,y:y+Math.sin(a)*.15,cell,s:(o.s??.22)*rnd(1.25,.75),rot:rnd(TAU),spin:rnd(L?3:9,L?-3:-9),vx:Math.cos(a)*s*.7,vy:Math.sin(a)*s*.7,vh:s*(o.up??.8)+1,g:L?1.4:o.g??11,drag:L?2.1:1,life:L?rnd(3,1.8):rnd(.95,.5),kind:'bit',add:o.add??0,tint:o.tint,flat:o.flat??1});}}
/* 위에서 내려오는 깃·재 */
function fall(cell,n,o={}){for(let i=0;i<(low()?Math.ceil(n/2):n);i++){const a=rnd(TAU),r=rnd(o.r??5.4,.6),[x,y]=around(a,r);thing({x,y,h:rnd(o.h??6.5,3.6),cell,s:rnd(o.s??.42,(o.s??.42)*.6),rot:rnd(TAU),spin:rnd(1.4,-1.4),vx:rnd(.4,-.4),vy:rnd(.4,-.4),vh:-.4,g:.75,drag:.9,life:rnd(4.4,3),in:.4,wait:rnd(o.over??1.2),kind:'leaf',add:o.add??0});}}
const free=(a,r)=>{for(let k=r;k>3.4;k-=.4){const[x,y]=around(a,k);if(!G(()=>blocked(x,y,.3),false))return[x,y];}return around(a,3.4);};
const of=(L,k)=>L.filter(q=>q.kind===k);
/* 사몽의 어두운 구역(손전등)에서는 장면이 서 있는 동안만 어둠을 옅게 한다 */const lamp=v=>G(()=>document.body.classList.toggle('r2966Dream',!!v));function undress(){lamp(false);strands.length=things.length=0;drop();}
/* 하늘에서 내려오는 빛기둥 */
const beam=(x,y,o={})=>strand({p:[V(x,-.05,y),V(x,3,y),V(x,6,y),V(x,9,y)],row:S.D.K.beam,w:o.w??1.5,w1:o.w1??2.2,grow:1,a:0,add:.9,sway:0,rep:.1,flow:.05,life:o.life??3,kind:'beam',wait:o.wait??0});

// ── 여섯 장면 ──
const ACTS={
 /* 거미동굴: 천장에서 바닥으로 뻗은 거미줄, 종처럼 매달린 뼈 */
 dist01:{
  web(i,n,o={}){const a=(i/(n-1)-.5)*3.5,[x,y]=free(a,6.1),[tx,ty]=around(a*.45,2.2+back(a)*1.6);return strand({p:[V(x,-.1,y),V(mix(x,tx,.3),2.3,mix(y,ty,.3)),V(mix(x,tx,.7),5,mix(y,ty,.7)),V(tx,8.6,ty)],row:S.D.K.silk,w:.2,w1:.3,speed:5,rep:.24,sway:.02,kind:'line',i,...o});},
  set(){const{K,C}=S.D;[-1.5,-.95,-.42,.36,.9,1.46].forEach((a,i)=>{const[x,y]=around(a,3.9+(i%2)*1.2),h=3.5+(i*7%5)*.34,s=strand({p:[V(x,9,y),V(x,7,y),V(x,5,y),V(x,h,y)],row:K.silk,w:.1,grow:1,sway:.05,rep:.2,kind:'hang',i});thing({x,y,h,cell:[C.skull,C.bone,C.cocoon,C.skull,C.bone,C.cocoon][i],s:[.55,.6,1.15,.5,.62,1][i],hang:s,rot:[0,1.4,0,0,1.7,0][i],kind:'bell',i});});},
  bells(v){for(const s of of(strands,'hang'))kick(s,rnd(v,-v),0,rnd(v,-v));},
  ready(){for(let i=0;i<9;i++)this.web(i,9,{grow:1});S.want=6;},
  intro(sn){S.want=1.6;this.bells(1.2);chime(0,.7);for(let i=0;i<9;i++)on1(.15+i*(sn-.45)/9,()=>{const s=this.web(i%2?8-(i>>1):i>>1,9);pluck(s,.16);chime(i);this.bells(.8);});},
  swords(n,k){const{C}=S.D;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.9+k*.2,[x,y]=free(a,5.2-k*.5);thing({x,y,cell:C.sword,s:1.5+back(a)*.5,base:true,rise:0,riseTo:1,speed:8,wait:.03*i,flip:i%2,kind:'sword',i});spray(x,.2,y,C.shard,3,3.2,{s:.2});}},
  snap(){const{K,C}=S.D,e=S.e;S.want=6.4;for(const s of of(strands,'line')){pluck(s,.34);strand({p:s.p.map(v=>v.slice()),row:K.soul,w:.34,w1:.5,grow:1,a:.7,add:.8,flow:1.6,rep:.2,life:.7,kind:'glow'});}this.swords(5,0);this.bells(3);spray(e.x,1.6,e.y,C.feather,14,4.2,{leaf:true,s:.42});spray(e.x,1,e.y,C.spark,14,5,{s:.2,add:.5,flat:.6});chime(4);chime(8);whoosh(1);},
  turn(n){const{K,C}=S.D;for(const s of of(strands,'line'))pluck(s,.3);this.bells(3.4);for(let i=0;i<5;i++){const a=(i/4-.5)*2.6,b=a+(i%2?1:-1)*(.9+n*.2),[x,y]=around(a,5.7),[u,w]=around(b,5.4);on1(i*.09,()=>{strand({p:[V(x,1+i*.35,y),V(mix(x,u,.3),1.3+i*.5+n*.4,mix(y,w,.3)),V(mix(x,u,.7),1.4+i*.5+n*.4,mix(y,w,.7)),V(u,1.7+i*.4+n*.7,w)],row:n>1?K.web:K.silk,w:n>1?.3:.2,speed:7,vib:.2,rep:.24,kind:'line',i:9+n*5+i});chime(i+n*3);});}for(const s of of(strands,'line'))strand({p:s.p,row:K.soul,w:.3,w1:.44,grow:1,a:.65,add:.8,flow:2,rep:.2,life:.9,kind:'glow'});S.want=6.4+n*.5;this.swords(n>1?4:3,n);spray(S.e.x,1.4,S.e.y,C.feather,8,3.6,{leaf:true,s:.4});},
  dead(){const{C}=S.D,e=S.e;spray(e.x,1.5,e.y,C.feather,18,4.6,{leaf:true,s:.44});spray(e.x,1,e.y,C.shard,10,5);const L=of(strands,'line');L.forEach((s,i)=>on1(.25+i*1.35/Math.max(1,L.length),()=>{cut(s,rnd(.62,.34));chime(8-i%9,.9);if(i%4===0)this.bells(1.6);}));
   of(things,'bell').forEach((b,i)=>on1(.7+i*.2,()=>{const s=b.hang;if(s){const q=endOf(s);b.x=q[0];b.h=q[1];b.y=q[2];b.hang=null;s.to=0;s.speed=4;s.life=s.age+.7;}b.g=10;b.spin=rnd(5,-5);b.life=b.age+2.2;b.kind='drop';clank(.4);}));for(const s of of(things,'sword'))on1(1.2+s.i*.12,()=>{s.riseTo=0;s.speed=1.6;s.life=s.age+1.2;});on1(1,()=>fall(C.feather,16));
   /* 쓰러뜨리자 포털이 나타났다 */on1(2,()=>{S.goTo=1;whoosh(1.4);rumble(.5,1.2);S.wave=[0,1];beam(seat().x,seat().y,{life:2.3});});on1(1.7,()=>{S.dieTo=1;});}},
 /* 늪: 발목을 붙잡던 손, 물밑에 떠오르는 얼굴 */
 dist02:{
  seats:[-1.72,-1.05,-.42,.34,1.02,1.7],/* 넷째 손이 마지막까지 남아 북쪽을 가리킨다 */last:3,
  hand(i,k,o={}){const{C}=S.D,a=this.seats[i],[x,y]=free(a,5.5-(i%2)*.7);const q=thing({x,y,cell:[C.hand2,C.hand,C.hand3][i%3],s:1.35+back(a)*.55,base:true,rise:0,riseTo:k,speed:2.6,flip:i>2,bob:.05,tint:[.6,.68,.58],kind:'hand',i,...o});for(let j=0;j<4;j++)spray(x,.1,y,C.drop,2,3.6,{s:.16,flat:1});splash(.6);return q;},
  face(i,k){const{C}=S.D,a=[-1.4,-.7,.72,1.42][i],[x,y]=free(a,4.1+(i%2)*.8);return thing({x,y,cell:C.face,s:1.3,tint:[.72,.82,.76],base:true,rise:0,riseTo:k,speed:1.1,bob:.08,flip:i%2,kind:'face',i});},
  weeds(n,k){const{K}=S.D;for(let i=0;i<n;i++){const a=(i+.5)/n*3.6-1.8,[x,y]=free(a,6-(i%3)*.4),h=.9+back(a)*1.5*k,d=(i%2?1:-1)*.7;strand({p:[V(x,-.2,y),V(x+d*.2,h*.5,y),V(x+d*.8,h,y-d*.4),V(x+d*1.1,h*.8,y-d*.8)],row:K.weed,w:.34,w1:.05,speed:1.4,sway:.16,rep:.3,kind:'weed',i});}},
  set(){S.want=3.4;S.open=3.4;this.weeds(8,1);},
  ready(){for(let i=0;i<6;i++)this.hand(i,.8);for(let i=0;i<4;i++)this.face(i,.62);S.want=6.4;},
  intro(sn){S.want=5;splash(.5);S.wave=[0,.7];for(let i=0;i<4;i++)on1(.2+i*.2,()=>{this.face(i,.5);S.wave=[0,.6];splash(.4);});[2,3,1,4,0,5].forEach((h,i)=>on1(.55+i*(sn-.75)/6,()=>this.hand(h,.62)));},
  snap(){const{K,C}=S.D,e=S.e;S.want=6.6;for(const q of of(things,'hand')){q.riseTo=.92;q.speed=9;}for(const q of of(things,'face'))q.riseTo=.78;for(let i=0;i<9;i++){const a=i/9*TAU,c=Math.cos(a),s=Math.sin(a);strand({p:[V(e.x+c*1.1,-.1,e.y+s*1.1),V(e.x+c*1.35,1,e.y+s*1.35),V(e.x+c*1.9,1.7,e.y+s*1.9),V(e.x+c*2.7,.5,e.y+s*2.7)],row:K.water,w:.5,w1:.08,speed:7,life:.62,sway:0,rep:.3,a:.8,kind:'burst'});}spray(e.x,.4,e.y,C.drop,22,6,{s:.2});splash(1.6);},
  turn(n){const{C}=S.D;S.want=6.6+n*.4;for(const q of of(things,'hand')){q.riseTo=1;q.s*=1.1;q.speed=5;spray(q.x,.2,q.y,C.drop,3,3.4,{s:.16});}for(const q of of(things,'face'))q.riseTo=Math.min(1,.78+n*.12);this.weeds(4,1.5+n*.4);splash(1.4);spray(S.e.x,.5,S.e.y,C.drop,14,5,{s:.2});},
  dead(){const{K,C}=S.D,e=S.e;spray(e.x,.6,e.y,C.drop,18,5,{s:.2});splash(1.5);const L=of(things,'hand').sort((a,b)=>(a.i===this.last)-(b.i===this.last)||a.i-b.i);L.forEach((q,i)=>on1(q.i===this.last?3.3:.35+i*.17,()=>{q.riseTo=0;q.speed=q.i===this.last?1.1:2;q.life=q.age+1.2;splash(.4);}));
   /* 쓰러지는 순간마다 잠깐씩 인간의 얼굴로 돌아왔다 */of(things,'face').forEach((q,i)=>on1(.8+i*.38,()=>{const w=thing({x:q.x,y:q.y,cell:C.warm,s:q.s,base:true,rise:q.rise,riseTo:1,speed:2,flip:q.flip<0,in:.45,life:2.1,out:1.1,vh:.0,kind:'warm',i});if(w)w.move=(o,dt)=>{o.h+=dt*.3*ease(o.age);};q.life=q.age+.6;q.out=.6;strand({p:[V(q.x,.6,q.y),V(q.x+.2,1.8,q.y),V(q.x-.2,3.2,q.y),V(q.x,5,q.y)],row:K.soul,w:.26,w1:.03,speed:1.5,a:.7,add:.7,life:2.1,wait:.7,rep:.2,flow:.4,kind:'soul'});chime(2+i*2,.7);}));
   on1(1.7,()=>{S.goTo=1;for(const q of of(strands,'weed')){q.to=0;q.speed=.8;}});/* 북쪽으로 난 빛 */on1(2.3,()=>{const[x,y]=around(0,2.6);beam(x,y,{life:2.6,w:1.8,w1:2.8});fall(C.feather,15,{r:3.6});whoosh(.8);});on1(2.6,()=>{S.dieTo=1;});}},
 /* 무너진 성: 일곱 기둥의 그림자와 끊어진 봉인 사슬 */
 dist03:{
  at:i=>(i-3)*.56,
  hook(i,o={}){const a=this.at(i),[x,y]=free(a,6.4),e=S.e,b=TAU*i/7;return strand({p:[V(x,6.2+back(a)*1.4,y),V(mix(x,e.x,.35),4.6,mix(y,e.y,.35)),V(mix(x,e.x,.72),2.2,mix(y,e.y,.72)),V(e.x+Math.cos(b)*.45,1+(i%3)*.4,e.y+Math.sin(b)*.45)],row:S.D.K.chain,w:.34,speed:4.4,rep:.42,sway:.015,kind:'chain',i,...o});},
  stub(i){const a=this.at(i),[x,y]=free(a,6.3),h=1.6+(i*5%4)*.5;return strand({p:[V(x,7.4,y),V(x,5.8,y),V(x+.1,4.4,y),V(x,2.4+h*.5,y)],row:S.D.K.chain,w:.32,grow:1,sway:.05,rep:.42,kind:'stub',i});},
  set(){S.want=1.4;S.open=1.4;},
  ready(){for(let i=0;i<7;i++)this.stub(i);S.want=5.4;},
  intro(sn){S.want=5.6;whoosh(.8);[3,2,4,1,5,0,6].forEach((h,i)=>on1(.2+i*(sn-.6)/7,()=>{const s=this.hook(h);pluck(s,.14);clank(1);S.lit=i+1;}));},
  snap(){const{C,K}=S.D,e=S.e;for(const s of of(strands,'chain')){const at=bez(s.p,.72);spray(at[0],at[1],at[2],C.link,1,4,{s:.5});spray(at[0],at[1],at[2],C.spark,4,4.5,{s:.2,add:.5,flat:.6});const[up,dn]=cut(s,.72,1.15);if(up){up.life=Infinity;up.kind='stub';up.i=s.i;}if(dn)dn.life=dn.age+.9;}for(let i=0;i<4;i++)clank(1.4);
   for(let i=0;i<7;i++){const a=this.at(i),[x,y]=free(a,6.1);strand({p:[V(x,-.1,y),V(x,1,y),V(x+.1,2,y),V(x,2.1+back(a)*.7,y)],row:K.flame,w:.7,w1:.12,speed:6,life:1.1,flow:2.4,rep:.35,add:.35,kind:'flame'});foot(x,y,{life:1.1});}spray(e.x,.4,e.y,C.stone,12,5.4,{s:.3});},
  turn(n){const{C,K}=S.D,e=S.e;S.want=5.6+n*.5;S.litTo+=n===1?.45:-.8;for(const s of of(strands,'stub'))kick(s,rnd(9,-9),2,rnd(9,-9));for(let i=0;i<7;i++){const a=this.at(i);if(i%2===n%2)continue;on1(i*.06,()=>{const s=this.hook(i,{speed:8,life:1.1});pluck(s,.3);clank(1.2);});const[x,y]=free(a,6.1);strand({p:[V(x,-.1,y),V(x,.8,y),V(x-.1,1.6,y),V(x,1.7+n*.45,y)],row:K.flame,w:.6,w1:.1,speed:6,life:1.4,flow:2.4,rep:.35,add:.35,wait:.2,kind:'flame'});foot(x,y,{life:1.4,wait:.2});}spray(e.x,.4,e.y,C.spark,16,5,{s:.2,add:.5,flat:.6});},
  dead(){const{C,K}=S.D,e=S.e;spray(e.x,1,e.y,C.stone,8,4.4,{s:.26});spray(e.x,1.3,e.y,C.ash,14,3.4,{leaf:true,s:.3});
   /* 일곱 그림자가 하나씩 꺼진다: 불이 사그라들고 그 자리에서 그림자가 풀려 올라간다 */for(let i=0;i<7;i++){const a=this.at(i),[x,y]=free(a,5),h=1.5+back(a)*.5,f=strand({p:[V(x,-.05,y),V(x,h*.35,y),V(x+.06,h*.7,y),V(x,h,y)],row:K.flame,w:.56,w1:.1,speed:7,flow:2,rep:.35,add:.35,sway:.05,kind:'ghost',i}),g=foot(x,y);on1(.55+i*.27,()=>{if(f){f.to=0;f.speed=4;f.life=f.age+.4;}if(g)g.life=g.age+.35;for(let j=0;j<3;j++)strand({p:[V(x+(j-1)*.2,.1,y-(j-1)*.2),V(x+(j-1)*.35,1.1,y),V(x-(j-1)*.3,2.2,y),V(x+(j-1)*.25,3.6,y)],row:K.shade,w:.5,w1:.05,speed:1.7,a:.85,life:1.5,wait:j*.07,rep:.24,flow:.5,sway:.14,kind:'rise'});spray(x,.4,y,C.ash,4,2.2,{leaf:true,s:.26});noise(.05,.3,1500,260);});}
   on1(1.9,()=>{S.want=0;whoosh(1.1);});of(strands,'stub').sort((a,b)=>a.i-b.i).forEach((s,i)=>on1(.45+i*.2,()=>{const[x,,y]=s.p[0];s.life=s.age+.02;for(let j=0;j<3;j++)thing({x:x+rnd(.3,-.3),y:y+rnd(.3,-.3),h:5.6-j*1.1,cell:C.link,s:.55,rot:rnd(TAU),spin:rnd(4,-4),g:12,life:1.9,kind:'drop'});on1(S.t+.62,()=>{clank(1.3);thump(.35);shake(.14);});}));on1(1.6,()=>fall(C.ash,22,{s:.3,over:1.8}));on1(2,()=>{S.dieTo=1;});}},
 /* 되살아난 밤: 한때 동료였던 이들의 칼과 문양 */
 dist04:{
  at:i=>(i-3)*.52,
  set(){const{C}=S.D;for(let i=0;i<7;i++){const a=this.at(i),[x,y]=free(a,5.8-(i%2)*.8);thing({x,y,cell:C.sword,s:1.55+back(a)*.4,base:true,rise:.94,tint:[.6,.64,.74],flip:i>3,kind:'sword',i});}S.want=1.5;S.open=1.5;},
  crest(i,o={}){const s=of(things,'sword').find(q=>q.i===i);if(!s)return null;const[x,y]=around(this.at(i),Math.hypot(s.x-seat().x,s.y-seat().y)-1.05);return thing({x,y,h:.03,cell:S.D.C.crest,s:1.05,flat:.5,a:.62,add:.7,in:.25,out:.8,front:0,kind:'crest',i,...o});},
  soul(i,o={}){const s=of(things,'sword').find(q=>q.i===i),e=S.e;if(!s)return null;return strand({p:[V(s.x,1.2,s.y),V(mix(s.x,e.x,.3),2.6+(i%3)*.4,mix(s.y,e.y,.3)),V(mix(s.x,e.x,.7),2.3,mix(s.y,e.y,.7)),V(e.x,1.3,e.y)],row:S.D.K.soul,w:.26,w1:.03,a:.6,add:.65,speed:2.6,flow:.9,rep:.22,sway:.26,kind:'soul',i,...o});},
  ready(){for(let i=0;i<7;i++){this.crest(i,{a:.5});}S.want=5.4;},
  intro(sn){S.want=3;[3,2,4,1,5,0,6].forEach((k,i)=>on1(.15+i*(sn-.55)/7,()=>{this.crest(k);this.soul(k);chime(i,.6);thump(.3);}));},
  hands(n,k){const{C}=S.D;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.8+k*.13,[x,y]=free(a,4.8);thing({x,y,cell:C.hand,s:1+back(a)*.3,tint:[.62,.66,.74],base:true,rise:0,riseTo:.95,speed:6,wait:i*.05,flip:i%2,kind:'hand',i});spray(x,.1,y,C.stone,3,3,{s:.2});}},
  snap(){const{K,C}=S.D,e=S.e;S.want=5.6;for(const s of of(strands,'soul')){s.flow=3;s.life=s.age+.9;}this.hands(4,0);for(let i=0;i<8;i++){const a=i/8*TAU,x=e.x+Math.cos(a)*1.25,y=e.y+Math.sin(a)*1.25;strand({p:[V(x,-.1,y),V(x,.8,y),V(x+Math.cos(a)*.2,1.6,y+Math.sin(a)*.2),V(x+Math.cos(a)*.5,2.3,y+Math.sin(a)*.5)],row:K.flame,w:.5,w1:.06,speed:7,life:.85,flow:2.4,rep:.35,add:.4,kind:'flame'});}for(const q of of(things,'crest'))q.a=.5;spray(e.x,.5,e.y,C.spark,16,5,{s:.2,add:.6,flat:.6});rumble(1,1);},
  turn(n){const{C}=S.D;S.want=5.6+n*.5;for(const q of of(things,'crest'))q.a=.55+n*.15;for(let i=0;i<7;i++)on1(i*.05,()=>this.soul(i,{life:1.2,speed:5,w:.36}));this.hands(n+2,n);spray(S.e.x,.6,S.e.y,C.spark,14,5,{s:.2,add:.6,flat:.6});chime(6);},
  dead(){const{K,C}=S.D,e=S.e;spray(e.x,1.2,e.y,C.ash,14,3.2,{leaf:true,s:.3});for(let i=0;i<7;i++)this.soul(i,{grow:1,a:.6});
   /* 문양이 하나씩 꺼진다 */for(let i=0;i<7;i++)on1(.5+i*.27,()=>{const s=of(strands,'soul').find(q=>q.i===i),q=of(things,'crest').find(q=>q.i===i);if(s){cut(s,.35,.5);}if(q){q.life=q.age+q.out;strand({p:[V(q.x,q.h,q.y),V(q.x+.3,q.h+1,q.y),V(q.x-.3,q.h+2.2,q.y),V(q.x,q.h+4,q.y)],row:K.soul,w:.3,w1:.02,speed:1.6,a:.8,add:.7,life:1.7,rep:.2,flow:.5,kind:'rise'});}chime(7-i,.8);});
   for(const q of of(things,'hand'))on1(.6+q.i*.15,()=>{q.riseTo=0;q.speed=1.4;q.life=q.age+1.3;});on1(2.5,()=>{/* 마지막 문양 하나는 쓰러진 자리에서 */const q=thing({x:e.x,y:e.y,h:.7,cell:C.crest,s:1.15,a:.95,add:.7,in:.4,out:.9,life:1.9,kind:'last'});if(q)q.move=(o,dt)=>{o.h+=dt*.75;};beam(e.x,e.y,{life:1.9,w:1.1,w1:1.7});chime(0);thump(.5);});on1(2.4,()=>{S.dieTo=1;fall(C.ash,10,{s:.24});});}},
 /* 일곱 기둥: 바닥의 일곱 자리에 불이 차례로 붙는다 */
 dist05:{
  R:3.97,at:i=>(i+.5)/7*TAU,/* 바닥에 그려진 일곱 자리 */
  node(i){return around(this.at(i),this.R);},
  fire(i,h,o={}){const a=this.at(i),[x,y]=this.node(i),H=h*(.3+.56*back(a)),s=strand({p:[V(x,-.05,y),V(x,H*.35,y),V(x,H*.7,y),V(x,H,y)],row:S.D.K.flame,w:.62,w1:.2,speed:5,flow:1.7,rep:.32,add:.35,a:.9,sway:.05,kind:'fire',i,...o});if(s)s.foot=foot(x,y,{wait:o.grow?0:.1});return s;},
  set(){S.want=2;S.open=2;},
  ready(){for(let i=0;i<7;i++)this.fire(i,2.6,{grow:1});S.lit=S.litTo=7;S.want=6;},
  intro(sn){const{C}=S.D;S.want=6;for(let i=0;i<7;i++)on1(.2+i*(sn-.55)/7,()=>{const[x,y]=this.node(i);this.fire(i,2.2);S.litTo=i+1;spray(x,.3,y,C.spark,5,3.4,{s:.18,add:.5,flat:.6});thump(.45);chime(i,.4);});},
  bind(n,o={}){const e=S.e,c=seat();for(let i=0;i<n;i++){const a=this.at(i*2+1),[x,y]=this.node((i*2+1)%7);strand({p:[V(x,.1,y),V(mix(x,e.x,.3),1.7,mix(y,e.y,.3)),V(mix(x,e.x,.7),2,mix(y,e.y,.7)),V(e.x+(c.x-x)*.06,1.2,e.y+(c.y-y)*.06)],row:S.D.K.chain,w:.3,speed:6,rep:.42,vib:.16,kind:'bind',i,...o});}},
  snap(){const{C}=S.D,e=S.e;S.want=6.4;for(const s of of(strands,'fire')){s.p[3][1]*=1.3;s.p[2][1]*=1.3;s.p[1][1]*=1.3;s.w=.74;kick(s,0,5,0);}this.bind(4,{life:.9});clank(1.4);for(let i=0;i<7;i++){const[x,y]=this.node(i);spray(x,.6,y,C.spark,3,5,{s:.2,add:.5,flat:.6});}spray(e.x,.4,e.y,C.stone,8,4.6,{s:.26});},
  turn(n){const{C}=S.D;S.want=6.4+n*.3;for(const s of of(strands,'fire')){s.w=.8+n*.14;for(const k of[1,2,3])s.p[k][1]*=1.1;kick(s,rnd(2,-2),6,rnd(2,-2));}this.bind(n+2,{life:1.2});for(let i=0;i<7;i++){const[x,y]=this.node(i);on1(i*.04,()=>spray(x,.8,y,C.spark,3,5,{s:.2,add:.5,flat:.6}));}clank(1.4);},
  dead(){const{C}=S.D,e=S.e;spray(e.x,1.2,e.y,C.ash,14,3.2,{leaf:true,s:.3});
   for(let i=0;i<7;i++)on1(.4+i*.26,()=>{const k=6-i,s=of(strands,'fire').find(q=>q.i===k);S.litTo=k;if(s){s.to=0;s.speed=3;s.life=s.age+.6;if(s.foot)s.foot.life=s.foot.age+.45;const[x,y]=this.node(k);spray(x,.4,y,C.ash,3,2,{leaf:true,s:.24});}thump(.5);noise(.06,.3,1800,300);});
   /* 마지막 사슬: 가운데 자물쇠가 떠올라 열린다 */const c=seat();on1(2.35,()=>{const q=thing({x:c.x,y:c.y,h:.3,cell:C.lock,s:1.35,in:.3,out:.3,kind:'lock',vh:0});if(q)q.move=(o,dt)=>{o.h+=(1.7-o.h)*(1-Math.exp(-dt*3));};S.goTo=.45;whoosh(.7);});
   on1(3.3,()=>{for(const q of of(things,'lock')){q.move=null;q.g=10;q.vh=2.2;q.spin=2.6;q.life=q.age+1.1;spray(q.x,q.h,q.y,C.spark,18,5,{s:.22,add:.5,flat:.6});}S.goTo=1;S.wave=[0,1.2];clank(1.8);thump(.8);shake(.3);beam(c.x,c.y,{life:1.3,w:1.2,w1:2});});on1(3.2,()=>{S.dieTo=.6;});}},
 /* 추락: 진이 깨지고, 하늘의 검은 소용돌이가 기억을 차례로 삼킨다 */
 dist06:{
  at:i=>(i-2)*.62,
  rune(i,o={}){const a=(i+.5)/6*TAU,[x,y]=around(a,5);return thing({x,y,h:.55+back(a)*.9,cell:S.D.C.rune,s:1.15,rot:-a+Math.PI*.5,bob:.09,kind:'rune',i,...o});},
  set(){S.want=1.2;S.open=1.2;},
  ready(){for(let i=0;i<6;i++)if(back((i+.5)/6*TAU)>.3)this.rune(i,{a:.9});S.want=5.6;},
  bind(){const e=S.e;for(let i=0;i<6;i++){const a=(i-2.5)*.6,[x,y]=free(a,6.2),b=i/6*TAU;strand({p:[V(x,i%2?6:.1,y),V(mix(x,e.x,.35),i%2?4.8:1.6,mix(y,e.y,.35)),V(mix(x,e.x,.7),2.8,mix(y,e.y,.7)),V(e.x+Math.cos(b)*.7,1.3+(i%3)*.6,e.y+Math.sin(b)*.7)],row:S.D.K.chain,w:.42,grow:.02,speed:5,rep:.36,sway:.01,kind:'chain',i,wait:i*.05});}},
  pyre(i,h,o={}){const a=this.at(i),[x,y]=free(a,6);return strand({p:[V(x,-.1,y),V(x,h*.35,y),V(x+.1,h*.7,y),V(x,h,y)],row:S.D.K.flame,w:.85,w1:.2,speed:4.5,flow:2.2,rep:.24,add:.3,sway:.06,kind:'pyre',i,...o})&&foot(x,y,{w:.66,life:o.life});},
  intro(sn){S.want=3.4;rumble(1,1.4);this.bind();for(let i=0;i<6;i++)if(back((i+.5)/6*TAU)>.3)on1(.2+i*.1,()=>this.rune(i,{in:.3,a:.9}));[2,1,3,0,4].forEach((k,i)=>on1(.35+i*(sn-.7)/5,()=>{this.pyre(k,3.4,{life:2.6});thump(.5);rumble(.5,.6);for(const s of of(strands,'chain')){pluck(s,.12+i*.05);}clank(.7);shake(.1+i*.05);}));},
  snap(){const{C}=S.D,e=S.e;S.want=6.4;for(const s of of(strands,'chain')){const at=bez(s.p,.7);spray(at[0],at[1],at[2],C.spark,5,5.4,{s:.24,add:.5,flat:.6});cut(s,.7,1.3);}for(let i=0;i<4;i++)clank(1.6);for(const s of of(strands,'pyre')){for(const k of[1,2,3])s.p[k][1]*=1.22;kick(s,0,6,0);}spray(e.x,.4,e.y,C.stone,18,7,{s:.36});rumble(1.4,1.6);
   for(const a of[-1.15,1.15]){const[x,y]=free(a,5.2);thing({x,y,cell:C.sword,s:2.1,base:true,rise:0,riseTo:1,speed:9,flip:a>0,kind:'sword'});}},
  turn(n){const{C}=S.D;S.want=6.4+n*.5;rumble(1.2,1.4);for(let i=0;i<5;i++)on1(i*.08,()=>{this.pyre(i,3+n*.9,{life:1.7});const[x,y]=free(this.at(i)+.3,4.9);thing({x,y,h:8,cell:C.stone,s:.75,spin:rnd(5,-5),vh:-7,g:12,life:.95,out:.15,kind:'drop'});on1(S.t+.6,()=>{spray(x,.2,y,C.stone,4,4,{s:.26});spray(x,.2,y,C.spark,4,4.6,{s:.22,add:.5,flat:.6});shake(.18);thump(.5);});});for(const q of of(things,'rune'))q.spin=rnd(.5,-.5)*n;spray(S.e.x,1,S.e.y,C.spark,18,6,{s:.24,add:.5,flat:.6});},
  /* 소용돌이로 빨려 올라간다: 감기며 오르고 작아진다 */
  pull(o,rate=1){const c=seat();let a=Math.atan2(o.y-c.y,o.x-c.x),r=Math.max(.4,Math.hypot(o.x-c.x,o.y-c.y)),k=0,s0=o.s;o.base=false;o.hang=null;o.g=0;o.vx=o.vy=o.vh=0;o.life=Infinity;const h0=o.h+(o.kind==='sword'?.8:0);o.h=h0;o.spin=rnd(3,-3);o.kind='pulled';o.move=(q,dt)=>{k+=dt*.42*rate;const e=ease(k);a+=dt*(1.6+4.6*k);const rr=r*(1-e*.92);q.x=c.x+Math.cos(a)*rr;q.y=c.y+Math.sin(a)*rr;q.h=h0+e*7.2;q.s=s0*(1-.72*e);if(k>=1&&q.life===Infinity)q.life=q.age+q.out;};return o;},
  dead(){const{K,C}=S.D,e=S.e,c=seat();rumble(1.5,2);S.wave=[0,2];spray(e.x,1,e.y,C.stone,14,6,{s:.32});spray(e.x,1.4,e.y,C.spark,18,6,{s:.26,add:.5,flat:.6});for(let i=0;i<6;i++)if(!of(things,'rune').some(q=>q.i===i))this.rune(i);
   on1(.6,()=>{S.goTo=1;whoosh(1.8);shake(.6);for(let i=0;i<6;i++){const a=i/6*TAU,at=(q,r,h)=>V(c.x+Math.cos(a+q)*r,h,c.y+Math.sin(a+q)*r);strand({p:[at(0,5.6,.1),at(1.3,4.6,2.6),at(2.7,2.7,5.4),at(4,.5,8.4)],row:K.dark,w:1.5,w1:.5,a:.85,speed:.9,flow:1.3,rep:.09,sway:.08,life:4.3,kind:'gyre',i});}});
   of(things,'rune').forEach((q,i)=>on1(.7+i*.13,()=>{this.pull(q);clank(.8);}));for(const q of of(things,'sword'))on1(1.2,()=>this.pull(q));for(const s of of(strands,'pyre')){s.to=0;}
   for(let i=0;i<(low()?10:22);i++)on1(.8+i*.11,()=>{const[x,y]=around(rnd(TAU),rnd(5.8,3));const q=thing({x,y,h:.1,cell:i%5===0?C.ash:C.stone,s:rnd(.62,.26),rot:rnd(TAU),in:.15,kind:'bit'});if(q)this.pull(q,rnd(1.3,.8));});
   /* 거미동굴과 늪지대, 죽은 동료들의 모습이 차례로 부서졌다 */[C.web,C.swamp,C.grave].forEach((cell,i)=>on1(1.5+i*.72,()=>{const a=[-1,1,-.15][i],[x,y]=around(a,3.3),q=thing({x,y,h:2.1,cell,s:2.3,in:.3,rot:[-.12,.12,0][i],bob:.06,out:.12,life:.74,kind:'memory',i});chime(6-i*2);if(q)on1(S.t+.72,()=>{for(let j=0;j<9;j++){const b=thing({x,y,h:rnd(3.2,1.3),cell,s:rnd(.62,.34),rot:rnd(TAU),in:.02,kind:'bit'});if(b){b.x+=rnd(.8,-.8);b.y+=rnd(.8,-.8);this.pull(b,rnd(1.6,1.05));}}noise(.1,.4,5200,900,'highpass');shake(.22);});}));
   on1(1.4,()=>{const q=of(things,'pulled').length;for(let i=0;i<2&&q<60;i++){const[x,y]=around([-.6,.7][i],4.6),b=thing({x,y,h:.4,cell:C.arms,s:1.4,in:.2,kind:'bit'});if(b)this.pull(b);}});on1(3.4,()=>{S.dieTo=1;rumble(1.2,1.6);});}}};

// ── 움직임 ──
function darkTo(){return S.mode==='sleep'?1:S.mode==='intro'?(S.snapped?mix(.55,1,ease((S.t-S.snap-.5)/1)):.3):S.mode==='turn'?mix(.4,1,ease((S.t-.7)/1)):S.mode==='dead'?mix(S.D.dim||.42,1,ease((S.t-lasts()+.9)/.8)):1;}
function animate(dt){clock.game+=dt;if(!S)return;if(S.mode==='dead'&&S.t>lasts()-1){/* 바닥에 열린 것도 장면과 함께 걷힌다 */S.goTo=S.want=S.litTo=0;}const k=(a,b,r)=>a+(b-a)*(1-Math.exp(-dt*r));S.dark=k(S.dark,darkTo(),S.mode==='intro'?7:4);S.open=k(S.open,S.want,2.6);S.lit+=clamp(S.litTo-S.lit,-dt*6,dt*6);S.go+=clamp(S.goTo-S.go,-dt,dt*.8);S.die+=clamp(S.dieTo-S.die,-dt,dt*.7);S.flash*=Math.exp(-dt*7);S.wave[0]+=dt*7.5;S.wave[1]*=Math.exp(-dt*1.1);ACTS[S.z].tick?.(dt);
 for(let i=strands.length-1;i>=0;i--){const s=strands[i];if(s.wait>0){s.wait-=dt;continue;}s.age+=dt;const end=s.life-s.age;if(end<=0||s.to<=0&&s.grow<=.002){strands.splice(i,1);continue;}
  const d=s.to-s.grow;s.grow+=Math.sign(d)*Math.min(Math.abs(d),dt*s.speed*(d<0?.6:1));s.fade=s.kind==='beam'?ease(s.age/.35)*ease(end/.6):clamp(end/.35);s.vib*=Math.exp(-dt*3.4);
  const K=s.soft?24:60,C=s.soft?3:4.6;for(let a=0;a<3;a++){s.v[a]+=((s.rest[a]-s.o[a])*K-s.v[a]*C)*dt;s.o[a]=clamp(s.o[a]+s.v[a]*dt,-6,6);}}
 for(let i=things.length-1;i>=0;i--){const q=things[i];if(q.wait>0){q.wait-=dt;continue;}q.age+=dt;const end=q.life-q.age;if(end<=0){things.splice(i,1);continue;}q.fade=clamp(end/q.out)*(q.in>0?clamp(q.age/q.in):1);
  const d=q.riseTo-q.rise;q.rise+=Math.sign(d)*Math.min(Math.abs(d),dt*q.speed);
  if(q.hang){const s=q.hang,e=endOf(s);q.x=e[0];q.h=e[1]-q.s*.34;q.y=e[2];const L=clamp((s.v[0]-s.v[2])*.07,-.6,.6);q.lean=(q.lean||0)+(L-(q.lean||0))*(1-Math.exp(-dt*7));q.rot0??=q.rot;q.rot=q.rot0+q.lean;continue;}
  if(q.move){q.move(q,dt);q.rot+=q.spin*dt;continue;}if(!q.g&&!q.vx&&!q.vy&&!q.vh)continue;
  if(q.drag){const k2=Math.exp(-dt*q.drag);q.vx*=k2;q.vy*=k2;q.vh*=k2;}q.vh-=q.g*dt;if(q.kind==='leaf'||q.drag===2.1){q.x+=Math.sin(q.age*2.6+q.i+q.s*20)*dt*.5;q.rot+=Math.cos(q.age*2.6+q.s*20)*dt*1.4;}
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.h+=q.vh*dt;q.rot+=q.spin*dt;const fl=q.s*.12;if(q.h<fl&&q.vh<0){q.h=fl;const leaf=q.drag>0;q.vh=leaf?0:-q.vh*.32;q.vx*=.5;q.vy*=.5;q.spin*=leaf?0:.5;if(Math.abs(q.vh)<.6)q.vh=0;}}}

// ── 메시 ──
const STRAND_VS=`attribute vec4 iA,iB,iC,iD,iK,iS;uniform float uT;varying vec2 vU;varying vec3 vK;varying float vE;varying vec3 vF;
vec3 bez(float u){float v=1.-u;vec3 p=v*v*v*iA.xyz+3.*v*v*u*iB.xyz+3.*v*u*u*iC.xyz+u*u*u*iD.xyz;float s=iS.x*40.;return p+vec3(sin(uT*1.1+u*4.+s),.35*sin(uT*.9+u*3.+s*1.7),cos(uT*.8+u*3.5+s))*iS.y*u*(1.4-u*.4)*2.;}
void main(){float g=iK.x,u=position.x*g,L=distance(iA.xyz,iB.xyz)+distance(iB.xyz,iC.xyz)+distance(iC.xyz,iD.xyz);vec3 a=(viewMatrix*vec4(bez(u),1.)).xyz,b=(viewMatrix*vec4(bez(min(1.,u+.015)),1.)).xyz,c=(viewMatrix*vec4(bez(max(0.,u-.015)),1.)).xyz;
 vec2 d=b.xy-c.xy;d=length(d)>1e-5?normalize(d):vec2(0.,1.);vec2 n=vec2(-d.y,d.x);a.xy+=n*(position.y*.5*(iS.w>1.5?iA.w*2.5:mix(iA.w,iD.w,u))+iK.w*sin(u*9.4248)*sin(uT*46.+iS.x*30.));
 vU=vec2(u*L*iC.w-uT*iS.z*iC.w+iS.x,1.-(iB.w+.5-position.y*.47)/16.);vK=vec3(iK.y,iK.z,iS.w);vE=u;vF=vec3(position.y,position.x,iS.x*17.+u*L);gl_Position=projectionMatrix*vec4(a,1.);}`;
const STRAND_FS=`precision highp float;uniform sampler2D uMap;uniform vec4 uHero;uniform float uShow,uT,uCold;varying vec2 vU;varying vec3 vK;varying float vE;varying vec3 vF;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
/* 불: 위로 흐르는 잡음이 혀처럼 갈라진다. 속이 희고 가장자리가 먹처럼 검붉다 */
vec4 fire(){float h=vF.y,l=vF.z,x=vF.x+(ns(vec2(1.7,l*.9-uT*2.3))-.5)*1.1*h;float n=ns(vec2(x*2.4+3.,l*1.7-uT*3.6))*.62+ns(vec2(x*5.2,l*3.6-uT*6.2))*.38;float w=.66*pow(max(0.,1.-h),.62)*(.12+.88*sqrt(smoothstep(0.,.2,h)));float f=1.-abs(x)/max(.02,w)+(n-.5)*(.7+1.7*h)-smoothstep(.55,1.,h)*.35;float b=smoothstep(0.,.1,f)*smoothstep(0.,.045,h-.05*x*x);float s=ns(vec2(x*8.+n*3.,l*3.2-uT*5.))*.6+ns(vec2(x*17.,l*7.-uT*9.))*.4,v=f*1.05+(s-.5)*.62*(1.-smoothstep(.9,1.3,f));vec3 c=mix(vec3(.07,.012,.01),vec3(.46,.06,.02),smoothstep(.02,.26,v));c=mix(c,vec3(.93,.3,.06),smoothstep(.18,.55,v));c=mix(c,vec3(1.,.66,.22),smoothstep(.45,.88,v));c=mix(c,vec3(1.,.95,.76),smoothstep(.8,1.2,v)*(1.-h*.75));c=mix(c,vec3(.05,.03,.035),smoothstep(.55,1.,h)*(1.-smoothstep(.2,.55,v))*.7);if(uCold>.5)c=c.bgr*vec3(.7,1.,1.05);return vec4(c,b);}
vec4 foot(){float d=length(vec2(vE*2.-1.,vF.x));float g=max(0.,1.-d),f=.86+.14*sin(uT*9.+vF.z);vec3 c=mix(vec3(.62,.16,.03),vec3(1.,.72,.34),g*g);if(uCold>.5)c=c.bgr;return vec4(c,pow(g,1.5)*f);}
/* 등불 아래 고인 흰빛 */
vec4 pool(){float g=max(0.,1.-length(vec2(vE*2.-1.,vF.x)));return vec4(.86,.95,1.,g*g*(3.-2.*g));}
void main(){vec4 t=vK.z>3.5?pool():vK.z>2.5?foot():vK.z>1.5?fire():texture2D(uMap,vU);float a=t.a*vK.x;if(vK.z>.5&&vK.z<1.5)a*=smoothstep(0.,vK.z>1.1?.3:.06,vE)*(1.-smoothstep(vK.z>1.3?.92:.55,1.,vE));float ov=step(5.,vK.y);if(uShow>.5&&ov<.5)a*=mix(.24,1.,smoothstep(.55,1.15,length((gl_FragCoord.xy-uHero.xy)/uHero.zw)));if(a<.012)discard;gl_FragColor=vec4(t.rgb*a,a*(1.-vK.y+10.*ov));}`;
const THING_VS=`attribute vec4 iX,iY,iC,iE;uniform vec3 uR,uU;varying vec2 vU,vQ;varying vec4 vC;varying vec4 vE;void main(){vec2 q=position.xy;q.y*=iY.z;float up=iE.z>.5?.5-(1.-iE.y)-.04:0.;q.y+=up;float c=cos(iY.x),s=sin(iY.x);q=vec2(q.x*iY.y*c-q.y*s,q.x*iY.y*s+q.y*c)*iX.w;vec3 p=iX.xyz+uR*q.x+uU*q.y;
 vU=vec2((mod(iY.w,4.)+uv.x)*.25,1.-(.25+(floor(iY.w*.25)+1.-uv.y)*.25));vQ=uv;vC=iC;vE=iE;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const THING_FS=`precision highp float;uniform sampler2D uMap;uniform vec4 uHero;uniform float uShow;varying vec2 vU,vQ;varying vec4 vC;varying vec4 vE;
float A9(vec2 d){vec2 q=vQ+d;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(uMap,vU+d*vec2(.25)).a;}
void main(){vec4 t=texture2D(uMap,vU);float a=t.a*vC.a;float w=vQ.y-1.+vE.y;if(vE.z>.5)a*=smoothstep(0.,vE.z>1.5?.2:.07,w);if(vE.z>1.5)t.rgb*=mix(vec3(.16,.3,.28),vec3(1.),smoothstep(.04,.5,w));if(uShow>.5)a*=mix(.24,1.,smoothstep(.55,1.15,length((gl_FragCoord.xy-uHero.xy)/uHero.zw)));if(a<.02)discard;vec3 g9=vec3(0.);if(vE.w>=1.){float k=floor(vE.w),f=fract(vE.w),e=1.-min(min(A9(vec2(.016,0.)),A9(vec2(-.016,0.))),min(A9(vec2(0.,.016)),A9(vec2(0.,-.016)))),e2=1.-min(min(A9(vec2(.035,.035)),A9(vec2(-.035,.035))),min(A9(vec2(.035,-.035)),A9(vec2(-.035,-.035))));vec3 c=k<1.5?vec3(1.,.2,.12):k<2.5?vec3(.3,.66,1.):k<3.5?vec3(1.,.78,.3):vec3(1.,1.,1.);g9=c*f*(.85*e+.16*e2+.06*dot(t.rgb,vec3(.33)))*a;}gl_FragColor=vec4(t.rgb*vC.rgb*a+g9,a*(1.-vE.x));}`;
/* 바닥: 지역마다 몸통 하나(scene). 앞부분은 같다 */
const GROUND_HEAD=`precision highp float;uniform float uT,uOpen,uDie,uStage,uLit,uGo,uFlash;uniform vec2 uWave;uniform vec3 uSpot;uniform vec4 uWho;varying vec2 vP;const float PI=3.14159265;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
/* a = 화면 위쪽이 0 인 각도, 오른쪽이 + */vec4 over(vec4 b,vec3 c,float a){return vec4(mix(b.rgb,c,a/max(1e-4,b.a+a*(1.-b.a))),b.a+a*(1.-b.a));}`;
const GROUND={
 web:`vec4 scene(vec2 p,float d,float a){vec4 o=vec4(.02,.01,.04,0.);float n=16.,k=a/(2.*PI)*n,s=fract(k)-.5,id=floor(k);float sp=(.5-abs(s))*2.*PI/n*d;float r=d/(1.-.17*(1.-4.*s*s)),q=r/.82,ln=abs(fract(q)-.5)*.82;float gone=step(uDie*1.25,h1(vec2(floor(k+.5),floor(q)))+.12);
 float open=smoothstep(uOpen,uOpen-1.2,d+ns(p*1.7)*.8),run=pow(fract(d*.16-uT*.42+h1(vec2(floor(k+.5),3.))),9.);float line=max(smoothstep(.05,.018,sp),smoothstep(.05,.018,.41-ln))*gone*open*smoothstep(.6,1.3,d);
 o=over(o,vec3(.02,.01,.03),max(smoothstep(.11,.03,sp),smoothstep(.1,.03,.41-ln))*gone*open*.3*smoothstep(.6,1.3,d));o=over(o,mix(vec3(.78,.74,.84),vec3(.8,.56,1.),clamp(run*2.+uFlash,0.,1.)),line*(.4+.5*run+.5*uFlash));
 if(uGo>0.){float R=1.9*uGo*(1.+.03*sin(uT*5.)),e=d+.12*(fb(vec2(a*2.,uT*.9))-.5),arm=sin(a*3.+log(d+.12)*5.+uT*4.2);float in1=smoothstep(R,R-.12,e);vec3 c=mix(vec3(.045,.01,.1),vec3(.44,.2,.78),smoothstep(-.1,.75,arm)*smoothstep(0.,R,d));c=mix(c,vec3(.92,.8,1.),smoothstep(.62,.98,arm)*.8*smoothstep(R*.15,R,d));o=over(o,c,in1*.94);o=over(o,vec3(.8,.56,1.),smoothstep(.2,.02,abs(e-R))*.95);o=over(o,vec3(.42,.2,.8),smoothstep(1.7,0.,abs(e-R))*.22*step(R,e));}return o;}`,
 swamp:`vec4 scene(vec2 p,float d,float a){float edge=d+fb(p*.9)*2.2-1.1,in1=smoothstep(uOpen,uOpen-.8,edge)*(1.-.75*uDie);vec4 o=vec4(.012,.05,.05,in1*(.4+.05*uStage));
 float w=0.;for(int i=0;i<4;i++){float f=float(i);vec2 c=vec2(sin(f*2.4+1.),cos(f*3.1))*(1.4+f*.95);float r=distance(p,c),t=fract(uT*.17+f*.27)*4.6;w=max(w,smoothstep(.12,0.,abs(r-t+.14*fb(p*2.+f)))*smoothstep(4.6,.5,t));}
 float cr=fb(p*1.25+vec2(uT*.09,-uT*.06)),l=smoothstep(.035,.0,abs(cr-.5))+smoothstep(.022,0.,abs(cr-.6))*.6;o=over(o,vec3(.36,.62,.55),in1*(w*.55+l*.26));o=over(o,vec3(.72,.94,.84),in1*w*w*.4);o=over(o,vec3(.004,.02,.022),smoothstep(.35,0.,abs(edge-uOpen+.3))*in1*.4);
 if(uGo>0.){/* 북쪽(화면 위)으로 뻗는 빛 */vec2 q=vec2(d*cos(a),d*sin(a));float al=q.x/8.2,lane=abs(q.y+.35*sin(q.x*1.1+uT*.6)*smoothstep(0.,3.,q.x)),on=smoothstep(uGo*1.15,uGo*1.15-.25,al)*step(-.1,q.x);float b=smoothstep(.62,0.,lane),run=pow(fract(al*2.2-uT*.55),3.);o=over(o,mix(vec3(.85,.72,.42),vec3(1.,.97,.84),run),b*on*(.28+.6*run)*(1.-smoothstep(.9,1.,al)));}return o;}`,
 shade:`vec4 scene(vec2 p,float d,float a){vec4 o=vec4(0.);float rot=uLit*.16;/* 일곱 기둥에 가려진 사람의 그림자: 머리가 한가운데로 뻗는다. 하나는 이미 안에 닿아 있다 */vec2 q=vec2(d*cos(a),d*sin(a));for(int i=0;i<7;i++){float f=float(i),b=(f-3.)*.56+rot*(f<3.5?1.:-1.)*.5;vec2 dir=vec2(cos(b),sin(b));float al=dot(q,dir);
  float tip=7.2-uOpen*(i==3?1.2:.92+.07*sin(f*4.))-.2*sin(uT*.8+f),X=al-tip,far=smoothstep(4.5,0.,X),ac=dot(q,vec2(-dir.y,dir.x))+(.09*sin(X*1.7+uT*.7+f)+.05*sin(X*4.-uT*1.3+f*2.))*far;if(X<-.2||al>7.7)continue;float s=abs(ac),k=(X-.4)/.4;
  float w=.27*sqrt(max(0.,1.-k*k));w=max(w,.1*step(.5,X));w=max(w,.5*smoothstep(.76,1.16,X)*(1.-.26*smoothstep(1.3,2.7,X))+.1*smoothstep(1.2,1.5,X)*smoothstep(2.9,2.5,X));float soft=mix(.05,.13,far),leg=smoothstep(3.7,4.3,X)*smoothstep(.07,.01,s-.035*smoothstep(3.7,5.6,X));
  float body=smoothstep(w+soft*.4,w-soft,s)*step(.02,w)*smoothstep(7.6,6.4,al)*(1.-leg*.8);o=over(o,vec3(.016,.006,.012),body*.8);float rim=smoothstep(.09,0.,abs(s-w))*step(.05,w)*smoothstep(7.2,5.6,al);o=over(o,vec3(.8,.16,.07),rim*(.1+.16*ns(vec2(al*3.-uT*1.4,f))+uFlash*.6));}o.a*=1.-uDie;return o;}`,
 grave:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.6,d+fb(p*1.3)*1.4);float n=fb(p*1.1),c=abs(n-.5),m=abs(fb(p*2.3+11.)-.5);float cr=smoothstep(.022,.004,c)+smoothstep(.013,.002,m)*.5;vec4 o=vec4(.01,.015,.03,open*.24*(1.-uDie));o=over(o,vec3(.004,.008,.016),smoothstep(.05,.012,c)*open*.6*(1.-uDie*.7));
 float pul=.45+.3*sin(uT*2.1-d*1.3)+uFlash+.12*uStage;o=over(o,mix(vec3(.2,.52,.8),vec3(.86,.97,1.),smoothstep(.6,1.4,pul+cr*.4)),clamp(cr,0.,1.)*open*clamp(pul,0.,1.)*(1.-uDie));return o;}`,
 pillar:`vec2 nd(float i){float b=(i+.5)/7.*2.*PI;return vec2(cos(b),sin(b))*3.97;}vec4 scene(vec2 p,float d,float a){vec4 o=vec4(.02,.008,.004,0.);vec2 q=vec2(d*cos(a),d*sin(a));float l=0.,g=0.;for(int i=0;i<7;i++){float f=float(i),on=clamp(uLit-f,0.,1.);vec2 A=nd(f),B=nd(mod(f+3.,7.));float both=on*clamp(uLit-mod(f+3.,7.),0.,1.);float e=seg(q,A,B),run=.55+.45*sin(length(q-A)*2.6-uT*5.+f);l=max(l,smoothstep(.07,.02,e)*both*run);g=max(g,smoothstep(.42,0.,e)*both*.22);
  float r=length(q-A);l=max(l,smoothstep(.07,.02,abs(r-.66))*on);g=max(g,smoothstep(1.7,.1,r)*on*(.4+.08*sin(uT*9.+f*2.)));}
 float w=smoothstep(.07,.02,abs(d-4.55))*clamp(uLit/7.,0.,1.);l=max(l,w*.8);o=over(o,vec3(.95,.3,.08),clamp(g,0.,1.)*.75);o=over(o,mix(vec3(1.,.5,.16),vec3(1.,.9,.62),clamp(uFlash+.15*uStage,0.,1.)),l*.92);
 if(uGo>0.){float k=smoothstep(1.5*uGo,1.5*uGo-.25,d);o=over(o,vec3(.05,.012,.01),k*.9);vec2 z=q-vec2(.25,0.);float hole=max(smoothstep(.36,.3,length(z)),smoothstep(.04,-.02,abs(z.y)-.13-.1*clamp(-z.x,0.,1.))*step(z.x,0.)*step(-1.,z.x));o=over(o,vec3(1.,.55,.18),smoothstep(.9,.0,length(z+vec2(.2,0.)))*.5*k);o=over(o,vec3(1.,.93,.74),hole*k);o=over(o,vec3(1.,.55,.2),smoothstep(.1,.02,abs(d-1.45*uGo)));}return o;}`,
 fall:`vec4 scene(vec2 p,float d,float a){if(uStK>0.&&uGo<=0.&&d>uOpen)return vec4(0.);float open=smoothstep(uOpen,uOpen-1.7,d+fb(p*1.2)*1.5);vec2 g=p*.95,i0=floor(g),f0=fract(g);float m1=9.,m2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y)),o1=vec2(h1(i0+b),h1(i0+b+17.));float r=length(b+o1-f0);if(r<m1){m2=m1;m1=r;}else if(r<m2)m2=r;}float e=m2-m1+.05*(ns(p*6.)-.5);
 float core=smoothstep(.075,.02,e)*open,rim=smoothstep(.2,.05,e)*open,heat=.5+.24*sin(uT*2.4-d*1.1)+uFlash+.14*uStage;vec4 o=vec4(.03,.008,.01,0.);o=over(o,vec3(.025,.008,.012),rim*.75*(1.-uDie));o=over(o,mix(vec3(.72,.1,.04),vec3(1.,.72,.3),clamp(heat-.25,0.,1.)),core*clamp(heat+.2,0.,1.)*(1.-uDie*.8));
 if(uGo>0.){float R=6.4*uGo,t=uT*2.4,arm=sin(a*5.+log(d+.2)*6.5+t),in1=smoothstep(R,R-1.6,d+fb(vec2(a*1.5,t*.3))*1.2);vec3 c=mix(vec3(.012,.004,.02),vec3(.17,.055,.17),smoothstep(-.2,.9,arm)*smoothstep(.4,4.,d));c=mix(c,vec3(1.,.42,.16),smoothstep(.86,.99,arm)*smoothstep(.9,3.4,d)*(1.-uDie*.6));o=over(o,c,in1*.92);o=over(o,vec3(0.),smoothstep(1.5,.4,d)*uGo);}return o;}`};
const GROUND_TAIL=`void main(){vec2 c=vec2(vP.x+vP.y,vP.x-vP.y)*.70710678;float d=length(vP),a=atan(c.y,-c.x);vec4 o=scene(vP,d,a);float w=exp(-pow((d-uWave.x)/.5,2.))*uWave.y*smoothstep(8.5,5.,d);/* 검댕 바닥의 채도와 밝기만 눌러 파동·출구와 인물은 원래 색으로 둔다. */
 float ash=dot(o.rgb,vec3(.2126,.7152,.0722));
 o.rgb=mix(o.rgb,mix(o.rgb,vec3(ash),.24)*.87,1.-clamp(max(uGo,uDie),0.,1.));
 o=over(o,uCol,clamp(w*.5,0.,.6));
 /* 보스와 영웅이 선 자리는 옅게: 몸이 바닥 무늬에 묻히지 않게 */float who=max(smoothstep(1.9,.8,length(vP-uWho.xy)),smoothstep(1.4,.5,length(vP-uWho.zw)));o.a*=1.-.6*who*(1.-uGo);if(o.a<.01)discard;/* R3771 무대의 빛 그림이 있으면 문양도 그 빛을 받는다. 파동·출구처럼 스스로 빛나는 것은 덜 받는다 */if(uStK>0.){vec3 s=texture2D(uStM,clamp(vP/uStB+.5,0.,1.)).rgb;float own=clamp(max(max(uGo,w),dot(o.rgb,vec3(.33))*.8),0.,1.);o.rgb*=mix(vec3(1.),min(uStD+s*s*uStX,vec3(1.5)),uStK*(1.-.7*own));}gl_FragColor=o;}`;
const WAVE={web:[.72,.46,1],swamp:[.5,.8,.7],shade:[1,.3,.14],grave:[.5,.8,1],pillar:[1,.52,.2],fall:[1,.36,.12]};
const DARK_FS=`precision highp float;uniform vec4 uM0,uM1;uniform vec4 uL[2];uniform vec3 uTint;uniform float uDark;varying vec2 vS;void main(){vec2 g=uM0.xy+uM0.zw*vS.x+uM1.xy*vS.y;float l=0.;for(int i=0;i<2;i++){float d=distance(g,uL[i].xy);l=max(l,uL[i].w*(1.-smoothstep(uL[i].z*.35,uL[i].z,d)));}float v=smoothstep(.55,1.5,length(vS));float k=mix(uDark,1.,l);k*=1.-.35*v*(1.-uDark);gl_FragColor=vec4(uTint*(1.-k)*.5,k);}`;
let X=null;
function geo(T,max,names,make){const g=new T.InstancedBufferGeometry();make(g);for(const n of names){const a=new T.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);}g.instanceCount=0;return g;}
const ribbon=(T,seg)=>g=>{const p=[],ix=[];for(let i=0;i<=seg;i++){p.push(i/seg,-1,0,i/seg,1,0);if(i<seg){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);};
const card=T=>g=>{g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);};
const SA=['iA','iB','iC','iD','iK','iS'],TA=['iX','iY','iC','iE'];
function build(){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(X||!r?.scene||!r.T?.InstancedBufferGeometry||typeof document==='undefined')return;const Tn=r.T,D=S.D,dead=[],keep=o=>(dead.push(o),o);
 const map=keep(new Tn.TextureLoader().load(D.src));map.wrapS=Tn.RepeatWrapping;map.anisotropy=2;
 const u={uT:{value:0},uMap:{value:map},uHero:{value:new Tn.Vector4(0,0,1,1)},uR:{value:new Tn.Vector3(Math.SQRT1_2,0,-Math.SQRT1_2)},uU:{value:new Tn.Vector3(0,1,0)}};
 const mesh=(g,m,order,name)=>{const q=new Tn.Mesh(keep(g),keep(m));q.name='r2951-'+name;q.frustumCulled=false;q.layers.set(3);q.renderOrder=order;q.userData.r1055Skip=true;q.userData.r451=true;r.scene.add(q);X.meshes.push(q);return q;};
 /* 색에 이미 투명도를 곱해 둔다: 한 번의 그리기에 덮는 것과 더하는 빛을 함께 담는다 */const mat=(vs,fs,front)=>new Tn.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...u,uShow:{value:front?1:0},uCold:{value:D.cold?1:0}},side:Tn.DoubleSide,transparent:true,depthTest:true,depthWrite:false,toneMapped:false,blending:Tn.CustomBlending,blendSrc:Tn.OneFactor,blendDst:Tn.OneMinusSrcAlphaFactor});
 X={T:Tn,r,z:S.z,dead,u,meshes:[],v:new Tn.Vector3(),sz:new Tn.Vector2()};
 X.dark=mesh(new Tn.PlaneGeometry(2,2),new Tn.ShaderMaterial({vertexShader:'varying vec2 vS;void main(){vS=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:DARK_FS,uniforms:{uM0:{value:new Tn.Vector4()},uM1:{value:new Tn.Vector4()},uL:{value:[0,1].map(()=>new Tn.Vector4(0,0,1,0))},uTint:{value:new Tn.Vector3(...D.tint)},uDark:{value:1}},transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:Tn.CustomBlending,blendSrc:Tn.OneFactor,blendDst:Tn.SrcAlphaFactor,blendSrcAlpha:Tn.ZeroFactor,blendDstAlpha:Tn.OneFactor}),-90000,'dark');
 const pg=new Tn.PlaneGeometry(18,18);pg.rotateX(-Math.PI/2);X.ground=mesh(pg,new Tn.ShaderMaterial({vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:GROUND_HEAD+'uniform vec3 uCol,uStD;uniform sampler2D uStM;uniform float uStK,uStB,uStX;'+GROUND[D.ground]+GROUND_TAIL,uniforms:{uT:u.uT,uOpen:{value:0},uDie:{value:0},uStage:{value:0},uLit:{value:0},uGo:{value:0},uFlash:{value:0},uWave:{value:new Tn.Vector2(9,0)},uWho:{value:new Tn.Vector4(99,99,99,99)},uSpot:{value:new Tn.Vector3(0,0,0)},uCol:{value:new Tn.Vector3(...WAVE[D.ground])},uStM:{value:null},uStK:{value:0},uStB:{value:22},uStX:{value:2.4},uStD:{value:new Tn.Vector3(1,1,1)}},transparent:true,blending:Tn.NormalBlending,depthTest:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),-89000,'ground');X.ground.position.set(seat().x,.03+G(()=>ROOMS().lift(),0),seat().y);
 const N=RULE.max;X.s=[0,1].map(f=>mesh(geo(Tn,N.strand,SA,ribbon(Tn,low()?16:26)),mat(STRAND_VS,STRAND_FS,f),f?88000:-88000,'strand-'+f));X.t=[0,1].map(f=>mesh(geo(Tn,N.thing,TA,card(Tn)),mat(THING_VS,THING_FS,f),f?88010:-87990,'thing-'+f));}
function drop(){cine(false);nameEl?.remove?.();nameEl=null;if(!X)return;for(const m of X.meshes)m.removeFromParent();for(const d of X.dead)G(()=>d.dispose());X=null;}
const put4=(a,i,x,y,z,w)=>{const q=a.array,o=i*4;q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=w;};
const sent=(m,names,n)=>{m.geometry.instanceCount=n;m.visible=n>0;if(n)for(const k of names){const a=m.geometry.attributes[k];a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*4);a.needsUpdate=true;}};
/* 매 장면: 값만 옮겨 담는다 */
/* R4522 방 전체가 충격을 받는다: 큰 것이 떨어진 자리에서 둥글게 번지는 떨림이 지나가며 둘레의 장식이 차례로 들썩이고 줄이 운다.
 * 그릴 때만 얹으므로 물건의 진짜 자리·판정은 그대로이고, 새 물건도 그리기 횟수도 늘지 않는다 */
const JOLT=Object.freeze({fast:13,wide:2.4,far:9,lift:.34,lean:.075,hum:.26}),jolts=[0,1,2,3].map(()=>({x:0,y:0,t:-99,k:0,S:null}));let joltAt=0;const shock=G(()=>localStorage.getItem('storyworld.r4522.band'),null)!=='off';
function jolt(x,y,k=1){if(!S||calm()||!(k>0)||!shock)return false;const q=jolts[joltAt=(joltAt+1)%jolts.length];q.x=x;q.y=y;q.t=clock.game;q.k=Math.min(1.4,k);q.S=S;return true;}
function jolted(x,y){let v=0;for(let i=0;i<jolts.length;i++){const q=jolts[i];if(q.S!==S||!q.k)continue;const d=Math.hypot(x-q.x,y-q.y);if(d>JOLT.far)continue;const u=((clock.game-q.t)*JOLT.fast-d)/JOLT.wide;if(u<=0||u>=2)continue;v+=q.k*(1-d/JOLT.far)*(u<1?Math.sin(u*Math.PI):.32*Math.sin((u-1)*Math.PI))/* 한 번 크게, 한 번 작게 */;}return Math.min(1.5,v);}
function paint(r){if(!S||!here()){if(X)for(const m of X.meshes)m.visible=false;return;}if(X&&X.z!==S.z)drop();if(!X)build();if(!X||X.r!==r)return;for(const m of X.meshes)if(m.parent!==r.scene)r.scene.add(m);
 const e=S.e,p=P(),u=X.u,c=r.camera,V3=X.v;if(!p)return;c.updateMatrixWorld();u.uT.value=clock.game%1000;const scr=(x,h,y)=>{V3.set(x,h,y).project(c);return[V3.x,V3.y];};u.uR.value.set(1,0,0).applyQuaternion(c.quaternion);u.uU.value.set(0,1,0).applyQuaternion(c.quaternion);
 const size=r.renderer.getDrawingBufferSize(X.sz),hs=scr(p.x,.9,p.y),unit=Math.abs(scr(p.x,1.9,p.y)[1]-hs[1])*size.y/2;u.uHero.value.set((hs[0]+1)/2*size.x,(hs[1]+1)/2*size.y,unit*1.25,unit*1.9);
 const line=Math.min(Z(e.x,e.y),Z(p.x,p.y))+.2,n=[0,0];
 for(const s of strands){if(s.wait>0||s.grow<=.004)continue;const f=s.front??(Math.min(Z(s.p[0][0],s.p[0][2]),Z(s.p[3][0],s.p[3][2]))>line?1:0),g=X.s[f].geometry.attributes,i=n[f]++,q=s.p,k=s.o;
  put4(g.iA,i,q[0][0],q[0][1],q[0][2],s.w);put4(g.iB,i,q[1][0]+k[0]*.2,q[1][1]+k[1]*.2,q[1][2]+k[2]*.2,s.row);put4(g.iC,i,q[2][0]+k[0]*.62,q[2][1]+k[1]*.62,q[2][2]+k[2]*.62,s.rep);put4(g.iD,i,q[3][0]+k[0],q[3][1]+k[1],q[3][2]+k[2],s.w1);
  const jl=s.pool?0:jolted(q[2][0],q[2][2]);put4(g.iK,i,s.grow,s.a*s.fade,s.add+(s.over?10:0)/* R4481: 영웅 몸에 감긴 줄은 영웅 둘레에서도 흐려지지 않는다 */,s.vib+jl*JOLT.hum);put4(g.iS,i,s.seed,s.sway,s.flow,s.row===S.D.K.flame?2:s.pool?4:s.kind==='foot'?3:s.veil===3?1.4/* 밑동만 바닥에 번지고 끝은 뾰족한 채로 둔다 */:s.veil===2?1.2/* 밑동까지 넓게 흐린다 */:s.veil||s.kind==='beam'||s.kind==='gyre'||s.kind==='rise'||s.kind==='soul'&&s.life<9?1:0);}
 sent(X.s[0],SA,n[0]);sent(X.s[1],SA,n[1]);n[0]=n[1]=0;
 const t=clock.game;for(const q of things.sort((a,b)=>Z(a.x,a.y)-Z(b.x,b.y))){if(q.wait>0||q.base&&q.rise<=.01)continue;const f=q.front??(Z(q.x,q.y)>line?1:0),g=X.t[f].geometry.attributes,i=n[f]++,b=q.bob?Math.sin(t*1.7+q.i*1.9)*q.bob:0,jl=q.life===Infinity?jolted(q.x,q.y):0/* 튀는 조각은 빼고, 서 있는 장식만 */;
  put4(g.iX,i,q.x,q.h+(q.base?0:b)+jl*JOLT.lift,q.y,q.s);put4(g.iY,i,q.rot+jl*JOLT.lean*(q.i%2?1:-1),q.flip,q.flat,q.cell);put4(g.iC,i,q.tint[0],q.tint[1],q.tint[2],q.a*q.fade);put4(g.iE,i,q.add,q.base?clamp(q.rise+b):1,q.base?(S.D.water?2:1):0,q.glow||0);}
 sent(X.t[0],TA,n[0]);sent(X.t[1],TA,n[1]);
 {const q=X.ground.material.uniforms,C=seat();X.ground.visible=S.open>.2||S.go>0||S.wave[1]>.03;q.uOpen.value=S.open;q.uDie.value=S.die;q.uStage.value=S.stage;q.uLit.value=S.lit;q.uGo.value=ease(S.go);q.uFlash.value=S.flash;q.uWave.value.set(S.wave[0],S.wave[1]);q.uWho.value.set(e.x-C.x,e.y-C.y,p.x-C.x,p.y-C.y);/* R4450: 바닥의 불빛이 옮겨 다니는 무대. 없으면 가운데 */{const w=q.uSpot.value,z=S.spot;if(z)w.set(z[0],z[1],Math.min(1,w.z+.06));else w.z=Math.max(0,w.z-.04);}}
 {X.dark.visible=S.dark<.985;if(X.dark.visible){const q=X.dark.material.uniforms,inv=(sx,sy)=>{const a=V3.set(sx,sy,-1).unproject(c),x0=a.x,y0=a.y,z0=a.z,b=V3.set(sx,sy,1).unproject(c),k=y0/(y0-b.y);return[x0+(b.x-x0)*k,z0+(b.z-z0)*k];},o=inv(0,0),a=inv(1,0),b=inv(0,1);q.uM0.value.set(o[0],o[1],a[0]-o[0],a[1]-o[1]);q.uM1.value.set(b[0]-o[0],b[1]-o[1],0,0);q.uDark.value=S.dark;q.uL.value[0].set(e.x,e.y,S.mode==='intro'?5:6.5,1);q.uL.value[1].set(p.x,p.y,4.4,S.mode==='intro'&&!S.snapped?.55:.92);}}
 cine(!calm()&&(S.mode==='intro'&&S.t>.05&&S.t<S.end-.8||S.mode==='dead'&&S.t<lasts()-.8));nameTick();}

// ── 화면 겹 ── 위아래 검은 띠와 붓글씨 이름
let cineOn=false,nameEl=null;function cine(v){G(()=>ROOMS().hush(v));if(v===cineOn)return;cineOn=v;css();G(()=>document.body.classList.toggle('r2951Cine',v));}
function css(){if(G(()=>document.getElementById('r2951Css'),null))return;G(()=>{const s=document.createElement('style');s.id='r2951Css';s.textContent="body.r2951Cine #stage>*:not(canvas):not(#r2951Bars):not(#r2951Name):not(#vignetteR100):not(#ambienceR100):not(#darkR123):not(#r2130Veil):not(#hurtFlashR101):not(#passiveEnvironmentR62):not(#cinemaR114):not(#r182Cone),body.r2951Cine #combat-hud-r51,body.r2951Cine #r1153-status-hud,body.r2951Cine #r780Marks,body.r2951Cine #hint,body.r2951Cine #r1141Narr.music,body.r2951Cine>header>*,body.r2951Cine>footer,body.r2951Cine>#r177Doc{opacity:0!important;transition:none!important}#darkR123,#r182Cone{transition:opacity .6s}body.r2966Dream #darkR123,body.r2966Dream #r182Cone{opacity:.2!important}body.r2951Cine #r1141Narr:not(.music){background:radial-gradient(closest-side,rgba(5,4,7,.74),rgba(5,4,7,.46) 58%,rgba(5,4,7,0))!important}body.r2951Cine>header{background:#050406!important;border-color:transparent!important;box-shadow:none!important}#r2951Bars{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden}#r2951Bars i{position:absolute;left:0;right:0;height:9%;background:#050406;transition:transform .4s cubic-bezier(.3,0,.2,1)}#r2951Bars i:first-child{top:0;transform:translateY(-101%)}#r2951Bars i:last-child{bottom:0;transform:translateY(101%)}body.r2951Cine #r2951Bars i{transform:none}#r2951Name{position:absolute;left:6%;top:62%;transform:translate(0,-50%);transform-origin:0 50%;z-index:7;pointer-events:none;text-align:left;color:#f3ece0;font-family:'SWInk','Nanum Brush Script','Nanum Myeongjo',serif;line-height:1;white-space:nowrap}#r2951Name small{display:block;font-size:clamp(17px,3.6vh,34px);margin-bottom:.35em;color:#d8c9ab;text-shadow:0 0 3px #000,0 0 12px #000}#r2951Name b{display:block;font-weight:400;font-size:clamp(32px,8.4vh,88px);text-shadow:0 0 2px #0a0709,0 3px 0 #0a0709,0 0 26px #0a0709,0 0 54px var(--c)}#r2951Name i{display:block;height:3px;margin:.5em 0 0;width:86%;background:linear-gradient(90deg,var(--c),var(--c) 60%,transparent)}";document.head.appendChild(s);const b=document.createElement('div');b.id='r2951Bars';b.setAttribute('aria-hidden','true');b.appendChild(document.createElement('i'));b.appendChild(document.createElement('i'));document.getElementById('stage')?.appendChild(b);});}
/* R4444: 긴 이름의 끝 글자가 가운데 이야기 글의 첫 글자와 나란히 닿으면 한 줄처럼 읽힌다 → 그때만 이름을 이야기 글 위로 올린다. n·c = 이름과 이야기 글의 자리(px) */
const lift=(n,c,side=28,gap=14)=>!n||!c||c.right-c.left<=0||n.right+side<=c.left||c.right+side<=n.left||n.bottom+gap<=c.top||c.bottom+gap<=n.top?0:Math.min(90,n.bottom+gap-c.top);
function said(D=document,look=getComputedStyle){for(const q of ['#r450Beat','#r1141Narr.on:not(.music) .t']){const t=D.querySelector(q);if(!t?.textContent.trim())continue;const c=look(t);if(!(+c.opacity>.05)||c.display==='none'||c.visibility==='hidden')continue;const r=D.createRange();r.selectNodeContents(t);return r.getBoundingClientRect();}return null;}
function nameCard(){if(S.named||typeof document==='undefined')return;S.named=true;G(()=>{const st=document.getElementById('stage');if(!st)return;css();nameEl?.remove?.();const d=nameEl=document.createElement('div'),full=String(S.e.name||'').replace(/\s*\([^)]*\)\s*$/,''),i=full.lastIndexOf(' · '),w=WAVE[S.D.ground];d.id='r2951Name';d.setAttribute('aria-hidden','true');d.style.setProperty('--c','rgb('+w.map(v=>Math.round(v*165)).join()+')');if(i>0){const s=document.createElement('small');s.textContent=full.slice(i+3);d.appendChild(s);}const b=document.createElement('b');b.textContent=i>0?full.slice(0,i):full;d.appendChild(b);d.appendChild(document.createElement('i'));d.style.opacity='0';st.appendChild(d);d.at=clock.real;const up=G(()=>lift(d.getBoundingClientRect(),said()),0);if(up>0)d.style.marginTop=-(up*st.offsetHeight/(st.getBoundingClientRect().height||1)).toFixed(1)+'px';});}
function nameTick(){const d=nameEl;if(!d)return;const t=clock.real-d.at,k=out(t/.26);if(t>1.9||!S){d.remove();nameEl=null;return;}d.style.opacity=(k*(1-ease((t-1.45)/.45))).toFixed(3);d.style.transform='translate(0,-50%) scale('+(mix(1.7,1,k)+t*.012).toFixed(4)+')';}

// ── 엔진에 잇기 ──
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;};
function halt(e){if(e.attack)e.attack=null;if(e.rangedWindup>0)e.rangedWindup=0;const a=e.r61Action;if(a&&!a.cancelled){a.cancelled=true;e.r61BusyUntil=0;}if(e.r1210?.mode)e.r1210.mode=null;}
const drawn=new WeakSet();
function wrapRender(){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!r||drawn.has(r)||typeof r.render!=='function')return;drawn.add(r);const b=r.render;r.render=like(function(...a){if(S||X)try{paint(this);}catch(e){fail(e);}return b.apply(this,a);},b);}
function install(){if(installed||typeof tick!=='function'||typeof tickEnemies!=='function')return installed;installed=true;
 {const b=tick;tick=like(function(dt,...a){let d=dt;if(S&&slow.left>0&&dt>0){const use=Math.min(dt,slow.left);slow.left-=use;if(slow.left<1e-6)slow.left=0;d=dt-use*(1-slow.k);}const r=b.call(this,d,...a);try{clock.real+=dt;clock.dt=dt;step(d);if(S)animate(d);wrapRender();}catch(e){fail(e);}return r;},b);}
 {const b=tickEnemies;tickEnemies=like(function(...a){const e=S&&S.holdTo>T()&&alive(S.e)?S.e:null;if(!e)return b.apply(this,a);const g=e.graceUntil;halt(e);e.graceUntil=T()+1;try{return b.apply(this,a);}finally{e.graceUntil=g;e.x=S?S.hx:e.x;e.y=S?S.hy:e.y;}},b);}
 if(typeof cameraTick==='function'){const b=cameraTick;cameraTick=like(function(...a){try{return camera(b,this,a,clamp(clock.dt||0,0,.1));}catch(e){fail(e);raw=null;return undefined;}},b);}
 /* 처치 장면이 끝난 뒤에 다음 이야기로 */
 if(typeof finishEncounter==='function'){const b=finishEncounter;finishEncounter=like(function(...a){if(S&&here()&&!roomKind()/* 일기토·탑은 제 정산이 따로 기다린다 */&&S.room===R()&&!calm()&&(S.mode==='dead'?S.t<handAt():S.e.hp<=0)){S.later=()=>b.apply(this,a);return;}return b.apply(this,a);},b);}
 /* 이야기가 정한 패배는 finishEncounter 를 거치지 않고 곧장 뒤 글을 연다 → 그 글만 붙든다 */
 if(typeof playScenes==='function'){const b=playScenes;playScenes=like(function(...a){if(S&&here()&&S.room===R()&&(lost()||S.dream&&S.e.hp<=0)&&!S.later&&!calm()&&(S.mode!=='dead'||S.t<handAt())){S.later=()=>b.apply(this,a);return;}return b.apply(this,a);},b);}
 /* 처치 장면 동안 떨어진 물건은 이름표가 빈 채로 먼저 나온다 → 장면이 끝난 뒤에 보인다 */
 if(typeof drawProp==='function'){const b=drawProp;drawProp=like(function(a,...r){if(a?.passivePointDropR64&&S?.mode==='dead'&&cineOn)return;/* 사몽 단상 바로 위에 매달린 전등은 보스와 장면을 가린다 */if(S?.dream&&/_hang_/.test(a?.r1620)&&Math.hypot(a.x-seat().x,a.y-seat().y)<3)return;return b.call(this,a,...r);},b);}
 if(typeof showSettings==='function'){const b=showSettings;showSettings=like(function(...a){const r=b.apply(this,a);G(()=>{const g=document.querySelector('#panel .settings')||document.querySelector('.settings');if(g&&!document.getElementById('r2951Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r2951Set';c.checked=on;c.onchange=()=>set(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(' 보스 장면(등장·전환·처치)'));g.appendChild(l);}});return r;},b);}
 return true;}
function set(v){on=typeof v==='object'?v?.on!==false:!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&S)leave();return on;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_BOSS_SCENES_R2951__=Object.freeze({revision:REV,pure:Object.freeze({RULE,SCENES,stageOf,bez,split,around,back,GROUND,lift,said}),install,set,
 /* 이 보스전을 이 장면이 맡고 있나(R1641 의 등장 카드와 전환 그림은 이때 쉰다) */owns:e=>!!S&&here()&&(!e||e===S.e),
 /* 처치 장면이 도는 동안(R251 소환진이 이때는 기다린다) */ending:()=>!!S&&here()&&!calm()&&(S.mode==='dead'?S.t<lasts():!(S.e.hp>0)||lost()),/* 뒤 글을 붙들고 있나 */waiting:()=>!!S?.later,
 inspect:()=>({revision:REV,on,installed,zone:S?.z||null,mode:S?.mode||null,t:S?.t||0,stage:S?.stage||0,snapped:!!S?.snapped,done:!!S?.done,hold:S?.holdTo||0,open:S?.open||0,lit:S?.lit||0,go:S?.go||0,die:S?.die||0,dark:S?.dark??1,strands:strands.length,things:things.length,meshes:X?X.meshes.length:0,waiting:!!S?.later,cam:{...cam},stats:{...stats},lastError}),
 /* 다음 묶음의 보스 장면(R2953~)이 같은 틀에 방을 더한다. 이미 있는 방은 바꾸지 않는다 */add:(z,D,act,ground,wave)=>{if(SCENES[z])return false;GROUND[D.ground]=ground;WAVE[D.ground]=wave;ACTS[z]=act;SCENES[z]=D;return true;},
 kit:Object.freeze({get S(){return S;},V,clamp,mix,ease,rnd,TAU,strands,things,strand,kick,pluck,endOf,bez,cut,thing,spray,fall,free,around,back,seat,of,on1,foot,beam,chime,clank,thump,noise,rumble,whoosh,shake,low,hero:P,jolt,jolted,slowmo}),
 look:()=>({strands:strands.map(s=>({kind:s.kind,i:s.i,grow:s.grow,p:s.p,o:s.o,to:s.to,row:s.row,flow:s.flow,life:s.life})),things:things.map(q=>({kind:q.kind,i:q.i,cell:q.cell,x:q.x,h:q.h,y:q.y,s:q.s,rise:q.rise,age:q.age,riseTo:q.riseTo,life:q.life}))}),
 qa:(k,v)=>{if(!S)return false;if(k==='again'){S.seen=false;go('sleep');S.snapped=S.acted=S.named=false;S.snap=RULE.snap;S.end=RULE.intro;undress();ACTS[S.z].set();}else if(k==='turn')turn(v);return true;}});
})();
