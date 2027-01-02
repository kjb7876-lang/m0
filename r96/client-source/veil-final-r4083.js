/* R4083 화면 위 겹을 마지막 그림 한 장으로 — 렉 줄이기 넷째 덩어리.
 * 지금까지: 게임 그림(#phase1-webgl) 위에 화면 전체 크기의 겹 아홉 장(색 필터·가장자리 어둠·공기 색·곱하기 어둠·횃불빛·안개·기운·필름 알갱이)을 CSS 로 얹었다.
 *   그중 여섯은 '색·곱하기·부드러운 빛·화면·겹쳐 비추기'로 섞여서, 브라우저가 겹마다 화면을 통째로 떠서 다시 칠한다(헤드리스 소프트웨어 그래픽에서 화면 합치기 58ms 가운데 31ms).
 * 게임 엔진은 장면을 제 그림판에 그린 뒤 색 보정을 마지막 셰이더 한 번으로 한다. 여기서도 그렇게 한다: 세 번의 그리기를 화면 대신 우리 그림판에 받고, 같은 겹을 같은 차례와 같은 식으로 한 번에 계산해 화면에 낸다.
 *   그림판 바꿔치기: three.js 는 여전히 화면에 그린다고 안다. gl.bindFramebuffer(…, null) 만 그리는 동안 우리 그림판으로 돌린다(색 공간·셰이더·차례가 그대로다). 가장자리 매끈함(MSAA)도 우리 그림판이 맡는다.
 *   값은 새로 정하지 않는다: 겹을 만드는 쪽(cinema-r114·dark-r123·polish-r100·정본 passiveEnvironment)은 그대로 두고, 그 CSS 값을 읽어 셰이더에 넣고, 원래 겹은 보이지 않게만 한다.
 *   읽지 못하는 모양이 하나라도 있으면 통째로 예전 방식(CSS 겹)으로 돌아간다.
 * 시험판이라 기본은 꺼 둔다: 그래픽 카드가 없는 클라우드에서는 이득을 확인할 수 없어, '렉 원인 찾기'(perf-r150)가 사용자 컴퓨터에서 잠깐씩 켰다 끄며 직접 잰다. 꺼져 있으면 아무것도 감싸지 않는다.
 *   늘 켜기: storyworld.r4083.veil = on.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
if(window.__STORYWORLD_VEIL_R4083__)return;
const REV='R4083-veil-1',KEY='storyworld.r4083.veil',CLS='swVeilR4083',STEPS=6,LUT=256,ROWS=5;
const G=(f,d)=>{try{const v=f();return v===undefined||v===null?d:v;}catch(_){return d;}},num=v=>{const n=parseFloat(v);return Number.isFinite(n)?n:0;};
let mode=G(()=>localStorage.getItem(KEY),null)==='on'?'on':'off',trying=false,lastError=null;
const stats={frames:0,reads:0,probes:0,off:0,errors:0,uploads:0,boards:0,why:''};const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const wanted=()=>trying||mode==='on';

// ── 값 읽기(순수) ───────────────────────────────────────────────────────────────────────────────
// 괄호 바깥의 구분자로만 나눈다
function split(s,sep){const out=[];let d=0,at=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='(')d++;else if(c===')')d--;else if(!d&&(sep===' '?/\s/.test(c):c===sep)){if(s.slice(at,i).trim())out.push(s.slice(at,i).trim());at=i+1;}}if(s.slice(at).trim())out.push(s.slice(at).trim());return out;}
// 색 → 알파를 곱해 둔 값(CSS 그라데이션은 알파를 곱한 값으로 잇는다)
function color(s){s=String(s||'').trim();if(s==='transparent')return[0,0,0,0];let m=/^#([0-9a-f]{3,8})$/i.exec(s);if(m){let h=m[1];if(h.length<5)h=h.replace(/./g,'$&$&');const v=[0,2,4,6].map(i=>h.length>i?parseInt(h.slice(i,i+2),16)/255:1);return[v[0]*v[3],v[1]*v[3],v[2]*v[3],v[3]];}
 m=/^rgba?\(([^)]*)\)$/i.exec(s);if(!m)return null;const q=m[1].split(/[\s,/]+/).filter(Boolean);if(q.length<3)return null;const v=q.slice(0,3).map(x=>Math.max(0,Math.min(255,parseFloat(x)*(/%$/.test(x)?2.55:1)))/255),a=q.length>3?Math.max(0,Math.min(1,parseFloat(q[3])/(/%$/.test(q[3])?100:1))):1;return[...v,a].every(Number.isFinite)?[v[0]*a,v[1]*a,v[2]*a,a]:null;}
const len=(s,full)=>/%$/.test(s)?parseFloat(s)/100*full:/^-?[\d.]+(px)?$/.test(s)?parseFloat(s):NaN;
// 색 자리: 비운 자리는 앞뒤를 고르게 나눈 값, 앞보다 작으면 앞 값으로(CSS 규칙)
function stops(list,full){const S=[];for(const q of list){const p=split(q,' '),c=color(p[0]);if(!c||p.length>3)return null;const at=p.slice(1).map(x=>len(x,full)/full);if(at.some(x=>!Number.isFinite(x)))return null;if(!at.length)S.push([null,c]);else for(const x of at)S.push([x,c]);}
 if(S.length<2)return null;if(S[0][0]===null)S[0][0]=0;const z=S.length-1;if(S[z][0]===null)S[z][0]=1;let top=-Infinity;for(const s of S)if(s[0]!==null){s[0]=Math.max(top,s[0]);top=s[0];}
 for(let i=1;i<z;i++)if(S[i][0]===null){let j=i;while(S[j][0]===null)j++;const a=S[i-1][0],b=S[j][0],n=j-i+1;for(let k=i;k<j;k++)S[k][0]=a+(b-a)*(k-i+1)/n;}return S;}
// 배경 한 장 → {kind:'radial'|'linear', g:[…], S}. 상자(w,h) 안의 화면 점 단위
function paint(s,w,h){s=s.trim();let m=/^(radial|linear)-gradient\(([\s\S]*)\)$/.exec(s);if(!m)return null;const q=split(m[2],',');
 if(m[1]==='linear'){let a=Math.PI,x=/^(-?[\d.]+)deg$/.exec(q[0]);const to={'to top':0,'to right':Math.PI/2,'to bottom':Math.PI,'to left':Math.PI*1.5}[q[0]];if(x){a=parseFloat(x[1])*Math.PI/180;q.shift();}else if(to!==undefined){a=to;q.shift();}else if(/^to /.test(q[0]))return null;
  const dx=Math.sin(a),dy=-Math.cos(a),L=Math.abs(w*dx)+Math.abs(h*dy);if(!(L>0))return null;const S=stops(q,L);return S&&{kind:'linear',g:[w/2-dx*L/2,h/2-dy*L/2,dx/L,dy/L],S};}
 let cx=w/2,cy=h/2,rx=0,ry=0;if(!color(split(q[0],' ')[0])){const [shape,at]=(' '+q.shift()+' ').split(/\sat\s/).map(x=>x.trim());if(at){const p=split(at,' ').map(x=>({left:'0%',top:'0%',center:'50%',right:'100%',bottom:'100%'})[x]||x);if(p.length>2)return null;cx=len(p[0],w);cy=len(p[1]||'50%',h);}
  const z=split(shape||'',' ').filter(x=>x!=='ellipse'&&x!=='farthest-corner'),circle=z.includes('circle'),r=z.filter(x=>x!=='circle');if(r.length===1&&/px$/.test(r[0]))rx=ry=len(r[0],w);else if(r.length===2&&!circle){rx=len(r[0],w);ry=len(r[1],h);}else if(r.length)return null;else if(circle)rx=ry=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy));}
 if(!rx&&!ry){rx=Math.max(cx,w-cx)*Math.SQRT2;ry=Math.max(cy,h-cy)*Math.SQRT2;}if(!(rx>0&&ry>0)||!Number.isFinite(cx+cy+rx+ry))return null;const S=stops(q,rx);return S&&{kind:'radial',g:[cx,cy,rx,ry],S};}
// 한 겹의 배경 모두(아래에 깔리는 것부터): 단색, 그다음 그림들을 뒤에서 앞으로
function paints(image,flat,w,h){const out=[],c=color(flat||'transparent');if(!c)return null;if(c[3]>0)out.push({kind:'solid',g:c});for(const s of split(image&&image!=='none'?image:'',',').reverse()){if(s==='none')continue;const p=paint(s,w,h);if(!p)return null;out.push(p);}return out;}
function sample(S,t){if(t<=S[0][0])return S[0][1];for(let i=1;i<S.length;i++)if(t<S[i][0]){const a=S[i-1],b=S[i],k=(t-a[0])/(b[0]-a[0]);return a[1].map((v,j)=>v+(b[1][j]-v)*k);}return S[S.length-1][1];}
// CSS 색 필터 → 차례대로 곱할 3×3 과 더할 값(브라우저처럼 한 단계마다 0~1 로 자른다)
function grade(s){s=String(s||'').trim();if(!s||s==='none')return[];const out=[];for(const q of split(s,' ')){const m=/^([a-z-]+)\(([^)]*)\)$/.exec(q);if(!m)return null;const raw=m[2].trim(),v=raw===''?1:parseFloat(raw)/(/%$/.test(raw)?100:1);if(!Number.isFinite(v))return null;const lin=(k,o)=>[[k,0,0,0,k,0,0,0,k],[o,o,o]],sat=(a,r,g,b)=>[[r+(1-r)*a,g-g*a,b-b*a,r-r*a,g+(1-g)*a,b-b*a,r-r*a,g-g*a,b+(1-b)*a],[0,0,0]],one=Math.max(0,Math.min(1,v));
  if(m[1]==='brightness')out.push(lin(Math.max(0,v),0));else if(m[1]==='contrast')out.push(lin(Math.max(0,v),.5-.5*Math.max(0,v)));else if(m[1]==='invert')out.push(lin(1-2*one,one));else if(m[1]==='saturate')out.push(sat(Math.max(0,v),.213,.715,.072));else if(m[1]==='grayscale')out.push(sat(1-one,.2126,.7152,.0722));
  else if(m[1]==='sepia'){const k=1-one;out.push([[.393+.607*k,.769-.769*k,.189-.189*k,.349-.349*k,.686+.314*k,.168-.168*k,.272-.272*k,.534-.534*k,.131+.869*k],[0,0,0]]);}
  else if(m[1]==='hue-rotate'){const a=(/rad$/.test(raw)?v:/turn$/.test(raw)?v*Math.PI*2:v*Math.PI/180),c=Math.cos(a),n=Math.sin(a);out.push([[.213+c*.787-n*.213,.715-c*.715-n*.715,.072-c*.072+n*.928,.213-c*.213+n*.143,.715+c*.285+n*.14,.072-c*.072-n*.283,.213-c*.213-n*.787,.715-c*.715+n*.715,.072+c*.928+n*.072],[0,0,0]]);}else return null;}
 return merge(out);}
// 0~1 안의 어떤 색을 넣어도 넘치지 않는 단계는 자를 것이 없다 → 다음 단계와 미리 곱해 둔다(결과는 같다)
function merge(list){const out=[];let M=null,O=null;const fits=()=>[0,1,2].every(r=>{let lo=O[r],hi=O[r];for(let c=0;c<3;c++){const v=M[r*3+c];if(v<0)lo+=v;else hi+=v;}return lo>=-1e-4&&hi<=1+1e-4;});
 for(const [m,o]of list){if(!M){M=m;O=o;}else{const A=M,B=O;M=Array.from({length:9},(_,i)=>{const r=i/3|0,c=i%3;return m[r*3]*A[c]+m[r*3+1]*A[c+3]+m[r*3+2]*A[c+6];});O=[0,1,2].map(r=>m[r*3]*B[0]+m[r*3+1]*B[1]+m[r*3+2]*B[2]+o[r]);}if(!fits()){out.push([M,O]);M=O=null;}}
 if(M)out.push([M,O]);return out.length<=STEPS?out:null;}

// ── 겹 목록: 화면에 쌓이는 차례(z 2 는 문서 차례, 알갱이만 z 4) ─────────────────────────────────────────────
const DEFS=[['edge','#vignetteR100',['normal']],['air','#darkR123>[data-d="rust"]',['color','soft-light']],['shade','#darkR123>[data-d="vig"]',['multiply']],['torch','#darkR123>[data-d="torch"]',['soft-light']],['fog','#darkR123>[data-d="fog"]',['normal']],['aura','#passiveEnvironmentR62',['screen']],['grain','#cinemaR114>[data-c="grain"]',['overlay']]];
const DARK=new Set(['air','shade','torch','fog']);
function css(){if(document.getElementById('r4083Style'))return;const s=document.createElement('style');s.id='r4083Style';s.textContent='html.'+CLS+'.'+CLS+'.'+CLS+' body #stage #phase1-webgl{filter:none!important}html.'+CLS+' body :is('+DEFS.map(d=>d[1]).join(',')+'){visibility:hidden!important}';document.head.appendChild(s);}
const three=()=>G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null),root=()=>document.documentElement;
let shown=false;function show(v){if(shown===v)return;shown=v;root().classList.toggle(CLS,v);}
let plan=null,look=null,names='',since=0,moving=0,canvas=null,filter='';
// 원래 CSS 가 정한 필터: 우리 이름표를 잠깐 떼고 읽는다(지역·보스전 이름표로 바뀌는 값까지 그대로 얻는다)
function truth(){stats.probes++;const on=shown;if(on)root().classList.remove(CLS);try{return getComputedStyle(canvas).filter||'none';}finally{if(on)root().classList.add(CLS);}}
const px=s=>/px$/.test(s||'')?parseFloat(s):NaN;
function boxOf(e,w,h){const a=px(e.style.width),b=px(e.style.height);if(!(a>=0&&b>=0))return[0,0,w,h];const m=/translate\((-?[\d.]+)px(?:,\s*(-?[\d.]+)px)?/.exec(e.style.transform||'');return[num(e.style.left)+num(m?.[1]),num(e.style.top)+num(m?.[2]),a,b];}
const shift=(L,x,y)=>{if(x||y)for(const p of L)if(p.kind!=='solid'){p.g[0]+=x;p.g[1]+=y;}return L;};
const urlOf=s=>/^url\("?([^")]*)"?\)$/.exec(String(s||'').trim())?.[1]||'';
// 모든 겹을 처음부터 읽는다. 하나라도 모르는 모양이면 null
function read(w,h){stats.reads++;const out=[],host=document.getElementById('darkR123'),hs=host&&getComputedStyle(host),dark=hs&&hs.display!=='none'?num(hs.opacity):0,cin=document.getElementById('cinemaR114'),cinOn=!!cin&&getComputedStyle(cin).display!=='none'&&num(getComputedStyle(cin).opacity)===1;
 for(const [key,sel,kinds]of DEFS){const e=document.querySelector(sel);if(!e||DARK.has(key)&&!dark||key==='grain'&&!cinOn)continue;const s=getComputedStyle(e),op=num(s.opacity);if(s.display==='none'||!(op>.001))continue;if(!kinds.includes(s.mixBlendMode)){stats.why='섞기 '+key+' '+s.mixBlendMode;return null;}
  const L={key,e,mode:s.mixBlendMode,op,list:[]};
  if(key==='fog'){const i=e.firstElementChild,src=urlOf(getComputedStyle(i).backgroundImage);if(!src)continue;const r=e.offsetHeight;L.tile='fog';L.src=src;L.box=[0,h-r,w,r];L.inner=i;L.still=getComputedStyle(i).animationName==='none';}
  else if(key==='grain'){const src=urlOf(s.backgroundImage);if(!src)continue;L.tile='grain';L.src=src;}
  else{const b=boxOf(e,w,h),own=paints(s.backgroundImage,s.backgroundColor,b[2],b[3]);if(!own){stats.why='배경 '+key;return null;}L.list=shift(own,b[0],b[1]);if(key==='torch'){L.style=e.style.background+'|'+e.style.transform;const c=e.firstElementChild;if(c&&c.style.display!=='none'&&c.style.background){const t=getComputedStyle(c),q=paints(t.backgroundImage,t.backgroundColor,b[2],b[3]);if(!q){stats.why='배경 lift';return null;}L.list.push(...shift(q,b[0],b[1]));}}if(!L.list.length)continue;}
  out.push(L);}
 return slots({w,h,dark,layers:out});}
// 겹마다 정해진 자리에 넣는다. 가운데가 같은 둥근 것과 단색은 한 줄로 합친다(횃불 = 빛 둘 + 흰 겹). 자리에 안 맞으면 null
const over=(a,b)=>a.map((v,i)=>v+b[i]*(1-a[3]));
function one(list){const g=list.find(p=>p.kind!=='solid');if(list.some(p=>p.kind!=='solid'&&(p.kind!==g.kind||p.g.some((v,i)=>Math.abs(v-g.g[i])>.01))))return null;return{kind:g?g.kind:'solid',g:g?g.g:[0,0,1,1],at:t=>list.reduce((c,p)=>over(p.kind==='solid'?p.g:sample(p.S,t),c),[0,0,0,0]),key:JSON.stringify(list.map(p=>p.kind==='solid'?p.g:p.S))};}
function slots(P){for(const L of P.layers){if(L.tile)continue;if(L.key==='air'){if(L.list.some(p=>p.kind!=='solid')){stats.why='공기 그림';return null;}L.flat=L.list.reduce((c,p)=>over(p.g,c),[0,0,0,0]);}
  else if(L.key==='shade'){const n=L.list.findIndex(p=>p.kind==='linear'),base=one(n<0?L.list:L.list.slice(0,n)),top=n<0?null:one(L.list.slice(n));if(!base||n>=0&&!top||base.kind==='linear'){stats.why='어둠 그림';return null;}L.base=base;L.top=top;}
  else{L.base=one(L.list);if(!L.base||L.base.kind==='linear'){stats.why='그림 '+L.key;return null;}}}return P;}
const sign=P=>P?P.layers.map(L=>L.key+L.op.toFixed(3)).join()+P.dark:'';
// 장면마다: 이름표·필터가 바뀌면 바로, 투명도가 흐르는 동안은 매번, 그 밖에는 열두 장면에 한 번 처음부터 읽는다. 사이 장면에는 흔들리는 횃불과 알갱이 자리만
function update(c,w,h){const n=root().className+'|'+document.body.className,own=c.style.filter,fresh=n!==names||c!==canvas||own!==look?.own;if(fresh){names=n;canvas=c;filter=truth();look={own,steps:grade(filter)};}
 if(!look.steps){stats.why='필터 '+filter;return null;}
 const torch=plan?.layers.find(L=>L.key==='torch');
 if(fresh||!plan||moving>0||++since>=12||plan.w!==w||plan.h!==h||torch&&torch.style!==torch.e.style.background+'|'+torch.e.style.transform){since=0;const was=sign(plan),next=read(w,h);moving=next&&(fresh||sign(next)!==was&&plan)?3:Math.max(0,moving-1);plan=next;if(next)next.fresh=true;}
 return plan;}

// ── 그리기 ──────────────────────────────────────────────────────────────────────────────────────
const VERT='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
// GROUP: 어둠 묶음(#darkR123) 전체가 반투명할 때(보스전 조명). 그때 안쪽 겹은 장면이 아니라 빈 묶음 위에서 먼저 섞이고, 다 섞인 것이 얹힌다
const FRAG=`precision highp float;precision highp int;varying vec2 vU;uniform sampler2D uScene,uLut,uFog,uGrain;uniform vec2 uSize;uniform int uSteps,uSoftAir;uniform float uDark;uniform mat3 uM[${STEPS}];uniform vec3 uO[${STEPS}];
uniform vec4 uEdge,uShade,uShadeTop,uTorch,uAura,uAir,uFogAt,uFogBox,uGrainAt;uniform float uEdgeOn,uShadeOn,uShadeTopOn,uTorchOn,uAuraOn,uFogOn,uGrainOn;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 clip(vec3 c,float l){float n=min(min(c.r,c.g),c.b),x=max(max(c.r,c.g),c.b);if(n<0.)c=l+(c-l)*(l/max(l-n,1e-6));if(x>1.)c=l+(c-l)*((1.-l)/max(x-l,1e-6));return c;}
vec3 soft(vec3 b,vec3 s){vec3 d=mix(sqrt(b),((16.*b-12.)*b+4.)*b,step(b,vec3(.25))),k=2.*s-1.;return b+k*mix(d-b,b-b*b,step(s,vec3(.5)));}
vec3 tint(vec3 b,vec3 s){float l=lum(b);return clip(s+(l-lum(s)),l);}
vec4 row(float t,float y){return texture2D(uLut,vec2((clamp(t,0.,1.)*${LUT-1}.+.5)/${LUT}.,(y+.5)/${ROWS}.));}
#ifdef GROUP
#define D vec4
#define PUT(s,f) {vec4 q=s;if(q.a>0.){vec3 cs=q.rgb/q.a,cb=d.a>0.?d.rgb/d.a:vec3(0.);d=vec4(q.rgb*(1.-d.a)+d.rgb*(1.-q.a)+q.a*d.a*(f),q.a+d.a-q.a*d.a);}}
#else
#define PUT(s,f) {vec4 q=s;if(q.a>0.){vec3 cs=q.rgb/q.a,cb=d.rgb;d.rgb=cb+(f-cb)*q.a;}}
#endif
void main(){vec3 c=texture2D(uScene,vU).rgb;
 if(uSteps>0)c=clamp(c*uM[0]+uO[0],0.,1.);if(uSteps>1)c=clamp(c*uM[1]+uO[1],0.,1.);if(uSteps>2)c=clamp(c*uM[2]+uO[2],0.,1.);if(uSteps>3)c=clamp(c*uM[3]+uO[3],0.,1.);if(uSteps>4)c=clamp(c*uM[4]+uO[4],0.,1.);if(uSteps>5)c=clamp(c*uM[5]+uO[5],0.,1.);
 vec2 p=vec2(vU.x,1.-vU.y)*uSize;
 if(uEdgeOn>0.){vec4 s=row(length((p-uEdge.xy)/uEdge.zw),0.)*uEdgeOn;c=s.rgb+c*(1.-s.a);}
#ifdef GROUP
 vec4 d=vec4(0.);
#else
 vec4 d=vec4(c,1.);
#endif
 if(uAir.a>0.){if(uSoftAir==1)PUT(uAir,soft(cb,cs))else PUT(uAir,tint(cb,cs))}
 if(uShadeOn>0.){vec4 s=row(length((p-uShade.xy)/uShade.zw),1.);if(uShadeTopOn>0.){vec4 t=row(dot(p-uShadeTop.xy,uShadeTop.zw),2.);s=t+s*(1.-t.a);}s*=uShadeOn;
#ifdef GROUP
  PUT(s,cb*cs)
#else
  d.rgb*=s.rgb+(1.-s.a);
#endif
 }
 if(uTorchOn>0.)PUT(row(length((p-uTorch.xy)/uTorch.zw),3.)*uTorchOn,soft(cb,cs))
 if(uFogOn>0.){vec2 q=p-uFogBox.xy;if(q.y>0.){vec4 s=texture2D(uFog,(q-uFogAt.xy)*uFogAt.z)*(clamp(q.y/(uFogBox.w*.7),0.,1.)*uFogOn);d=s+d*(1.-s.a);}}
#ifdef GROUP
 c=d.rgb*uDark+c*(1.-d.a*uDark);
#else
 c=d.rgb;
#endif
 if(uAuraOn>0.){vec4 s=row(length((p-uAura.xy)/uAura.zw),4.)*uAuraOn;c=s.rgb+c*(1.-s.rgb);}
 if(uGrainOn>0.){vec3 s=texture2D(uGrain,(p-uGrainAt.xy)*uGrainAt.z).rgb;c+=(mix(1.-2.*(1.-c)*(1.-s),2.*c*s,step(c,vec3(.5)))-c)*uGrainOn;}
 gl_FragColor=vec4(c,1.);}`;
const PLAIN='varying vec2 vU;uniform sampler2D uScene;void main(){gl_FragColor=vec4(texture2D(uScene,vU).rgb,1.);}';
let gpu=null;
function build(T,R,samples){const half=T.DataUtils.toHalfFloat,data=new Uint16Array(LUT*ROWS*4),lut=new T.DataTexture(data,LUT,ROWS,T.RGBAFormat,T.HalfFloatType);lut.minFilter=lut.magFilter=T.LinearFilter;lut.wrapS=lut.wrapT=T.ClampToEdgeWrapping;lut.generateMipmaps=false;lut.needsUpdate=true;
 const f=v=>({value:v}),U={uScene:f(null),uLut:f(lut),uFog:f(null),uGrain:f(null),uSize:f(new T.Vector2()),uSteps:f(0),uSoftAir:f(0),uDark:f(1),uM:f(Array.from({length:STEPS},()=>new T.Matrix3())),uO:f(Array.from({length:STEPS},()=>new T.Vector3()))};
 for(const k of ['uEdge','uShade','uShadeTop','uTorch','uAura','uAir','uFogAt','uFogBox','uGrainAt'])U[k]=f(new T.Vector4(0,0,1,1));for(const k of ['uEdgeOn','uShadeOn','uShadeTopOn','uTorchOn','uAuraOn','uFogOn','uGrainOn'])U[k]=f(0);
 const mat=(frag,defines)=>{const m=new T.ShaderMaterial({uniforms:U,defines,vertexShader:VERT,fragmentShader:frag,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});m.name='r4083-veil';return m;},mats={veil:mat(FRAG,{}),group:mat(FRAG,{GROUP:1}),plain:mat(PLAIN,{})};
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mats.plain);mesh.frustumCulled=false;mesh.name='r4083-veil';const scene=new T.Scene();scene.matrixAutoUpdate=false;scene.add(mesh);
 return{T,R,gl:R.getContext(),samples,U,mats,mesh,half,data,lut,rows:Array(ROWS).fill(''),scene,cam:new T.OrthographicCamera(-1,1,1,-1,0,1),rt:null,tiles:{fog:{src:''},grain:{src:''}}};}
function dispose(){if(!gpu)return;const g=gpu;gpu=null;G(()=>{g.rt?.dispose();g.lut.dispose();for(const t of Object.values(g.tiles))t.tex?.dispose();g.mesh.geometry.dispose();for(const m of Object.values(g.mats))m.dispose();});}
// 무늬 그림(안개·알갱이): CSS 가 쓰는 그 그림을 그대로 올린다. 아직 안 읽혔으면 예전 방식으로 둔다
function tile(g,name,src){const t=g.tiles[name];if(t.src!==src){t.src=src;t.ok=false;t.tex?.dispose();t.tex=null;const im=new Image();im.onload=()=>{if(t.src!==src||gpu!==g)return;const x=new g.T.Texture(im);x.wrapS=x.wrapT=g.T.RepeatWrapping;x.minFilter=x.magFilter=g.T.LinearFilter;x.generateMipmaps=false;x.flipY=false;x.premultiplyAlpha=true;x.colorSpace=g.T.NoColorSpace;x.needsUpdate=true;t.tex=x;t.ok=true;t.size=im.naturalWidth;};im.src=src;}return t.ok?t:null;}
function fogAt(L){if(L.still)return[0,0];const t=performance.now()/90000%1;return[768*t,96*t];}
function fill(g,P){const U=g.U,S=look.steps;U.uSteps.value=S.length;S.forEach(([m,o],i)=>{U.uM.value[i].fromArray(m);U.uO.value[i].fromArray(o);});U.uSize.value.set(P.w,P.h);U.uDark.value=P.dark;let wrote=false;
 const row=(k,b)=>{if(g.rows[k]===b.key)return;g.rows[k]=b.key;wrote=true;for(let x=0;x<LUT;x++){const c=b.at(x/(LUT-1));for(let j=0;j<4;j++)g.data[(k*LUT+x)*4+j]=g.half(c[j]);}};
 for(const k of ['uEdgeOn','uShadeOn','uShadeTopOn','uTorchOn','uAuraOn','uFogOn','uGrainOn'])U[k].value=0;U.uAir.value.set(0,0,0,0);
 for(const L of P.layers){const k=L.key;
  if(k==='air'){U.uAir.value.fromArray(L.flat.map(v=>v*L.op));U.uSoftAir.value=L.mode==='soft-light'?1:0;}
  else if(k==='fog'){const t=tile(g,'fog',L.src);if(!t)return false;const a=fogAt(L);U.uFog.value=t.tex;U.uFogBox.value.set(...L.box);U.uFogAt.value.set(-768+a[0],-96+a[1],1/768,0);U.uFogOn.value=L.op;}
  else if(k==='grain'){const t=tile(g,'grain',L.src);if(!t)return false;const m=/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/.exec(L.e.style.transform||'');U.uGrain.value=t.tex;U.uGrainAt.value.set(-P.w/2+num(m?.[1])/100*P.w*2,-P.h/2+num(m?.[2])/100*P.h*2,1/t.size,0);U.uGrainOn.value=L.op;}
  else{const n={edge:['uEdge',0],shade:['uShade',1],torch:['uTorch',3],aura:['uAura',4]}[k];U[n[0]].value.fromArray(L.base.g);U[n[0]+'On'].value=L.op;row(n[1],L.base);if(L.top){U.uShadeTop.value.fromArray(L.top.g);U.uShadeTopOn.value=1;row(2,L.top);}}}
 if(wrote){g.lut.needsUpdate=true;stats.uploads++;}return true;}
// 그림판 바꿔치기. 게임이 화면을 지우는 순간(renderer.clear)부터 그림 한 장이 끝날 때까지 '화면'이 우리 그림판을 뜻한다
let armed=false,turned=null;
function board(g,w,h){if(g.rt&&g.rt.width===w&&g.rt.height===h)return g.rt;g.rt?.dispose();const T=g.T,rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false,samples:g.samples,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});rt.texture.colorSpace=T.NoColorSpace;g.R.initRenderTarget(rt);g.rt=rt;stats.boards++;return rt;}
const fbo=(g,many)=>{const q=g.R.properties.get(g.rt);return many&&q.__webglMultisampledFramebuffer||q.__webglFramebuffer;};
function patch(gl){if(gl.r4083)return;const B=gl.bindFramebuffer,Q=gl.drawBuffers;gl.r4083={bind:(t,f)=>B.call(gl,t,f)};gl.bindFramebuffer=function(t,f){return B.call(this,t,f===null&&turned&&turned.gl===gl?turned.to:f);};gl.drawBuffers=function(l){return Q.call(this,turned&&turned.gl===gl&&l.length===1&&l[0]===gl.BACK?[gl.COLOR_ATTACHMENT0]:l);};}
function turn(g){const c=g.R.domElement;patch(g.gl);board(g,c.width,c.height);turned={gl:g.gl,to:fbo(g,true)};g.gl.r4083.bind(g.gl.FRAMEBUFFER,turned.to);}
function back(g){const gl=g.gl,from=turned.to;turned=null;const plain=fbo(g,false);if(from!==plain){gl.r4083.bind(gl.READ_FRAMEBUFFER,from);gl.r4083.bind(gl.DRAW_FRAMEBUFFER,plain);const w=g.rt.width,h=g.rt.height;gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);}gl.r4083.bind(gl.FRAMEBUFFER,null);}
function stop(why){if(why)stats.why=why;stats.off++;show(false);}
// 겹을 계산할 수 있으면 셰이더 이름을, 없으면 null(화면에는 그림만 내고 겹은 CSS 가 얹는다)
function choose(g){const c=g.R.domElement;if(!wanted()||stats.errors>=5)return null;css();const P=update(c,c.clientWidth||c.width,c.clientHeight||c.height);if(!P||!fill(g,P)){if(P)stats.why='무늬 그림 기다림';return null;}return P.dark<1?'group':'veil';}
function finish(t){const g=gpu;if(!turned||!g)return;back(g);let k=null;try{k=choose(g);}catch(e){fail(e);}
 g.U.uScene.value=g.rt.texture;g.mesh.material=g.mats[k||'plain'];g.R.render(g.scene,g.cam);if(k){stats.frames++;stats.why='';show(true);}else stop();}
// 화면 그림판이 가장자리를 매끈하게(MSAA) 만들어졌으면 우리 그림판도 같은 수로 만든다
function start(t){const R=t.renderer,c=R?.domElement;if(!wanted()||stats.errors>=5||!R||t.disposed||c.style.display==='none'||!(c.width>1&&c.height>1)||R.getRenderTarget()!==null)return false;
 if(gpu&&gpu.R!==R)dispose();if(!gpu){const gl=R.getContext();gpu=build(t.T,R,gl.getContextAttributes()?.antialias?Math.min(4,gl.getParameter(gl.MAX_SAMPLES)):0);}return true;}
const MARK={};
function hook(){const t=three();if(!t){show(false);return;}if(t.r4083===MARK)return;t.r4083=MARK;const R=t.renderer,C=R.clear;R.clear=function(...a){if(armed&&!turned&&this.getRenderTarget()===null)try{if(start(t))turn(gpu);}catch(e){fail(e);turned=null;}return C.apply(this,a);};
 for(const k of ['render','showR2091']){const B=t[k];if(typeof B!=='function')continue;t[k]=function(...a){if(armed||this.quietR2092)return B.apply(this,a);armed=true;try{return B.apply(this,a);}finally{armed=false;if(turned)try{finish(this);}catch(e){fail(e);turned=null;G(()=>gpu.gl.r4083.bind(gpu.gl.FRAMEBUFFER,null));stop('오류');}else if(shown)stop('그림판 없음');}};}}
let running=false;function loop(){if(!wanted()){running=false;return;}try{hook();const t=three();if(shown&&(!t||(t.renderer?.domElement||t.canvas)?.style.display==='none'))show(false);}catch(e){fail(e);}requestAnimationFrame(loop);}
// 켜거나 끄면 바로: 켤 때는 모든 값을 처음부터 다시 읽고, 끌 때는 원래 겹이 같은 장면에 돌아온다
function change(){if(!wanted())show(false);else{names='';plan=null;if(!running&&typeof requestAnimationFrame==='function'){running=true;requestAnimationFrame(loop);}}return wanted();}
function set(v){mode=v==='on'?'on':'off';G(()=>mode==='on'?localStorage.setItem(KEY,mode):localStorage.removeItem(KEY));change();return mode;}
function trial(v){trying=!!v;return change();}
window.__STORYWORLD_VEIL_R4083__=Object.freeze({revision:REV,set,trial,release(){if(!wanted())dispose();},on:()=>shown,wanted,pure:Object.freeze({split,color,stops,paint,paints,sample,grade,merge,one,slots,over,DEFS}),inspect:()=>({revision:REV,mode,wanted:wanted(),on:shown,filter,steps:look?.steps?.length,dark:plan?.dark,samples:gpu?.samples,layers:plan?.layers.map(L=>L.key+' '+L.mode+' '+L.op.toFixed(3))||null,...stats,lastError})});
change();
})();
