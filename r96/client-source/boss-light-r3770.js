/* R3770 보스전 시험판: '시체들이 되살아난 밤'(첫 동료의 악마잔영)의 빛과 그림자·새긴 홈 바닥·불길과 먼지 그림·카메라.
 *  차고 어두운 달빛 아래 보스의 혼불과 동료의 문양 일곱이 바닥을 비추고, 칼과 몸이 긴 그림자를 끈다. 문양이 켜질 때마다 홈을 따라 빛이 모이고, 쓰러뜨리면 하나씩 꺼지며 어두워진다.
 *  지형 빛(R451)이 이미 하는 곱셈에 작은 빛 그림 한 장(160칸)을 더해 넣는다 → 지형을 다시 그리지 않는다. 보스 장면(R2951)의 바닥 셈은 구운 그림으로 바꿔 끼워 그만큼 비용을 돌려받는다.
 * 규칙 고정: 그림과 빛과 카메라뿐이다. 피해·체력·판정·기술·키·소리를 바꾸지 않는다. 다른 지역은 그대로다(BOSSES 표에 적은 곳만).
 * 끄기: localStorage 'storyworld.r3770.boss'='off' 또는 설정 창. 자동 검사 브라우저(webdriver)에서는 'on' 을 적은 때만 켜진다. */
