// R2530 — 자아 회복도 전용 성장 화면. 사용자 2026-12-25 "자아정화도? 그시스템은 ui를 아예따로만들어서 성장하는 느낌이 나게하고".
//  · 회복도 1% = 깨진 내 초상의 조각 하나. 지금 영웅의 초상(R1770)이 100조각으로 깨져 먹빛 머리카락에 잠겨 있고, 조각을 되찾을 때마다 제자리에 금빛으로 이어 붙는다.
//    바깥 윤곽 → 몸 → 얼굴 둘레 → 눈 → 심장 차례로 돌아온다. 단계 여섯(0·10·40·70·90·100)마다 이름·빛·정본 문장이 달라진다(문장은 정본에 있는 그대로).
//  · 화면을 열면 지난번 본 값에서부터 새로 얻은 조각이 하나씩 날아와 붙고, 숫자와 최종 피해 막대가 함께 자란다. 지난 단계를 누르면 그때의 나를 다시 본다.
//  · 전투에서 조각을 얻으면(R2100 의 알림 'r2100:self') 게임을 멈추지 않는 작은 초상이 잠깐 떠서 조각이 맞춰진다. 잇달아 얻은 것은 한 번으로 모은다.
//  · 여는 곳: 메뉴의 '자아 회복도', 전투 화면의 회복도 숫자. 새 키는 없다. 회복도 값·드랍·피해 계산은 R2100 그대로이고 여기서는 읽기만 한다.
//  · 그리기는 화면이 열려 있거나 연출이 떠 있을 때만 하고, 가만히 있을 때는 1초에 24장까지만 그린다.
//  끄기: localStorage storyworld.r2530.growth.prefs {"on":false}. 점검 window.__STORYWORLD_SELF_GROWTH_R2530__.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SELF_GROWTH_R2530__)return;
const REV='R2530-self-growth-1',KEY='storyworld.r2530.growth',PREF=KEY+'.prefs',D=document,F=Object.freeze,$=id=>D.getElementById(id);
const G=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}};
const stats={opened:0,moments:0,merged:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const SELF=()=>window.__STORYWORLD_SELF_RECOVERY_R2100__,GATE=()=>window.__STORYWORLD_HERO_GATE_R1770__;
const A93='./assets/r2293/',HAIR='assets/r2530/hair.webp',ABSORB='./assets/r2100/self-absorb10.webp',ICON='./assets/r2100/self-shard-icon.webp';
const U=p=>G(()=>urlFor(p),p);

// ── 규칙(순수 함수) ──
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),pct=v=>typeof v==='number'&&v>0?Math.min(100,v):0,r2=v=>Math.round(v*100)/100;
const mult=p=>1+pct(p)/100,show=v=>String(Math.floor(v*10+1e-6)/10),times=p=>'×'+String(Math.round(mult(p)*1000)/1000);
function filled(p){const v=Math.round(pct(p)*100)/100,full=Math.floor(v+1e-9);return {full,part:full>=100?0:clamp(r2(v-full),0,.99)};}
const STAGES=F([
 F({at:0,name:'흩어진 자아',line:'기억이 거의 남아 있지 않았다.'}),
 F({at:10,name:'돌아온 윤곽',line:'그러나 어느 것도 내 이름과는 거리가 멀었다.'}),
 F({at:40,name:'이어진 몸',line:'내 자아는 아직 부서지지 않고 남아 있었다.'}),
 F({at:70,name:'걷히는 어둠',line:'묶여 있던 자아들이 하나둘 제 본래의 이름을 되찾아 가고 있었다.'}),
 F({at:90,name:'돌아온 얼굴',line:'나는 바닥에 두 발을 단단히 디뎌 몸을 세웠다.'}),
 F({at:100,name:'온전한 자아',line:'자아를 잃지 않은 유일한 EGO, 그것이 바로 나였다.'})]);
const stageOf=p=>{const v=pct(p)+1e-9;let i=0;for(let k=1;k<STAGES.length;k++)if(v>=STAGES[k].at)i=k;return i;};
// 초상 자리: 가로 1, 세로 1.147. 얼굴(fx,fy)도 가로 길이를 1 로 잰 값이다.
const BOX=F({w:1,h:1.147}),heart=(fx,fy)=>[clamp(fx,.2,.8),Math.min(BOX.h-.2,fy+.36)];
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
const hash=(x,y)=>{const n=Math.sin(x*12743.17+y*31337.71)*43758.5453;return n-Math.floor(n);};
// 깨진 조각 100개: 얼굴 가까이는 잘고 가장자리는 크다. 이웃한 두 조각은 같은 금을 나눠 가져 빈틈이 없다.
function shards(fx,fy){const R=rng(2530),N=100,P=[],grain=(x,y)=>.62+.6*Math.min(1,Math.hypot(x-fx,y-fy)/.6);
 for(let i=0;i<N;i++){let best=null,bs=-1;for(let k=0;k<26;k++){const x=.02+R()*.96,y=.02+R()*(BOX.h-.04);let m=Math.min(x,1-x,y,BOX.h-y)*1.7+.02;for(const q of P){const d=Math.hypot(q[0]-x,q[1]-y);if(d<m)m=d;}m/=grain(x,y);if(m>bs){bs=m;best=[x,y];}}P.push(best);}
 const cells=P.map((p,i)=>{let poly=[[0,0],[1,0],[1,BOX.h],[0,BOX.h]];
  for(let j=0;j<N&&poly.length;j++){if(j===i)continue;const q=P[j],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],side=v=>(v[0]-mx)*nx+(v[1]-my)*ny,out=[];
   for(let a=0;a<poly.length;a++){const u=poly[a],v=poly[(a+1)%poly.length],su=side(u),sv=side(v);if(su<=0)out.push(u);if(su<0&&sv>0||su>0&&sv<0){const t=su/(su-sv);out.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}}poly=out;}
  return poly;});
 const rim=(a,b)=>[0,1].some(k=>[0,k?BOX.h:1].some(e=>Math.abs(a[k]-e)<1e-9&&Math.abs(b[k]-e)<1e-9));
 const torn=poly=>{const out=[];poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);out.push(a);if(L<.035||rim(a,b))return;
   const fwd=a[0]<b[0]||a[0]===b[0]&&a[1]<b[1],s=fwd?a:b,e=fwd?b:a,k=Math.round((s[0]+e[0])*5e3),h=Math.round((s[1]+e[1])*5e3),px=-(e[1]-s[1]),py=e[0]-s[0],pts=[.34,.68].map((t,n)=>{const o=(hash(k+n*7,h)-.5)*.17,w=t+(hash(h,k+n*3)-.5)*.14;return [s[0]+(e[0]-s[0])*w+px*o,s[1]+(e[1]-s[1])*w+py*o];});
   out.push(...(fwd?pts:pts.reverse()));});return out;};
 const S=cells.map((c,i)=>({poly:torn(c),x:P[i][0],y:P[i][1],rank:-1})),[hx,hy]=heart(fx,fy);
 // 돌아오는 차례: 심장 열(90~99) · 눈 여덟(82~89) · 바깥 윤곽 열(0~9) · 얼굴 둘레 마흔둘(40~81) · 나머지 몸 서른(10~39)
 const take=(n,from,key)=>{const l=S.filter(s=>s.rank<0).sort((a,b)=>key(b)-key(a)).slice(0,n);l.forEach((s,i)=>{s.rank=from+i;});};
 const near=(s,x,y)=>Math.hypot(s.x-x,s.y-y),inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;};
 const eye=S.filter(s=>true).sort((a,b)=>(inside(b.poly,fx,fy)-inside(a.poly,fx,fy))||near(a,fx,fy)-near(b,fx,fy)).slice(0,8);eye.reverse().forEach((s,i)=>{s.rank=82+i;});
 const core=S.filter(s=>s.rank<0).sort((a,b)=>(inside(b.poly,hx,hy)-inside(a.poly,hx,hy))||near(a,hx,hy)-near(b,hx,hy)).slice(0,10);core.reverse().forEach((s,i)=>{s.rank=90+i;});
 take(10,0,s=>near(s,hx,hy)+(s.x<.12||s.x>.88?.25:0));take(30,10,s=>s.y*1.4-Math.abs(s.x-hx)*.5);take(42,40,s=>near(s,fx,fy));
 return S.sort((a,b)=>a.rank-b.rank);}