(()=>{'use strict';
const REV='R3770',KEY='storyworld.r3770.boss',B=()=>window.__STORYWORLD_BOSS_SCENES_R2951__,LIT=()=>window.__STORYWORLD_LOCAL_LIGHT_R451__;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=(...a)=>a.every(Number.isFinite);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,smooth=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};

// ── 셈(그림과 떨어져 검사할 수 있는 것) ──
const RULE=Object.freeze({lights:12,occ:10,max:2.4,flash:.34,size:160,sizeLow:96,span:22,fx:16,cells:32,lead:.8,gap:.12,after:5,hole:.1});
/* 구운 그림(assets/r3770/fx.webp, 한 칸 256): erupt = 혼불이 솟는다 · dust = 땅이 터져 먼지가 퍼진다. foot = 그림 아래에서 바닥까지의 비율, over = 영웅·보스 몸 앞에 겹칠 때의 진하기 */
const FX=Object.freeze({erupt:Object.freeze({at:0,n:16,dur:.86,s:3,foot:.10,a:.95,over:.4,add:.2}),dust:Object.freeze({at:16,n:16,dur:.95,s:3.4,foot:.34,a:.86,over:.42,add:0})});
/* 보스마다 한 줄: 다른 보스로 넓힐 때 여기에 더한다. 바탕빛은 [빨강,초록,파랑] 곱 */
const BOSSES=Object.freeze({dist04:Object.freeze({src:'assets/r3770/dist04.webp',floor:'assets/r3770/floor.webp',tall:.8,
 dim:Object.freeze({before:[.26,.31,.44],fight:[.335,.39,.54],turn:[.28,.33,.48],last:[.21,.25,.38]}),moon:Object.freeze({c:[.33,.40,.54],d:[.80,-.60],len:3.8,pool:[5.5,11]}),
 soul:[.30,.58,1.08],crest:[.20,.48,.96],blow:[.74,.90,1.12],hit:[1.05,.84,.62]})});
const fall=(d,r)=>{if(!(r>0)||!(d<r))return 0;const k=1-d/r;return k*k*(1+d/r);},enc=v=>Math.sqrt(clamp(v/RULE.max)),dec=v=>clamp(v)*clamp(v)*RULE.max;
/* 한 자리의 빛. 셰이더(SHADE_FS)와 같은 셈이다. 빛을 품은 몸은 제 빛을 가리지 않는다 */
function shade(x,y,L,O,M){const o=[0,0,0];for(const l of L){const dx=x-l.x,dy=y-l.y,d=Math.hypot(dx,dy),f=fall(d,l.r)*l.k;if(!f)continue;let s=1;
  if(d>.01)for(const q of O){const vx=q.x-l.x,vy=q.y-l.y;if(Math.hypot(vx,vy)<q.r+.12)continue;const al=(vx*dx+vy*dy)/d,past=d-al;if(al<=0||past<=0)continue;const pe=Math.abs(vx*dy-vy*dx)/d,so=.05+.22*past/Math.max(al,.5);s*=1-.86*(1-smooth(q.r*.45,q.r+so,pe))*smooth(0,.3,past);}
  for(let i=0;i<3;i++)o[i]+=l.c[i]*f*s;}
 if(M){let s=1;for(const q of O){const vx=x-q.x,vy=y-q.y,al=vx*M.d[0]+vy*M.d[1];if(al<=0||al>=M.len)continue;const pe=Math.abs(vx*M.d[1]-vy*M.d[0]);s*=1-.8*(1-smooth(q.r*.6,q.r+.04+.05*al,pe))*(1-smooth(M.len*.55,M.len,al))*smooth(0,.12,al);}
  if(M.pool)s*=1-smooth(M.pool[0],M.pool[1],Math.hypot(x-M.at[0],y-M.at[1]));for(let i=0;i<3;i++)o[i]+=M.c[i]*s;}
 return o;}
/* 지금 장면 → 바탕빛·빛·가리는 것 */
function describe(s){const D=BOSSES[s.z],lights=[],occ=[],sum=s.lit.reduce((a,b)=>a+b,0)/7,calm=s.calm?.5:1,put=(x,y,r,k,c)=>{if(fin(x,y,r,k)&&k>.004&&lights.length<RULE.lights)lights.push({x,y,r,k:clamp(k,0,RULE.max),c});};
 const from=s.mode==='dead'?D.dim.last:s.mode==='turn'?D.dim.turn:s.mode==='intro'&&!s.snapped||s.mode==='sleep'?D.dim.before:D.dim.fight,dim=from.map((v,i)=>s.mode==='dead'?mix(v,D.dim.turn[i],sum):v),breath=s.calm?0:.07*Math.sin(s.time*2.3)+.035*Math.sin(s.time*7.1);
 const up=s.mode==='intro'&&!s.snapped?.25+.5*sum:s.mode==='dead'?.75*(1-s.die):s.mode==='turn'?1.15:.42+.09*s.stage;put(s.boss.x,s.boss.y,s.mode==='turn'?6.2:5.2+.35*s.stage,up*(1+breath),D.soul);
 for(const f of s.flash){const k=1-f.age/RULE.flash;if(k>0&&f.age>=0&&lights.length<5)put(f.x,f.y,f.r,f.k*k*k*calm,f.c);}
 for(const q of s.swords){const v=s.lit[q.i]||0;put(q.x,q.y,2.6,v*(s.mode==='fight'?.33+.03*s.stage:.46+.05*s.stage)*(1+breath*.7),D.crest);}
 const block=(x,y,r)=>{if(fin(x,y,r)&&occ.length<RULE.occ)occ.push({x,y,r});};block(s.boss.x,s.boss.y,s.boss.r*.8);block(s.hero.x,s.hero.y,.26);if(!s.low)for(const q of s.swords)block(q.x,q.y,.15);
 return{dim,lights,occ,moon:{...D.moon,at:s.seat||[s.boss.x,s.boss.y]}};}
/* 홈의 빛: 평소에는 낮게 숨 쉬고, 칠 때와 국면이 바뀔 때만 다 켜진다 */const glow=(mode,flash)=>mode==='fight'?mix(.70,1,clamp(flash)):1;
const frame=(f,t)=>t<0||t>=f.dur?-1:f.at+Math.min(f.n-1,Math.floor(t/f.dur*f.n));
/* 싸우는 동안 화면을 보스 쪽으로 조금 기울인다: 둘이 함께 화면 한가운데에 선다 */
function lead(e,p,mode,calm){if(calm||mode!=='fight'||!fin(e.x,e.y,p.x,p.y))return[0,0];const x=(e.x-p.x)*.3,y=(e.y-p.y)*.3,d=Math.hypot(x,y),k=d>RULE.lead?RULE.lead/d:1;return[x*k,y*k];}

// ── 켜고 끄기 ──
const load=()=>{const v=G(()=>localStorage.getItem(KEY),null);return v==='off'?false:v==='on'?true:!G(()=>navigator.webdriver===true,false);};
let on=load(),lastError=null,installed=false,S=null,X=null;const stats={errors:0,bursts:0,flashes:0,maps:0},fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false),K=()=>B()?.kit;
const old={};function dress(){const C=B()?.pure?.SCENES;if(!C)return;for(const z of Object.keys(BOSSES)){const q=C[z];if(!q)continue;old[z]??={src:q.src,tall:q.tall};q.src=on?BOSSES[z].src:old[z].src;if(on)q.tall=BOSSES[z].tall;else if(old[z].tall===undefined)delete q.tall;else q.tall=old[z].tall;}}

// ── 진행 ──
const fxs=[];
function burst(name,x,y,o={}){const f=FX[name];if(!f||!fin(x,y)||fxs.length>=(low()?6:RULE.fx))return false;stats.bursts++;fxs.push({f,x,y,h:o.h??0,s:f.s*(o.s??1),flip:o.flip??(Math.random()<.5?-1:1),front:!!o.front,t:-(o.wait??0),a:o.a??1});return true;}
function flash(x,y,k,c,r=4.2){if(!S||!fin(x,y,k))return;stats.flashes++;if(S.flash.length>5)S.flash.shift();S.flash.push({x,y,k,c,r,age:0});}
const low=()=>K()?.low?.()===true;
function begin(k){const s=k.S;S={z:s.z,room:s.room,D:BOSSES[s.z],lit:Array(7).fill(0),flash:[],k:0,mode:s.mode,snapped:s.snapped,was:s.e.hp,mine:G(()=>player.hp,0),wait:0,bits:0,ache:0,cast:null,time:0,dim:[1,1,1],lead:[0,0],dying:false,wake:0,up:false,glow:1};}
/* 이 싸움에서는 어둠을 빛 그림이 맡는다: 화면 전체에 덮던 어둠 겹(R123)과 빛바랜 색보정(R114)이 새 빛을 잿빛으로 씻어 내므로 그동안만 옅게 한다. 겹이 줄어 그리는 비용도 준다 */
function veil(v){G(()=>{if(v&&!document.getElementById('r3770Css')){const s=document.createElement('style');s.id='r3770Css';s.textContent='#darkR123{transition:opacity .7s}body.r3770Lit #darkR123{opacity:.22!important}html:not(.swLiteR150) body.r3770Lit #phase1-webgl{filter:contrast(1.1) saturate(.76) brightness(.96)!important}';document.head.appendChild(s);}document.body.classList.toggle('r3770Lit',!!v);});}
function end(){S=null;veil(false);fxs.length=0;G(()=>LIT().stage(null));if(X&&X.z===want()){hide(false);rest(0);for(const m of X.meshes)m.visible=false;}else drop();}
const ring=(e,n,r,f)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.4;f(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,i);}};
/* 둘러선 불길이 똑같은 조각상처럼 보이지 않게 크기를 달리한다 */const vary=i=>.72+.56*((i*.618+.2)%1);
/* 장면이 바뀌는 순간의 불길과 번쩍임 */
function beats(k,s){const e=s.e,D=S.D;
 if(s.snapped&&!S.snapped&&s.mode==='intro'){/* 옛 띠 불길 자리를 새 불길 그림이 맡는다 */for(let i=k.strands.length-1;i>=0;i--)if(k.strands[i].kind==='flame')k.strands.splice(i,1);burst('erupt',e.x-.35,e.y-.35,{s:1.5,flip:1});burst('dust',e.x,e.y,{s:1.5});ring(e,low()?3:6,1.9,(x,y,i)=>burst('erupt',x,y,{s:.72*vary(i),wait:.05+i*.035,front:x+y>e.x+e.y+.6,a:.9}));flash(e.x,e.y,1.5,D.blow,7);}
 if(s.mode==='turn'&&S.mode!=='turn'){burst('erupt',e.x-.35,e.y-.35,{s:1.55+.1*s.stage});burst('dust',e.x,e.y,{s:1.6});ring(e,low()?3:5+s.stage,2.3+.3*s.stage,(x,y,i)=>burst('erupt',x,y,{s:(.72+.06*s.stage)*vary(i),wait:.08+i*.04,front:x+y>e.x+e.y+.6}));flash(e.x,e.y,1.6,D.blow,7.5);}
 if(s.mode==='dead'&&S.mode!=='dead'){burst('dust',e.x,e.y,{s:1.3});flash(e.x,e.y,1.5,D.blow,7);}
 if(s.mode==='dead'&&s.dieTo>0&&!S.dying){S.dying=true;burst('erupt',e.x-.3,e.y-.3,{s:1.35,a:.85});flash(e.x,e.y,1.1,D.soul,6);}
 S.mode=s.mode;S.snapped=s.snapped;}
/* 연출 공격(R3050)이 닿는 순간: 어디에 닿는지는 그 공격이 세운 것이 알려 준다. 판정은 그쪽이 이미 했다 */
function blows(k){const A=G(()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__.inspect().now,null);if(!A){S.cast=null;return;}if(!S.cast||S.cast.id!==A.id||A.t<S.cast.t)S.cast={id:A.id,t:0,n:0};const c=S.cast;
 for(const t of A.hits||[])if(t>c.t&&t<=A.t){const L=k.things.filter(q=>q.kind==='r3051-draw'||q.kind==='r3051-grab'),grab=L.filter(q=>q.kind==='r3051-grab');let x=NaN,y=NaN;if(grab.length){x=grab.reduce((a,q)=>a+q.x,0)/grab.length;y=grab.reduce((a,q)=>a+q.y,0)/grab.length;}else{const q=L.filter(q=>q.i===c.n)[0];if(q){x=q.x;y=q.y;}}c.n++;
   if(fin(x,y)){burst('dust',x,y,{s:grab.length?1.05:.72});burst('erupt',x-.2,y-.2,{s:grab.length?.95:.62,a:.85});flash(x,y,grab.length?.95:.7,S.D.blow,4);}}
 c.t=A.t;}
/* 맞을 때: 닿은 쪽이 한순간 밝아지고 갑옷에서 재와 조각이 튄다 */
function wounds(k,s,dt){const e=s.e,p=G(()=>player,null);S.wait-=dt;S.bits-=dt;if(e.hp<S.was-1e-6&&s.mode!=='dead'&&p&&S.wait<=0){const big=(S.was-e.hp)/Math.max(1,e.maxHp)>.008,d=Math.hypot(p.x-e.x,p.y-e.y)||1,x=e.x+(p.x-e.x)/d*.55,y=e.y+(p.y-e.y)/d*.55;S.wait=big?RULE.gap:.3;flash(x,y,big?.95:.34,S.D.hit,big?3.6:2.5);
  if(S.bits<=0){S.bits=.22;k.spray(x,1.25,y,s.D.C.ash,big?6:2,3,{leaf:true,s:.2});k.spray(x,1.1,y,s.D.C.stone,big?6:2,4.4,{s:.14});}}
 S.was=e.hp;if(p){S.ache-=dt;if(p.hp<S.mine-p.maxHp*.015&&s.mode!=='dead'&&S.ache<=0){S.ache=.5;flash(p.x,p.y,.4,[.95,.42,.62],2.6);}S.mine=p.hp;}}