// ── 기록 ──
function cleanLog(l){return (Array.isArray(l)?l:[]).filter(x=>x&&typeof x==='object'&&typeof x.name==='string'&&Number.isFinite(x.gain)).slice(0,30).map(x=>({name:x.name.slice(0,40),where:String(x.where||'').slice(0,40),gain:r2(x.gain),to:pct(x.to)}));}
const raw=G(()=>JSON.parse(localStorage.getItem(KEY)||'null'),null)||{};
let S={seen:pct(raw.seen),log:cleanLog(raw.log)},prefs={on:G(()=>JSON.parse(localStorage.getItem(PREF)||'null').on,true)!==false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(_){/* 저장 공간이 막히면 이 판 동안만 */}};
const cheat=()=>G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false),value=()=>pct(G(()=>SELF().value(),0));
const usable=()=>prefs.on&&!!SELF()&&G(()=>SELF().inspect().prefs.on,true)&&!G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion:reduce)').matches,false);

// ── 초상 ──
function heroId(){if(G(()=>window.__STORYWORLD_PERSONA_HERO_R1113__.formActive(),false))return 'persona';if(G(()=>window.__STORYWORLD_EGO_SOVEREIGN_R1046__.formActive(),false))return 'ego';return G(()=>player.hero,'')||'hwando';}
const images=new Map();function image(src){let e=images.get(src);if(!e){const i=new Image();e=new Promise((y,n)=>{i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(()=>y(i),()=>y(i));i.onerror=()=>{images.delete(src);n(Error('그림 없음 '+src));};});i.src=src;images.set(src,e);}return e;}
const path=poly=>{const p=new Path2D();poly.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;};
const boxOf=poly=>{let a=9,b=9,c=-9,d=-9;for(const [x,y] of poly){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}return [a,b,c-a,d-b];};
const sheet=(w,h)=>{const c=D.createElement('canvas');c.width=w;c.height=h;return c;};
// 한 영웅의 초상을 한 크기로 준비한다: 되찾은 빛깔 한 장, 잃은 빛깔(잿빛 + 머리카락) 한 장
async function portrait(id,w){const pic=await image(U(G(()=>GATE().art(id),'assets/r1770/art-hwando.webp'))),hair=await image(U(HAIR)).catch(()=>null),t=G(()=>GATE().table[id],{})||{},ratio=pic.naturalHeight/pic.naturalWidth,fx=t.fx||.5,fy=(t.fy||.22)*ratio,h=Math.round(w*BOX.h),lit=sheet(w,h),ash=sheet(w,h);
 let c=lit.getContext('2d');c.drawImage(pic,0,0,w,w*ratio);
 c=ash.getContext('2d');c.filter='grayscale(.92) brightness(.38) contrast(1.12)';c.drawImage(lit,0,0);c.filter='none';c.globalCompositeOperation='multiply';c.fillStyle='#a9b4c4';c.fillRect(0,0,w,h);
 // 얼굴 자리는 먹으로 메운다 — 얼굴 없는 나
 c.globalCompositeOperation='source-over';const g=c.createRadialGradient(fx*w,fy*w,w*.015,fx*w,fy*w,w*.17);g.addColorStop(0,'rgba(5,5,7,.97)');g.addColorStop(.55,'rgba(6,6,8,.86)');g.addColorStop(1,'rgba(7,7,9,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
 if(hair){c.globalAlpha=.6;const k=w*.86;c.drawImage(hair,fx*w-k/2,(fy-.21)*w,k,k*hair.naturalHeight/hair.naturalWidth);c.globalAlpha=1;}
 const list=shards(fx,fy).map(s=>{const a=Math.atan2(s.y-fy,s.x-fx),far=Math.hypot(s.x-fx,s.y-fy),q=hash(s.x,s.y);return {...s,path:path(s.poly),box:boxOf(s.poly),dx:Math.cos(a)*(.004+.012*q),dy:Math.sin(a)*(.004+.012*q),rot:(hash(s.y,s.x)-.5)*.11*(far<.2?1.6:1),ph:q*6.28};});
 return {id,w,h,lit,ash,list,fx,fy};}
// 한 장 그리기. got = 되찾은 양(0~100), t = 초, fly = 날아오는 조각 [{rank,k,to}], flash = 막 붙은 조각 [{rank,k}]
function paint(cv,P,got,t,fly=[],flash=[],spark=null,cam=null){const c=cv.getContext('2d'),{w,h,list}=P,{full,part}=filled(got),lost=1-full/100;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);if(cam)c.setTransform(w*cam[2],0,0,w*cam[2],w*(.5-cam[0]*cam[2]),h/2-cam[1]*cam[2]*w);else c.setTransform(w,0,0,w,0,0);const piece=(img,s)=>{const [x,y,bw,bh]=s.box,m=.01,X=Math.max(0,x-m),Y=Math.max(0,y-m),W=Math.min(1,x+bw+m)-X,H=Math.min(BOX.h,y+bh+m)-Y;c.drawImage(img,X*w,Y*w,W*w,H*w,X,Y,W,H);};
 const lw=Math.max(1/w,.0016);
 for(const s of list){if(s.rank<full)continue;const sway=t?Math.sin(t*.7+s.ph):0,open=.35+.65*lost;c.save();c.translate(s.x+s.dx*open*(1+.35*sway),s.y+s.dy*open*(1+.35*sway)+.0016*sway);c.rotate(s.rot*open*(1+.25*sway));c.scale(.968,.968);c.translate(-s.x,-s.y);c.save();c.clip(s.path);c.globalAlpha=.6+.4*Math.sqrt(got/100);/* 되찾을수록 어둠 속의 나도 조금씩 또렷해진다 */piece(P.ash,s);
   if(s.rank===full&&part>0){c.globalAlpha=part*.8;piece(P.lit,s);}c.restore();c.lineWidth=lw;c.strokeStyle=s.rank===full&&part>0?'rgba(240,200,120,.75)':'rgba(172,164,150,.2)';c.stroke(s.path);c.restore();}
 if(full>0){const all=new Path2D();for(let i=0;i<full;i++)all.addPath(list[i].path);c.save();c.lineJoin='round';c.lineWidth=.012;c.strokeStyle='rgba(4,3,5,.85)';if(full<100)c.stroke(all);c.clip(all);c.drawImage(P.lit,0,0,1,BOX.h);if(full<100){/* 어두운 가장자리 조각도 되찾은 것이 보이게 따뜻한 빛을 얹는다. 온전해지면 사라진다 */c.globalCompositeOperation='lighter';c.fillStyle='rgba(118,78,30,'+(.62*lost).toFixed(3)+')';c.fillRect(0,0,1,BOX.h);}c.restore();
  if(full<100){c.save();c.lineJoin='round';c.globalCompositeOperation='lighter';c.lineWidth=lw*4;c.strokeStyle='rgba(214,150,54,'+(.16*(.3+.7*lost)).toFixed(3)+')';c.stroke(all);c.lineWidth=lw*1.2;c.strokeStyle='rgba(255,214,132,'+(.62*(.3+.7*lost)).toFixed(3)+')';c.stroke(all);c.restore();}}
 for(const f of flash){const s=list[f.rank];if(!s)continue;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-f.k)**2*.85;c.fillStyle='#ffd98c';c.fill(s.path);c.lineWidth=lw*3;c.strokeStyle='#fff0c4';c.stroke(s.path);c.restore();
  if(spark&&f.big){const n=Math.min(9,Math.floor(f.k*10)),z=.34;c.save();c.globalAlpha=.8;c.globalCompositeOperation='lighter';c.drawImage(spark,n*192,0,192,192,s.x-z/2,s.y-z/2,z,z);c.restore();}}
 for(const f of fly){const s=list[f.rank];if(!s)continue;const e=1-(1-f.k)**3,far=1-e,a=s.ph,x=s.x+far*(.62+.25*Math.cos(a)),y=s.y+far*(.1+.42*Math.sin(a))-Math.sin(Math.PI*e)*.06;c.save();c.translate(x,y);c.rotate(far*(a-3.1)*.8);const z=1+far*1.1;c.scale(z,z);c.translate(-s.x,-s.y);c.globalAlpha=Math.min(1,f.k*4);c.save();c.clip(s.path);piece(P.lit,s);c.globalCompositeOperation='lighter';c.globalAlpha*=.25+.35*far;c.fillStyle='#ffcf7a';c.fill(s.path);c.restore();c.lineWidth=lw*1.6;c.strokeStyle='#ffe2a0';c.stroke(s.path);c.restore();}}