function step(dt){const k=K(),s=k?.S,own=on&&!!s&&!!BOSSES[s.z]&&B().owns();if(!own){if(S)end();return;}if(S&&(S.room!==s.room||S.z!==s.z))end();if(!S)begin(k);S.time+=dt;
 const L=Array(7).fill(0);for(const q of k.things)if(q.kind==='crest'&&q.life===Infinity&&q.i>=0&&q.i<7)L[q.i]=1;for(let i=0;i<7;i++)S.lit[i]=L[i]>S.lit[i]?Math.min(L[i],S.lit[i]+dt*3.6):Math.max(L[i],S.lit[i]-dt*2.6);
 for(let i=S.flash.length-1;i>=0;i--)if((S.flash[i].age+=dt)>=RULE.flash)S.flash.splice(i,1);for(let i=fxs.length-1;i>=0;i--)if((fxs[i].t+=dt)>=fxs[i].f.dur)fxs.splice(i,1);
 beats(k,s);blows(k);wounds(k,s,dt);S.k=Math.min(1,S.k+dt*1.4);
 {/* 어둠 겹과 안개는 보스를 만난 뒤부터 쓰러짐이 끝날 때까지만 맡는다. 그 밖에는 지역의 것 그대로 */const up=s.mode!=='sleep'&&!(s.mode==='dead'&&(S.gone=(S.gone||0)+dt)>RULE.after);if(up!==S.up)veil(S.up=up);S.wake=up?Math.min(1,S.wake+dt*1.4):Math.max(0,S.wake-dt*1.4);}
 const p=G(()=>player,null)||s.e,C=k.seat(),q=S.view=describe({z:S.z,mode:s.mode,t:s.t,stage:s.stage,snapped:s.snapped,snap:s.snap,boss:{x:s.e.x,y:s.e.y,r:.6},hero:{x:p.x,y:p.y},swords:k.things.filter(q=>q.kind==='sword').map(q=>{const d=Math.hypot(C.x-q.x,C.y-q.y)||1;return{x:q.x+(C.x-q.x)/d*.75,y:q.y+(C.y-q.y)/d*.75,i:q.i};}),lit:S.lit,flash:S.flash,die:s.die,time:S.time,calm:calm(),low:low(),seat:[C.x,C.y]});
 const g=1-Math.exp(-dt*5);for(let i=0;i<3;i++)S.dim[i]+=(q.dim[i]-S.dim[i])*g;S.box=[C.x-RULE.span/2,C.y-RULE.span/2,1/RULE.span,1/RULE.span];
 const v=lead(s.e,p,s.mode,calm()),h=1-Math.exp(-dt*3.2);S.lead[0]+=(v[0]-S.lead[0])*h;S.lead[1]+=(v[1]-S.lead[1])*h;
 G(()=>LIT().stage(S.stage={map:X?.rt?.texture||null,box:S.box,dim:S.dim,k:S.k,max:RULE.max,at:(x,y)=>shade(x,y,S?.view.lights||[],[],S?.view.moon)}));}

// ── 그림 ──
const QUAD='varying vec2 vS;void main(){vS=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const SHADE_FS=`precision highp float;uniform vec4 uL[${RULE.lights}],uO[${RULE.occ}],uM,uAt;uniform vec3 uC[${RULE.lights}],uMC;uniform vec2 uN;varying vec2 vS;
void main(){vec2 p=uAt.xy+(vS-.5)*${RULE.span}.;vec3 o=vec3(0.);
for(int i=0;i<${RULE.lights};i++){if(float(i)>=uN.x)break;vec4 l=uL[i];vec2 D=p-l.xy;float d=length(D);if(d>=l.z)continue;float q=1.-d/l.z,f=q*q*(1.+d/l.z)*l.w,s=1.;D/=max(d,.01);
 for(int j=0;j<${RULE.occ};j++){if(float(j)>=uN.y)break;vec3 b=uO[j].xyz;vec2 v=b.xy-l.xy;float al=dot(v,D),pa=d-al;if(length(v)<b.z+.12||al<=0.||pa<=0.)continue;float pe=abs(v.x*D.y-v.y*D.x),so=.05+.22*pa/max(al,.5);s*=1.-.86*(1.-smoothstep(b.z*.45,b.z+so,pe))*smoothstep(0.,.3,pa);}o+=uC[i]*f*s;}
float m=1.;for(int j=0;j<${RULE.occ};j++){if(float(j)>=uN.y)break;vec3 b=uO[j].xyz;vec2 v=p-b.xy;float al=dot(v,uM.xy);if(al<=0.||al>=uM.z)continue;float pe=abs(v.x*uM.y-v.y*uM.x);m*=1.-.8*(1.-smoothstep(b.z*.6,b.z+.04+.05*al,pe))*(1.-smoothstep(uM.z*.55,uM.z,al))*smoothstep(0.,.12,al);}
o+=uMC*m*(1.-smoothstep(uAt.z,uAt.w,distance(p,uAt.xy)));gl_FragColor=vec4(sqrt(clamp(o/${RULE.max.toFixed(1)},0.,1.)),1.);}`;
/* 바닥: rg = 파인 결의 기울기, b = 홈까지의 가까움, a = 금까지의 가까움. 결이 잔잔한 곳은 물이 고여 빛을 되비춘다 */
const FLOOR_FS=`precision highp float;uniform sampler2D uMap,uStage;uniform float uT,uOpen,uDie,uRank,uFlash,uK,uGlow;uniform vec2 uWave;uniform vec4 uWho;uniform float uLit[7],uAll;uniform vec3 uSoul,uDim;varying vec2 vP;
vec3 li(vec2 p){vec3 s=texture2D(uStage,clamp(p/${RULE.span}.+.5,0.,1.)).rgb;return s*s*${RULE.max.toFixed(1)};}
void main(){float d=length(vP);vec4 m=texture2D(uMap,vP/18.+.5);vec2 n=m.xy*2.-1.;float see=smoothstep(uOpen+.6,uOpen-1.2,d+n.x*1.2)*smoothstep(8.8,6.2,d)*uK;if(see<.01)discard;
 vec3 L=min(li(vP),vec3(1.));vec2 c=vec2(vP.x+vP.y,vP.x-vP.y)*.70710678;float a=atan(c.y,-c.x),id=floor(a/.52+3.5),on=0.;for(int i=0;i<7;i++)if(abs(float(i)-id)<.5)on=uLit[i];float all=uAll;on=mix(all,on,smoothstep(1.3,1.7,d));
 float groove=smoothstep(.86,.97,m.b),near=m.b*m.b*m.b,crack=smoothstep(.86,.97,(m.a-.2)/.8),kn=pow(clamp((m.a-.2)/.8,0.,1.),3.);
 float slope=dot(n,vec2(-.62,-.78)),flat_=1.-smoothstep(.03,.24,length(n));
 vec3 R=min(li(vP-vec2(.95)+n*1.5),vec3(.8));vec3 spec=R*R*(.08+.34*flat_)+max(slope,0.)*(L*.50+uDim*.10);
 float run=.62+.38*sin(d*3.1+uT*3.4+id*1.7),amt=on*(run+uFlash*.8+.14*uRank)*uGlow;vec3 glow=uSoul*groove*amt*1.05+vec3(.62,.82,.9)*groove*amt*amt*.42+uSoul*near*on*.22*(1.-groove);
 glow+=uSoul*(crack*(.16+.34*uRank+uFlash)+kn*.05*uRank)*(1.-uDie)*smoothstep(7.,2.,d)*all;
 float who=max(smoothstep(1.5,.5,length(vP-uWho.xy)),smoothstep(1.2,.4,length(vP-uWho.zw)));glow*=1.-.55*who;
 if(uWave.y>.004){float wv=(d-uWave.x)/.42,w=exp(-wv*wv)*uWave.y*smoothstep(8.5,5.,d);glow+=uSoul*w*(.35+.5*max(slope,0.)+.4*near);}
 float dark=clamp(max(-slope,0.)*.85+groove*(.72-.4*on)+crack*.8+.10*flat_,0.,.86);gl_FragColor=vec4((spec+glow)*see,dark*see);}`;
const FX_VS='attribute vec4 iP,iQ,iR;uniform vec3 uR,uU,uF;varying vec2 vA,vB,vQ;varying vec4 vC;vec2 cell(float i,vec2 q){return vec2((mod(i,8.)+q.x)/8.,1.-(floor(i/8.)+1.-q.y)/4.);}void main(){vec2 q=position.xy+.5;vQ=q;vC=iR;vec2 u=vec2(iQ.w<0.?1.-q.x:q.x,q.y);vA=cell(iQ.x,u);vB=cell(iQ.y,u);/* 화면을 보는 판의 밑동이 바닥에 잘리지 않게 눈 쪽으로 당긴다(평행 투영이라 화면 자리는 그대로) */vec3 p=iP.xyz+uR*position.x*iP.w+uU*(q.y-iR.w)*iP.w+uF*2.4;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const FX_FS=`precision highp float;uniform sampler2D uMap;uniform vec4 uHero;varying vec2 vA,vB,vQ;varying vec4 vC;void main(){vec4 a=texture2D(uMap,vA),b=texture2D(uMap,vB);a.rgb*=a.a;b.rgb*=b.a;vec4 t=mix(a,b,vC.x)*vC.y;/* 앞 겹도 뒤 겹도 영웅 둘레는 비운다: 넷이 겹쳐도 몸이 보인다 */t*=mix(${RULE.hole.toFixed(2)},1.,smoothstep(.5,1.2,length((gl_FragCoord.xy-uHero.xy)/uHero.zw)));if(t.a<.012)discard;gl_FragColor=vec4(t.rgb,t.a*(1.-vC.z));}`;
const three=()=>G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);
function build(z){const r=three(),D=BOSSES[z];if(X||!D||!r?.scene||!r.T?.InstancedBufferGeometry||typeof document==='undefined')return;const T=r.T,dead=[],keep=o=>(dead.push(o),o),n=low()?RULE.sizeLow:RULE.size,V4=(k)=>Array.from({length:k},()=>new T.Vector4()),V3=k=>Array.from({length:k},()=>new T.Vector3());
 const load=(u,f)=>{const t=keep(new T.TextureLoader().load(u));f?.(t);X?.maps.push(t);return t;},rt=keep(new T.WebGLRenderTarget(n,n,{depthBuffer:false,stencilBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter,generateMipmaps:false}));
 X={T,r,z,dead,rt,warm:0,maps:[],meshes:[],v:new T.Vector3(),sz:new T.Vector2(),every:0};
 X.shade=new T.ShaderMaterial({vertexShader:QUAD,fragmentShader:SHADE_FS,uniforms:{uL:{value:V4(RULE.lights)},uC:{value:V3(RULE.lights)},uO:{value:V4(RULE.occ)},uN:{value:new T.Vector2()},uM:{value:new T.Vector4()},uMC:{value:new T.Vector3()},uAt:{value:new T.Vector4()}},depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});dead.push(X.shade);
 X.quad=new T.Mesh(keep(new T.PlaneGeometry(2,2)),X.shade);X.quad.frustumCulled=false;X.own=new T.Scene();X.own.add(X.quad);X.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const mesh=(g,m,order,name)=>{const q=new T.Mesh(keep(g),keep(m));q.name='r3770-'+name;q.frustumCulled=false;q.layers.set(3);q.renderOrder=order;q.userData.r1055Skip=true;q.userData.r451=true;q.visible=false;r.scene.add(q);X.meshes.push(q);return q;},blend={transparent:true,depthWrite:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
 /* 빛나는 자리(반지름 8.8)만 덮는 둥근 판: 네 귀퉁이를 헛되이 셈하지 않는다 */const pg=new T.CircleGeometry(8.85,40);pg.rotateX(-Math.PI/2);X.floor=mesh(pg,new T.ShaderMaterial({vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FLOOR_FS,uniforms:{uMap:{value:load(D.floor,t=>{t.anisotropy=4;t.flipY=false;})},uStage:{value:rt.texture},uT:{value:0},uOpen:{value:0},uDie:{value:0},uRank:{value:0},uFlash:{value:0},uGlow:{value:1},uK:{value:0},uWave:{value:new T.Vector2(9,0)},uWho:{value:new T.Vector4(99,99,99,99)},uLit:{value:Array(7).fill(0)},uAll:{value:0},uSoul:{value:new T.Vector3(...D.soul)},uDim:{value:new T.Vector3()}},depthTest:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,...blend}),-89000,'floor');
 const map=load('assets/r3770/fx.webp',t=>{t.generateMipmaps=false;t.minFilter=T.LinearFilter;}),u={uMap:{value:map},uR:{value:new T.Vector3()},uU:{value:new T.Vector3()},uF:{value:new T.Vector3()},uHero:{value:new T.Vector4(0,0,1,1)}};X.u=u;
 X.fx=[0,1].map(f=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setIndex([0,1,2,2,1,3]);for(const k of['iP','iQ','iR']){const a=new T.InstancedBufferAttribute(new Float32Array(RULE.fx*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);}g.instanceCount=0;return mesh(g,new T.ShaderMaterial({vertexShader:FX_VS,fragmentShader:FX_FS,uniforms:{...u},side:T.DoubleSide,depthTest:true,...blend}),f?88020:-87985,'fx-'+f);});}
function drop(){if(!X)return;hide(false);rest(0);for(const m of X.meshes)m.removeFromParent();for(const d of X.dead)G(()=>d.dispose());X=null;}
/* 옛 바닥 셈은 우리 바닥이 서 있는 동안만 쉰다 */let hid=null;function hide(v){const r=X?.r;if(v){const m=r.scene.getObjectByName('r2951-ground');if(m&&m!==hid){hide(false);hid=m;m.userData.r3770=m.layers.mask;}if(hid)hid.layers.mask=0;}else if(hid){hid.layers.mask=hid.userData.r3770??8;hid=null;}}
/* 맵 전체에 까는 옛 얼룩 겹(R1740)은 화면을 통째로 여러 번 다시 칠한다. 새 바닥 빛 밑에서는 거의 안 보이므로 어두운 등장 동안 옅어졌다가 싸움이 끝나면 옛 값으로 돌아온다. 문양과 작은 얼룩은 그대로 */
const wide=(w,d)=>Math.min(w,d)>40,fog=n=>/^r300-fog-\d+$/.test(n||'');let grime=null;
/* 빛 그림은 두 장면에 한 번이면 충분하다. 번쩍이는 순간과 켜지는 동안만 매번 */const nap=i=>i%12===0;/* 자는 동안(보스를 만나기 전)은 빛이 거의 안 변한다 */const due=(k,n,flash,lite)=>n%2===0||!lite&&(flash||k<1);
/* 바닥 겹의 몫: 맵 전체의 바닥결은 바탕으로 또렷이 남기고, 그 바탕에 가려 안 보이는 밑바닥과 그 위의 넓은 얼룩·안개는 쉰다 */
const role=(n,w,d,o)=>fog(n)?'rest':n==='r204-ground'?'ground':n==='r1740-decal'&&wide(w,d)?o<=-24?'base':'rest':null;
function rest(k,r){if(k<=0){if(grime)for(const [m] of grime){const [a,l]=m.userData.r3770Was;if(a!==null)m.material.opacity=a;m.layers.mask=l;}grime=null;return;}
 if(!grime){grime=[];const b=new r.T.Box3();r.scene.traverse(m=>{const n=m.name;if(!m.material||n!=='r1740-decal'&&n!=='r204-ground'&&!fog(n))return;const decal=n==='r1740-decal';if(decal){if(!m.visible||!m.material.map)return;b.setFromObject(m);}const w=role(n,decal?b.max.x-b.min.x:0,decal?b.max.z-b.min.z:0,m.renderOrder);if(w){m.userData.r3770Was=[decal?m.material.opacity:null,m.layers.mask];grime.push([m,w]);}});if(!grime.some(q=>q[1]==='base'))grime=grime.filter(q=>q[1]!=='ground');}
 for(const [m,w] of grime){const [a,l]=m.userData.r3770Was;if(a!==null)m.material.opacity=w==='base'?mix(a,1,k):a*(1-k);if(w!=='base')m.layers.mask=k>=1?0:l;}}
/* 처음 쓰는 셈(셰이더)과 그림을 보스를 만나기 전에 한 가지씩 미리 올려 둔다. 등장 순간에 한꺼번에 올리면 화면이 멈칫한다. 크기 0 으로 그리므로 보이는 것은 없다 */
const want=()=>on&&G(()=>B().inspect().on!==false,false)&&G(()=>room.id===zone&&!!BOSSES[zone],false)?zone:null;
const g0=m=>{m.geometry.attributes.iP.array.fill(0);m.geometry.attributes.iP.needsUpdate=true;m.geometry.instanceCount=1;m.visible=true;};
function warm(r){const z=want();if(X&&(X.z!==z||X.r!==r))drop();if(!z)return;if(!X){build(z);return;}for(const m of X.meshes)m.visible=false;if(X.warm>=4||!X.maps.every(t=>t.image?.complete!==false&&t.image?.width>0))return;const i=X.warm++;
 if(i===3){const gl=r.renderer,was=gl.getRenderTarget();try{gl.setRenderTarget(X.rt);gl.render(X.own,X.cam);}finally{gl.setRenderTarget(was);}return;}
 const m=X.meshes[i];if(m.parent!==r.scene)r.scene.add(m);m.visible=true;if(i)m.geometry.instanceCount=1;else m.material.uniforms.uOpen.value=0;}
function paint(r){if(!S){warm(r);return;}if(X&&(X.z!==S.z||X.r!==r))drop();if(!X)build(S.z);if(!X||!S.view)return;const s=K()?.S,p=G(()=>player,null);if(!s||!p)return;for(const m of X.meshes)if(m.parent!==r.scene)r.scene.add(m);hide(true);rest(S.wake,r);const gl=r.renderer,q=S.view,C=K().seat();
 if(s.mode==='sleep'&&S.k>=1?nap(X.naps=(X.naps||0)+1):due(S.k,X.every=(X.every+1)%2,S.flash.length>0,low())){const u=X.shade.uniforms;q.lights.forEach((l,i)=>{u.uL.value[i].set(l.x,l.y,l.r,l.k);u.uC.value[i].set(...l.c);});q.occ.forEach((o,i)=>u.uO.value[i].set(o.x,o.y,o.r,0));u.uN.value.set(q.lights.length,q.occ.length);u.uM.value.set(q.moon.d[0],q.moon.d[1],q.moon.len,0);u.uMC.value.set(...q.moon.c);u.uAt.value.set(C.x,C.y,q.moon.pool[0],q.moon.pool[1]);
  const was=gl.getRenderTarget(),clear=gl.autoClear;gl.autoClear=false;try{gl.setRenderTarget(X.rt);gl.render(X.own,X.cam);stats.maps++;}finally{gl.setRenderTarget(was);gl.autoClear=clear;}}
 {const u=X.floor.material.uniforms;X.floor.visible=s.open>.2;X.floor.position.set(C.x,.03+G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.lift(),0),C.y);u.uT.value=S.time%1000;u.uOpen.value=Math.max(s.open,5.6)*Math.min(1,s.open/3);u.uLit.value=S.lit;u.uAll.value=S.lit.reduce((a,b)=>a+b,0)/7;u.uDie.value=s.die;u.uRank.value=s.stage;u.uFlash.value=calm()?0:s.flash*.6;u.uK.value=S.k;S.glow+=(glow(s.mode,Math.max(s.flash,...S.flash.map(f=>f.k*(1-f.age/RULE.flash))))-S.glow)*.35;u.uGlow.value=S.glow;u.uWave.value.set(s.wave[0],s.wave[1]);u.uWho.value.set(s.e.x-C.x,s.e.y-C.y,p.x-C.x,p.y-C.y);u.uDim.value.set(...S.dim);}
 const c=r.camera,V=X.v,u=X.u,n=[0,0];u.uR.value.set(1,0,0).applyQuaternion(c.quaternion);u.uU.value.set(0,1,0).applyQuaternion(c.quaternion);u.uF.value.set(0,0,1).applyQuaternion(c.quaternion);if(fxs.length){c.updateMatrixWorld();const sz=gl.getDrawingBufferSize(X.sz),a=V.set(p.x,.9,p.y).project(c),hx=a.x,hy=a.y,un=Math.abs(V.set(p.x,1.9,p.y).project(c).y-hy)*sz.y/2;u.uHero.value.set((hx+1)/2*sz.x,(hy+1)/2*sz.y,un*1.25,un*1.9);}
 const put=(a,i,x,y,z,w)=>{const o=i*4,q=a.array;q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=w;};
 for(const f of fxs){const k=frame(f.f,f.t);if(k<0)continue;const j=f.front?1:0,i=n[j]++,g=X.fx[j].geometry.attributes,v=f.t/f.f.dur*f.f.n;put(g.iP,i,f.x,f.h,f.y,f.s);put(g.iQ,i,k,Math.min(k+1,f.f.at+f.f.n-1),0,f.flip);put(g.iR,i,v-Math.floor(v),f.a*f.f.a,f.f.add,f.f.foot);}
 for(const j of[0,1]){const m=X.fx[j];m.geometry.instanceCount=n[j];m.visible=n[j]>0;/* 만나기 전에 크기 0 으로 한 번 그려 셈과 그림을 미리 올려 둔다 */if(!n[j]&&s.mode==='sleep'&&X.warm===j&&X.maps.every(t=>t.image?.width>0)){X.warm=j+1;g0(m);}if(n[j])for(const k of['iP','iQ','iR'])m.geometry.attributes[k].needsUpdate=true;}
 if(S.stage)S.stage.map=X.rt.texture;}

// ── 엔진에 잇기 ──
const like=(w,b)=>{for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}return w;},drawn=new WeakSet();
function wrapRender(){const r=three();if(!r||drawn.has(r)||typeof r.render!=='function')return;drawn.add(r);const b=r.render;r.render=like(function(...a){if(S||X||want())try{paint(this);}catch(e){fail(e);}return b.apply(this,a);},b);}
function install(){if(installed||typeof tick!=='function'||!B())return installed;installed=true;dress();
 {const b=tick;tick=like(function(dt,...a){const r=b.call(this,dt,...a);try{step(Math.min(.1,Math.max(0,+dt||0)));wrapRender();}catch(e){fail(e);}return r;},b);}
 if(typeof cameraTick==='function'){const b=cameraTick;cameraTick=like(function(...a){const p=G(()=>player,null),v=S?.lead;if(!p||!v||Math.hypot(v[0],v[1])<.004||G(()=>!!(modal||loading),false))return b.apply(this,a);const x=p.x,y=p.y;p.x=x+v[0];p.y=y+v[1];try{return b.apply(this,a);}finally{p.x=x;p.y=y;}},b);}
 if(typeof showSettings==='function'){const b=showSettings;showSettings=like(function(...a){const r=b.apply(this,a);G(()=>{const g=document.querySelector('#panel .settings')||document.querySelector('.settings');if(g&&!document.getElementById('r3770Set')){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id='r3770Set';c.checked=on;c.onchange=()=>set(c.checked);l.appendChild(c);l.appendChild(document.createTextNode(' 보스전 빛과 그림자(시험)'));g.appendChild(l);}});return r;},b);}
 return true;}
function set(v){on=typeof v==='object'?v?.on!==false:!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&S)end();dress();return on;}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_BOSS_LIGHT_R3770__=Object.freeze({revision:REV,storageKey:KEY,pure:Object.freeze({RULE,FX,BOSSES,fall,enc,dec,shade,describe,frame,lead,wide,fog,due,nap,role,glow,vary}),install,set,burst,
 inspect:()=>({revision:REV,on,warm:want(),warmed:X?.warm??0,installed,active:!!S,awake:S?.wake||0,zone:S?.z||null,mode:S?.mode||null,lit:S?S.lit.reduce((a,b)=>a+b,0):0,k:S?.k||0,dim:S?[...S.dim]:null,lights:S?.view?.lights.length||0,occ:S?.view?.occ.length||0,fx:fxs.length,flash:S?.flash.length||0,meshes:X?X.meshes.length:0,stats:{...stats},lastError})});
})();