// ── 조각이 돌아오는 흐름: a → b. 조각마다 떠나는 때가 다르고, 닿으면 그만큼 값이 오른다 ──
const FLY=.72,GLOW=.55;
function flow(a,b,span){const first=Math.floor(a+1e-9),last=Math.min(99,Math.ceil(b-1e-9)-1),n=Math.max(0,last-first+1),gap=n>1?Math.min(.42,span/(n-1)):0,end=n?(n-1)*gap+FLY:0;
 return {n,end:end+GLOW,at(t){const fly=[],flash=[];let got=a;for(let i=0;i<n;i++){const rank=first+i,k=(t-i*gap)/FLY;if(k>=1){got=Math.min(b,rank+1);const g=(t-i*gap-FLY)/GLOW;if(g<1)flash.push({rank,k:g,big:n<=8});}else if(k>0)fly.push({rank,k});}return {got:t>=end?b:got,fly,flash};}};}

// ── 소리: 있는 효과음(R1212 풍경 소리)을 작게 ──
function chime(i,last){try{if(!settings.sound||!(settings.volume>0)||!audioContext||D.hidden)return;window.__STORYWORLD_SYNTH_SFX_R1212__.play(last?'amb_bell':'amb_chime',audioContext,masterGain,undefined,{gain:settings.volume*(last?.5:.34),rate:last?.9:Math.min(1.5,1+i*.06)});}catch(_){}}

// ── 전용 화면 ──
const NN=':not(#_a):not(#_b):not(#_c):not(#_d)',P0='#panel.r2530'+NN,SER='"Nanum Myeongjo","Noto Serif KR",AppleMyungjo,Batang,serif',BR='"SWCraft",'+SER;
const u=n=>`calc(var(--u)*${n})`;
function css(){if($('r2530Css'))return;const r=[],imp=d=>d.split(';').filter(Boolean).map(x=>x.endsWith('~')?x.slice(0,-1):x+'!important').join(';'),a=(s,d,q)=>{const t=s.split('§').join(P0)+'{'+imp(d)+'}';r.push(q?q+'{'+t+'}':t);},raw=x=>r.push(x);
 const LOW='@media (max-height:520px)',TALL='@media (max-aspect-ratio:1/1)';
 raw(`@font-face{font-family:"SWCraft";src:url("${A93}brush.woff2") format("woff2");font-display:swap}`);
 a('§','--u:min(calc(100vw/1280),calc(100vh/720));position:fixed;inset:0;width:100%;max-width:none;height:100%;min-height:0;max-height:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;transform:none;zoom:1;overflow:hidden;display:block;isolation:isolate;color:#efe4d0;background:#08070a');
 a('§::before,§::after','display:none');a('§ *','-webkit-text-fill-color:currentColor;box-sizing:border-box');a('§>*:not(.r2530Self)','display:none');
 a('§ .r2530Self','position:absolute;inset:0;overflow:hidden;background:none;margin:0;padding:0;border:0;font-family:'+SER);
 // 뒤: 차가운 어둠 → 되찾을수록 따뜻한 새벽빛
 a('§ .bg','position:absolute;inset:0;background:radial-gradient(60% 90% at 25% 42%,#1b222c 0,#0d0f14 52%,#08070a 100%)');
 a('§ .bg::after','content:"";position:absolute;inset:0;background:radial-gradient(54% 84% at 25% 40%,#8a5a1c 0,#3b2610 40%,#0a0808 86%);opacity:calc(var(--w)*.95)');
 a('§ .face','position:absolute;left:max(1.5vw,env(safe-area-inset-left));top:0;height:100%;width:calc(100vh/1.147);-webkit-mask:linear-gradient(90deg,#0000 0,#000 15%,#000 80%,#0000 100%),linear-gradient(#0000 0,#000 5%,#000 80%,#0000 100%);-webkit-mask-composite:source-in;mask-composite:intersect');
 a('§ .face canvas','display:block;width:100%;height:100%');
 a('§ .face .bloom','position:absolute;inset:0;opacity:0~;background:radial-gradient(46% 50% at 48% 40%,#ffe9b8 0,#e0a040 34%,#0000 74%);mix-blend-mode:screen;pointer-events:none');
 a('§ .col','position:absolute;left:calc(100vh/1.147 + 1vw);right:'+u(54)+';top:0;bottom:0;padding:'+u(30)+' 0 '+u(22)+';display:flex;flex-direction:column;margin:0;background:none;border:0');
 a('§ h2','position:static;display:flex;align-items:center;gap:'+u(10)+';margin:0;padding:0;font:400 max(25px,'+u(36)+')/1.15 '+BR+';letter-spacing:.01em;color:#f1e8d3;background:none;border:0;min-height:0');a('§ h2::before','content:none');
 a('§ h2::after','content:"";display:block;position:static;flex:none;width:'+u(25)+';height:'+u(25)+';margin:0;background:url("'+A93+'seal.webp") center/contain no-repeat;border:0;opacity:1');
 a('§ .close','position:absolute;top:'+u(24)+';right:max('+u(38)+',env(safe-area-inset-right));z-index:5;float:none;min-width:58px;min-height:44px;margin:0;padding:4px 8px;font:400 max(22px,'+u(27)+')/1.2 '+BR+';color:#f1e8d3;background:none;border:0;border-bottom:2px solid #a83224;border-radius:0;box-shadow:none;cursor:pointer');
 a('§ .close:is(:hover,:focus-visible)','color:#ffd98c;border-bottom-color:#ffd98c');
 // 큰 숫자
 a('§ .num','display:flex;align-items:baseline;margin:'+u(6)+' 0 0;font:400 '+u(158)+'/.86 '+BR+';color:color-mix(in srgb,#ffd98c calc(var(--w)*70% + 12%),#e9e2d6);letter-spacing:-.01em;text-shadow:0 0 '+u(38)+' rgba(255,190,90,calc(.1 + var(--w)*.35));transform-origin:0 70%');
 a('§ .num b','font:inherit;color:inherit');a('§ .num i','font:400 '+u(64)+'/1 '+BR+';margin-left:'+u(8)+';color:inherit;opacity:.8');a('§ .num u','margin-left:'+u(20)+';font:700 max(14px,'+u(19)+')/1 '+SER+';text-decoration:none;color:#ffd98c;letter-spacing:0');a('§ .num u:empty','display:none');
 a('§ .stage','margin:'+u(10)+' 0 0;font:400 max(24px,'+u(42)+')/1.1 '+BR+';color:#ffe3a6');
 a('§ .line','margin:'+u(5)+' 0 0;font:400 max(13px,'+u(16.5)+')/1.5 '+SER+';color:#d6cab2;word-break:keep-all;max-width:none');
 // 최종 피해
 a('§ .power','margin:'+u(17)+' 0 0;padding:'+u(13)+' 0 0;border:0 solid #0000;border-top:1px solid;border-image:linear-gradient(90deg,#cbb88f99,#cbb88f1f 70%,#0000) 1;background:none');
 a('§ .power .h','display:flex;align-items:baseline;justify-content:space-between;margin:0;font:700 max(13px,'+u(16)+')/1.3 '+SER+';color:#e6dbc3');a('§ .power .h b','font:400 max(26px,'+u(40)+')/1 '+BR+';color:#ffd98c');
 a('§ .gauge','display:grid;grid-template-columns:'+u(56)+' minmax(0,1fr) '+u(62)+';align-items:center;gap:'+u(8)+';margin:'+u(5)+' 0 0;font:700 max(12.5px,'+u(14)+')/1.2 '+SER+';color:#c9bda4');a('§ .gauge>span','white-space:nowrap');a('§ .gauge>span:last-child','text-align:right;font-variant-numeric:tabular-nums');
 a('§ .gauge i','display:block;height:'+u(17)+';width:calc(var(--v)*50%);min-width:0;-webkit-mask:url("'+A93+'stroke.webp") 0 0/100% 100% no-repeat;mask:url("'+A93+'stroke.webp") 0 0/100% 100% no-repeat;background:#8d8576');
 a('§ .gauge.now','color:#ffe3a6');a('§ .gauge.now::before','content:"";grid-column:2;grid-row:1;height:'+u(23)+';background:#8d857638;-webkit-mask:url("'+A93+'stroke.webp") 0 0/100% 100% no-repeat;mask:url("'+A93+'stroke.webp") 0 0/100% 100% no-repeat');a('§ .gauge.now>*','grid-row:1');a('§ .gauge.now i','grid-column:2');a('§ .gauge.now i','height:'+u(23)+';background:linear-gradient(90deg,#8a4a1c,#e0a040 60%,#ffe3a6)');
 // 되찾은 곳: 한지 쪽지
 a('§ .note','position:relative;margin:'+u(15)+' 0 0;padding:'+u(13)+' '+u(26)+' '+u(14)+';color:#241d19;background:url("'+A93+'hanji.webp") 0 0/520px;-webkit-mask:url("'+A93+'stroke.webp") center/100% 100% no-repeat;border:0;border-radius:0');
 a('§ .note.sheet','-webkit-mask:none;mask:none;clip-path:polygon(0 6%,3% 0,22% 3%,48% 0,71% 2%,97% 0,100% 8%,99.3% 46%,100% 92%,96% 100%,70% 97%,41% 100%,18% 98%,2% 100%,.5% 60%)');
 a('§ .from','margin:0;font:700 max(12.5px,'+u(14.5)+')/1.5 '+SER+';color:#241d19');a('§ .from b','font:inherit;color:#86291f');
 a('§ .log','list-style:none;margin:'+u(4)+' 0 0;padding:0;background:none;border:0');a('§ .log li','display:flex;justify-content:space-between;gap:'+u(12)+';margin:0;padding:'+u(2)+' 0;font:400 max(12.5px,'+u(14)+')/1.45 '+SER+';color:#3a322c;white-space:nowrap;background:none;border:0');a('§ .log li span','min-width:0;overflow:hidden;text-overflow:ellipsis;color:inherit');a('§ .log li b','color:#86291f;font-weight:700');
 // 여섯 단계
 a('§ .r2530Steps','display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:'+u(8)+';margin:auto 0 0;padding:0;background:none;border:0');
 a('§ .r2530Steps button','position:relative;display:block;min-width:0;min-height:0;height:auto;margin:0;padding:0;overflow:visible;text-align:center;color:#a99d88;background:none;border:0;border-radius:0;box-shadow:none;cursor:pointer;opacity:1');
 a('§ .r2530Steps canvas','display:block;width:100%;height:'+u(104)+';object-fit:cover;object-position:50% 18%;-webkit-mask:url("'+A93+'wash-card.webp") center/100% 100% no-repeat;mask:url("'+A93+'wash-card.webp") center/100% 100% no-repeat;filter:brightness(.8);transition:filter .2s~');
 a('§ .r2530Steps button:disabled','cursor:default');a('§ .r2530Steps button:disabled canvas','filter:brightness(.42) saturate(0)');
 a('§ .r2530Steps button:not(:disabled):is(:hover,:focus-visible) canvas,§ .r2530Steps .look canvas','filter:brightness(1.18)');
 a('§ .r2530Steps span','display:block;margin:'+u(3)+' 0 0;font:700 max(12px,'+u(13)+')/1.25 '+SER+';color:inherit;white-space:nowrap');
 a('§ .r2530Steps .now','color:#ffe3a6');a('§ .r2530Steps .now::after','content:"";position:absolute;left:18%;right:18%;bottom:-'+u(7)+';height:2px;background:linear-gradient(90deg,#0000,#ffd98c,#0000)');a('§ .r2530Steps .look:not(.now)','color:#f1e8d3');
 a('§ button:focus-visible','outline:2px solid #ffd98c;outline-offset:3px');
 // 움직임
 raw('@keyframes r2530Pop{0%{transform:scale(1)}30%{transform:scale(1.07)}100%{transform:scale(1)}}@keyframes r2530Bloom{0%{opacity:0}28%{opacity:.62}100%{opacity:0}}@keyframes r2530Write{0%{clip-path:inset(-20% 100% -20% 0)}100%{clip-path:inset(-20% -5% -20% 0)}}');
 a('§ .num.pop','animation:r2530Pop .34s ease-out');a('§ .face .bloom.go','animation:r2530Bloom 1.5s ease-out');a('§ :is(.stage,.line).go','animation:r2530Write .8s cubic-bezier(.3,.1,.3,1) both');
 // 휴대폰 가로
 a('§ .col','left:calc(100vh/1.147 - 6px);right:max(22px,env(safe-area-inset-right));padding:9px 0 9px;display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);grid-template-rows:auto auto auto auto minmax(0,1fr);column-gap:16px;align-content:start',LOW);
 a('§ .col>*','grid-column:1/-1',LOW);a('§ .close','top:4px;right:max(18px,env(safe-area-inset-right));min-height:40px;padding:0 6px',LOW);a('§ h2','font-size:25px;min-height:38px',LOW);a('§ h2::after','width:18px;height:18px',LOW);
 a('§ .num','grid-column:1;grid-row:2;font-size:74px;margin:2px 0 0',LOW);a('§ .num i','font-size:34px;margin-left:4px',LOW);a('§ .num u','margin-left:8px;font-size:13px',LOW);
 a('§ .word','grid-column:2;grid-row:2;align-self:center',LOW);a('§ .stage','font-size:26px;margin:0',LOW);a('§ .line','margin:1px 0 0;font-size:13px;line-height:1.4',LOW);
 a('§ .power','margin:7px 0 0;padding:6px 0 0',LOW);a('§ .power .h b','font-size:25px',LOW);a('§ .gauge','grid-template-columns:32px minmax(0,1fr) 46px;gap:6px;margin:1px 0 0;font-size:12.5px',LOW);a('§ .gauge i','height:9px',LOW);a('§ .gauge.now :is(i),§ .gauge.now::before','height:13px',LOW);
 a('§ .note','margin:8px 0 0;padding:7px 16px 8px',LOW);a('§ .note .from','white-space:nowrap;font-size:12.5px',LOW);a('§ .log','margin:0;min-width:0',LOW);a('§ .log li','padding:0;font-size:12.5px;line-height:1.5',LOW);a('§ .log li:nth-child(n+2)','display:none','@media (max-height:350px)');
 a('§ .r2530Steps','align-self:end;gap:5px',LOW);a('§ .r2530Steps canvas','width:60px;height:68px;margin:0 auto',LOW);a('§ .r2530Steps span','margin:1px 0 0;font-size:12px',LOW);
 // 세로로 긴 화면
 a('§ .face','left:0;width:100%;height:calc(100vw*1.147);max-height:52%',TALL);a('§ .face canvas','height:auto',TALL);a('§ .col','left:20px;right:20px;top:46%;padding:0 0 18px;--u:min(calc(100vw/620),calc(100vh/1150))',TALL);
 raw('@media (prefers-reduced-motion:reduce){'+P0+' *{animation:none!important;transition:none!important}}');
 // 메뉴의 여는 단추
 const M='#panel'+NN+' #r2530Open';
 raw(M+'{'+imp('position:absolute;left:72px;bottom:16px;z-index:6;pointer-events:auto;display:flex;align-items:center;gap:10px;width:268px;min-height:50px;height:auto;margin:0;padding:4px 50px 6px 16px;font:400 24px/1.1 '+BR+';text-align:left;color:#f1e8d3;background:url("'+A93+'stroke.webp") center/100% 100% no-repeat;border:0;border-radius:0;box-shadow:none;cursor:pointer;white-space:nowrap;filter:none')+'}');
 raw(M+' *{'+imp('-webkit-text-fill-color:currentColor;pointer-events:none')+'}'+M+' i{'+imp('width:24px;height:24px;flex:none;background:url("'+ICON+'") center/contain no-repeat')+'}'+M+' b{'+imp('margin-left:auto;font:400 26px/1 '+BR+';color:#ffd98c')+'}'+M+':is(:hover,:focus-visible){'+imp('color:#fff7e4;filter:brightness(1.35)')+'}');
 raw(M+'.new b::after{'+imp('content:"";display:inline-block;width:8px;height:8px;margin:0 0 12px 5px;border-radius:50%;background:#e0483a')+'}');
 raw('@media (max-height:520px){'+M+'{'+imp('left:44px;bottom:6px;width:198px;min-height:44px;padding:2px 30px 4px 12px;font-size:20px;gap:6px')+'}'+M+' b{'+imp('font-size:21px')+'}'+M+' i{'+imp('width:19px;height:19px')+'}}');
 raw(M+'.flat{'+imp('position:static;width:100%;grid-column:1/-1;margin:4px 0')+'}');
 raw('#r2100Chip#r2100Chip{pointer-events:auto!important;cursor:pointer}#r2100Chip#r2100Chip:hover{filter:brightness(1.3)}');
 // 전투 중 연출
 raw(`#r2530Moment{position:fixed;left:62%;top:max(88px,12.5vh);z-index:24;display:flex;align-items:center;gap:14px;width:318px;height:150px;padding:0 20px 0 12px;pointer-events:none;color:#f1e8d3;font-family:${SER};opacity:0;transform:translateX(14px);transition:opacity .28s,transform .28s}
#r2530Moment.on{opacity:1;transform:none}#r2530Moment::before{content:"";position:absolute;inset:-6px -26px -6px -14px;z-index:-1;background:#0a080bdd;-webkit-mask:url("${A93}wash-card.webp") center/100% 100% no-repeat;mask:url("${A93}wash-card.webp") center/100% 100% no-repeat}
#r2530Moment canvas{flex:none;width:124px;height:142px;-webkit-mask:radial-gradient(50% 50% at 50% 50%,#000 62%,#0000);mask:radial-gradient(50% 50% at 50% 50%,#000 62%,#0000)}
#r2530Moment b{display:block;font:400 46px/1 ${BR};color:#ffd98c;text-shadow:0 1px 4px #000}#r2530Moment span{display:block;margin-top:5px;font:700 14px/1.35 ${SER};color:#efe4d0;text-shadow:0 1px 3px #000;white-space:nowrap}
#r2530Moment em{display:block;margin:0 0 3px;font:400 27px/1.05 ${BR};color:#fff0c8;text-shadow:0 1px 4px #000;white-space:nowrap;animation:r2530Write .8s ease-out both}
@media (max-height:520px){#r2530Moment{left:57%;top:46px;width:212px;height:92px;gap:8px;padding:0 10px 0 6px}#r2530Moment canvas{width:76px;height:87px}#r2530Moment b{font-size:31px}#r2530Moment span{font-size:12.5px;margin-top:2px}#r2530Moment em{font-size:20px}}
@media (max-width:520px) and (max-aspect-ratio:1/1){#r2530Moment{left:auto;right:28px;width:auto;height:118px;gap:10px;padding:0 6px 0 6px}#r2530Moment canvas{width:92px;height:105px}#r2530Moment b{font-size:38px}#r2530Moment em{font-size:23px}}
@media (prefers-reduced-motion:reduce){#r2530Moment,#r2530Moment em{transition:none;animation:none}}`);
 const s=D.createElement('style');s.id='r2530Css';s.textContent=r.join('\n');D.head.appendChild(s);}
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let frames=0,costs=[],view=null,token=0,still=false;
const cost=f=>{const t=performance.now();f();frames++;costs.push(performance.now()-t);if(costs.length>40)costs.shift();};
function body(){const s=G(()=>SELF().state(),{})||{},bits=cheat()?['777 시험 값입니다']:[['이야기',s.story],['무한생존·탑',s.survival]].filter(x=>x[1]>0).map(([n,v])=>`${n}에서 되찾은 자아 <b>${show(v)}%</b>`);
 const log=S.log.slice(0,2).map(x=>`<li><span>${esc(x.name||'보스')}${x.where?' · '+esc(x.where):''}</span><b>+${show(x.gain)}%</b></li>`).join('')||'<li><span>보스를 이기면 자아의 조각이 하나씩 돌아옵니다.</span></li>';
 return `<div class="r2530Self" data-bg="rgb(12,11,13)"><div class="bg" aria-hidden="true"></div><div class="face" aria-hidden="true"><canvas id="r2530Face"></canvas><div class="bloom"></div></div><button type="button" id="r2530Close" class="close">닫기</button>
<div class="col"><h2>자아 회복도</h2><div class="num"><b id="r2530Num"></b><i>%</i><u id="r2530Up"></u></div><div class="word"><p class="stage" id="r2530Stage"></p><p class="line" id="r2530Line"></p></div>
<div class="power"><p class="h"><span>내가 주는 최종 피해</span><b id="r2530Mult"></b></p><div class="gauge"><span>처음</span><i style="--v:1"></i><span>100</span></div><div class="gauge now"><span>지금</span><i id="r2530Bar"></i><span id="r2530Hit"></span></div></div>
<div class="note sheet" data-bg="rgb(222,209,181)"><p class="from">${bits.join(' · ')||'1%마다 최종 피해가 1% 늘어납니다.'}</p><ul class="log">${log}</ul></div>
<div class="r2530Steps" role="group" aria-label="자아 회복 단계">${STAGES.map(s=>`<button type="button" data-at="${s.at}"><canvas aria-hidden="true"></canvas><span></span></button>`).join('')}</div></div></div>`;}
function open(o={}){if(!usable()||!G(()=>started,false)||G(()=>loading||!!storyScene,false))return false;css();still=!!o.still;openPanel(body());still=false;return true;}
function mount(){const root=D.querySelector('#panel .r2530Self');if(!root)return;css();$('panel').classList.add('r2530');stats.opened++;drop();const now=value(),from=still||cheat()?now:Math.min(S.seen,now),me=++token;
 const v=view={root,now,look:null,from,busy:true,P:null,raf:0,last:0,t0:0,flow:null,landed:-1};$('r2530Close').onclick=()=>closePanel(true);
 for(const b of root.querySelectorAll('[data-at]'))b.onclick=()=>{if(v.busy)return;const at=+b.dataset.at,cur=stageOf(v.now)===STAGES.findIndex(s=>s.at===at);v.look=cur?null:at;put(v,cur?v.now:at,true);steps(v);redraw(v);};
 put(v,from,false);steps(v);if(!cheat()&&now!==S.seen){S.seen=now;save();}
 const w=Math.round(clamp(root.querySelector('.face').clientWidth*Math.min(1.5,G(()=>devicePixelRatio,1)),300,1000));
 Promise.all([portrait(heroId(),w),image(ABSORB).catch(()=>null)]).then(([P,spark])=>{if(me!==token||!root.isConnected)return;v.P=P;v.spark=spark;thumbs(v);if(now>from+1e-6&&!calm()){v.flow=flow(from,now,2.6);v.t0=performance.now()+260;}else{finish(v);}cost(()=>paint($('r2530Face'),P,from,0));if(now<=from+1e-6||calm())redraw(v);loop(v);}).catch(e=>{fail(e);v.busy=false;put(v,now,true);});}
function put(v,p,word){const w=pct(p)/100,s=STAGES[stageOf(p)],q=v.root;q.style.setProperty('--w',w.toFixed(3));$('r2530Num').textContent=show(p);$('r2530Mult').textContent=times(p);$('r2530Hit').textContent=show(100*mult(p));$('r2530Bar').style.setProperty('--v',mult(p).toFixed(4));
 const n=$('r2530Stage'),l=$('r2530Line');if(!word&&n.textContent)return;if(n.textContent!==s.name){n.textContent=s.name;l.textContent=s.line;for(const e of [n,l]){e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}}}
function steps(v){const cur=stageOf(v.now),look=v.look===null?cur:stageOf(v.look);v.root.querySelectorAll('[data-at]').forEach((b,i)=>{const on=i<=cur;b.classList.toggle('on',on);b.classList.toggle('now',i===cur);b.classList.toggle('look',i===look);b.disabled=!on;b.lastElementChild.textContent=on?STAGES[i].name:STAGES[i].at+'%';b.setAttribute('aria-label',on?STAGES[i].name+' '+STAGES[i].at+'%':STAGES[i].at+'%에 이르면 열립니다');});}
function thumbs(v){const P=v.P,w=170,h=Math.round(w*BOX.h),small={...P,w,h,lit:sheet(w,h),ash:sheet(w,h)};for(const k of ['lit','ash'])small[k].getContext('2d').drawImage(P[k],0,0,w,h);const cur=stageOf(v.now);v.root.querySelectorAll('[data-at] canvas').forEach((c,i)=>{const p=i===cur?v.now:STAGES[i].at;paint(c,small,i<=cur?p:0,0);if(i<=cur&&p>0&&p<40)glint(c,small,p);});}
// 작은 그림에서는 가장자리에 돌아온 조각이 묻힌다 → 그 조각만 금빛을 한 겹 더 얹는다
function glint(cv,P,p){const c=cv.getContext('2d'),all=new Path2D();for(let i=0;i<filled(p).full;i++)all.addPath(P.list[i].path);c.save();c.setTransform(P.w,0,0,P.w,0,0);c.globalCompositeOperation='lighter';c.fillStyle='rgba(224,150,58,.42)';c.fill(all);c.lineWidth=.014;c.strokeStyle='rgba(255,214,132,.8)';c.stroke(all);c.restore();}
function finish(v){const up=stageOf(v.now)>stageOf(v.from);v.busy=false;v.flow=null;put(v,v.now,true);const d=$('r2530Up');if(d)d.textContent=v.now>v.from+1e-6?'+'+show(v.now-v.from+1e-6)+'%':'';if(up&&!calm()){const b=v.root.querySelector('.bloom');b.classList.add('go');chime(0,true);}}
function redraw(v){if(v.P&&!v.busy)cost(()=>paint($('r2530Face'),v.P,v.look??v.now,0));}
function loop(v){const step=ts=>{if(view!==v||!v.root.isConnected){if(view===v)drop();return;}v.raf=requestAnimationFrame(step);try{
  if(v.flow){const t=(performance.now()-v.t0)/1000;if(t<0)return;const r=v.flow.at(t),land=Math.floor(r.got+1e-9)*100+Math.round(r.got%1*100);if(land!==v.landed){if(r.got>v.from){put(v,r.got,false);const n=v.root.querySelector('.num');if(v.flow.n<=12){n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop');}if(ts-(v.rang||0)>90){v.rang=ts;chime(v.ring=(v.ring||0)+1);}}v.landed=land;}
   cost(()=>paint($('r2530Face'),v.P,r.got,t,r.fly,r.flash,v.spark));if(t>=v.flow.end)finish(v);return;}
  const p=v.look??v.now;if(p>=100||calm()||D.hidden){return;}if(ts-v.last<41)return;v.last=ts;cost(()=>paint($('r2530Face'),v.P,p,ts/1000));}catch(e){fail(e);v.flow=null;v.busy=false;cancelAnimationFrame(v.raf);}};v.raf=requestAnimationFrame(step);}
function drop(){if(view){cancelAnimationFrame(view.raf);view=null;token++;}}
function leave(){drop();const p=$('panel');if(p?.classList.contains('r2530'))p.classList.remove('r2530');}

// ── 여는 곳 ──
function entry(){const p=$('panel');if(!p||!p.querySelector('#menuClose')||$('r2530Open')||!usable())return;css();const b=D.createElement('button');b.type='button';b.id='r2530Open';b.className='x-own';const v=value();b.innerHTML='<i aria-hidden="true"></i>자아 회복도<b>'+show(v)+'%</b>';if(!cheat()&&v>S.seen+1e-6)b.classList.add('new');b.onclick=()=>open();
 const art=p.querySelector('.r2293Art');if(art&&art.getClientRects().length){/* 초상 장식 안에 얹는다. 장식은 읽어 주지 않고 단추만 읽히게 */for(const c of art.children)c.setAttribute('aria-hidden','true');art.removeAttribute('aria-hidden');art.append(b);}else{const q=p.querySelector('.r1015Quick');if(!q)return;b.classList.add('flat');q.append(b);}}
const soon=()=>{for(const ms of [0,120,450])setTimeout(()=>{try{entry();}catch(e){fail(e);}},ms);};
D.addEventListener('click',e=>{try{if(e.target?.closest?.('#r2100Chip')&&!G(()=>modal,false)){e.preventDefault();e.stopPropagation();open();}}catch(x){fail(x);}},true);

// ── 전투 중 조각을 얻는 순간 ──
let wait=null,timer=0,shown=null;const HOLD=1.5,HOLD_UP=2.7;
function told(d){const to=pct(d?.to),from=Math.min(to,pct(d?.from));if(!(to>from))return;if(!cheat()){S.log.unshift({name:String(d.name||'보스').slice(0,40),where:String(d.where||'').slice(0,40),gain:r2(d.gain??to-from),to});S.log.length=Math.min(30,S.log.length);save();}
 if(!usable())return;if(wait){wait.to=Math.max(wait.to,to);wait.from=Math.min(wait.from,from);stats.merged++;}else wait={from,to,until:performance.now()+90000};
 image(U(G(()=>GATE().art(heroId()),''))).catch(()=>{});clearTimeout(timer);timer=setTimeout(tryShow,1800);/* 조각이 날아와 스며드는 1.8초(R2100) 뒤에 */}
const blocked=()=>G(()=>modal||loading||!!storyScene||!started||D.hidden,true)||!!$('r1138Curtain')||/* 보스 처치 장면(R2951)이 끝난 뒤에 */G(()=>window.__STORYWORLD_BOSS_SCENES_R2951__.ending(),false)===true;
function tryShow(){try{if(!wait)return;if(performance.now()>wait.until||!usable()){wait=null;return;}if(blocked()||shown){timer=setTimeout(tryShow,350);return;}const w=wait;wait=null;moment(w).catch(e=>{fail(e);hide();});}catch(e){fail(e);}}
function hide(){if(!shown)return;cancelAnimationFrame(shown.raf);shown.el.remove();shown=null;}
async function moment({from,to}){css();const el=D.createElement('div'),m=shown={el,raf:0};el.id='r2530Moment';el.setAttribute('aria-hidden','true');const up=stageOf(to)>stageOf(from),small=innerHeight<=520,P=await portrait(heroId(),Math.round((small?76:124)*Math.min(2.2,G(()=>devicePixelRatio,1)*1.7)));if(shown!==m)return;if(blocked()){shown=null;wait={from,to,until:performance.now()+90000};timer=setTimeout(tryShow,350);return;}
 const f=flow(from,to,.9),aim=P.list[clamp(Math.floor(from+1e-9),0,99)],cam=t=>{const e=clamp((t-FLY-.1)/.8,0,1),k=1-e*e*(3-2*e);if(calm()||k<=0)return null;const z=1+1.1*k,m=.5/z,n=BOX.h/2/z;return [clamp(.5+(aim.x-.5)*k,m,1-m),clamp(BOX.h/2+(aim.y-BOX.h/2)*k,n,BOX.h-n),z];};
 el.innerHTML='<canvas></canvas><div><b></b><span></span></div>';const cv=el.firstChild,b=el.querySelector('b'),sp=el.querySelector('span'),say=p=>{b.textContent=show(p)+'%';sp.textContent='최종 피해 '+times(p);};say(from);paint(cv,P,from,0,[],[],null,cam(0));D.body.appendChild(el);stats.moments++;void el.offsetWidth;el.classList.add('on');
 const t0=performance.now()+320;let got=from,done=false;
 const step=()=>{if(shown!==m)return;try{const t=(performance.now()-t0)/1000;if(G(()=>modal,false)||t>f.end+(up?HOLD_UP:HOLD)+.35){hide();return;}m.raf=requestAnimationFrame(step);if(t<0)return;
   if(!done){const r=calm()?{got:to,fly:[],flash:[]}:f.at(t);if(r.got>got){got=r.got;say(got);chime(0);if(got>=to&&up){const e=D.createElement('em');e.textContent=STAGES[stageOf(to)].name;b.before(e);chime(0,true);}}cost(()=>paint(cv,P,r.got,0,r.fly,r.flash,null,cam(t)));if(t>=Math.max(f.end,FLY+.95)||calm()&&got>=to)done=true;}
   else if(t>f.end+(up?HOLD_UP:HOLD))el.classList.remove('on');}catch(e){fail(e);hide();}};m.raf=requestAnimationFrame(step);}
addEventListener('r2100:self',e=>{try{told(e.detail);}catch(x){fail(x);}});

if(typeof openPanel==='function'){const base=openPanel;openPanel=function(...a){const r=base.apply(this,a);try{if(D.querySelector('#panel .r2530Self'))mount();else leave();hide();}catch(e){fail(e);}return r;};}
if(typeof closePanel==='function'){const base=closePanel;closePanel=function(...a){const r=base.apply(this,a);try{if(!G(()=>modal,false))leave();}catch(e){fail(e);}return r;};}
if(typeof showMenu==='function'){const base=showMenu;showMenu=function(...a){const r=base.apply(this,a);try{entry();soon();}catch(e){fail(e);}return r;};}
try{css();}catch(e){fail(e);}
window.__STORYWORLD_SELF_GROWTH_R2530__=F({revision:REV,open,log:()=>S.log.map(x=>({...x})),seen:()=>S.seen,
 adopt(l){if(S.log.length)return false;const log=cleanLog(l);if(!log.length)return false;S.log=log;save();return true;},/* R2660 세이브 파일: 이 기기에 기록이 없을 때만 */
 set(p){if(typeof p?.on==='boolean')prefs.on=p.on;try{localStorage.setItem(PREF,JSON.stringify(prefs));}catch(_){}if(!prefs.on){wait=null;hide();if(view)closePanel(true);}return {...prefs};},
 pure:F({BOX,STAGES,shards,filled,stageOf,mult,times,show,heart,flow}),
 inspect:()=>({revision:REV,prefs:{...prefs},open:!!view,busy:!!view?.busy,frames,cost:costs.length?costs.reduce((a,b)=>a+b)/costs.length:0,stats:{...stats},lastError})});
})();
