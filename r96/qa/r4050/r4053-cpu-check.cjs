// R4053 몸 빛깔 지키기: 화면 전체에 덮는 부별 공기 색(R123 rust, 섞기 'color')이 영웅·몹·바닥을 한 황토색으로 만들던 것을 몸에서만 되돌리는지 CPU 검사(사용자 2026-12-31 "처음 1~2시간 + 주요 보스전, 전투 시야 기준" 70 이상).
//  화면 값은 헤드리스 촬영(body-sep.py), 실기기 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},eq=(a,b,m)=>ok(a===b,m+' '+a+' / '+b),near=(a,b,m,e=1e-6)=>ok(Math.abs(a-b)<=e,m+' '+a+' / '+b);
const FILE='client-source/body-tone-r4053.js';if(!fs.existsSync(path.join(R,FILE))){console.log('R4053 cpu-check FAIL 파일 없음 '+FILE);process.exit(1);}
const src=rd(FILE),act=rd('client-source/actor-light-r4050.js');
function make({ls={},bg='rgba(130, 40, 20, 0.204)',mode='color',display='block',light=true,host=true,vis=''}={}){const win={},got=[],timers=[];win.window=win;const rust={style:{background:bg,mixBlendMode:mode}},H={style:{display,visibility:vis},querySelector:s=>/rust/.test(s)?rust:null};let reads=0;
 if(light)win.__STORYWORLD_ACTOR_LIGHT_R4050__={undo:(...a)=>{got.push(a);return true;}};const S={host};
 const sb={window:win,Math,console,localStorage:{getItem:k=>ls[k]??null,setItem(k,v){ls[k]=String(v);}},setInterval:(f,ms)=>{timers.push([f,ms]);return 1;},document:{getElementById:id=>{reads++;return id==='darkR123'&&S.host?H:null;}}};
 vm.createContext(sb);vm.runInContext(src,sb);return{win,sb,got,rust,H,S,ls,timers,tick:(k=1)=>{for(let i=0;i<k;i++)timers.forEach(t=>t[0]());},api:win.__STORYWORLD_BODY_TONE_R4053__};}
// ① 덮는 색을 읽어 넘긴다
{const w=make();w.tick(40);const a=w.got.at(-1);ok(a&&a[0].length===3,'빛깔 세 값');near(a[0][0],130/255,'빨강',1e-3);near(a[0][2],20/255,'파랑',1e-3);near(a[1],.204,'세기',.004);ok(w.timers.every(t=>t[1]>=100),'장면마다 읽지 않음');const m=w.got.length;w.tick(20);eq(w.got.length,m,'그대로면 다시 안 넘김');
 w.rust.style.background='rgba(60,30,120,.3)';w.tick();const b=w.got.at(-1);ok(b[1]>.204&&b[1]<.3,'빛깔이 바뀔 때 툭 안 바뀜 '+b[1]);w.tick(60);near(w.got.at(-1)[1],.3,'끝내 따라감',.004);}
// ② 색을 덮지 않는 때는 아무 일도 안 한다
for(const [o,m] of [[{mode:'soft-light'},'부별 빛이 없는 곳(부드러운 빛)'],[{display:'none'},'겹이 꺼진 곳'],[{vis:'hidden'},'겹이 숨은 곳'],[{host:false},'겹이 없음'],[{bg:''},'빛깔이 없음'],[{bg:'none'},'none'],[{bg:'rgba(1,2,3)'},'세기가 없음'],[{ls:{'storyworld.r4053.bodyTone':'off'}},'꺼 둠']]){const w=make(o);w.tick(40);ok(!w.got.some(a=>a[1]>0),m+' → 0');}
{const w=make({light:false});w.tick(5);eq(w.api.inspect().stats.errors,0,'R4050 이 없어도 오류 없음');const q=make();q.tick(40);q.S.host=false;q.tick(60);eq(q.got.at(-1)[1],0,'겹이 사라지면 0 으로');q.S.host=true;q.tick(60);ok(q.got.at(-1)[1]>.2,'다시 서면 다시');q.api.set(false);eq(q.got.at(-1)[1],0,'끄면 바로 0');eq(q.ls['storyworld.r4053.bodyTone'],'off','끔을 기억');q.api.set(true);q.tick(60);ok(q.got.at(-1)[1]>.2,'다시 켬');}
{const w=make(),a=w.api;vm.runInContext(src,w.sb);eq(w.win.__STORYWORLD_BODY_TONE_R4053__,a,'한 번만');ok(!/Math\.random/.test(src)&&!/\bplayer\.\w+\s*=[^=]|\.hp\s*[-+]?=[^=]/.test(src),'난수·판정 안 건드림');}
// ③ 셰이더 셈을 그대로 돌려, 브라우저가 'color' 로 덮은 뒤의 색을 견준다
{const a=act.indexOf('vec3 r4053Un('),b=act.indexOf('}',act.indexOf('return',a)),body=act.slice(act.indexOf('{',a)+1,b);ok(a>0,'되돌리는 셈을 찾음');
 if(a>0){const js=body.replace(/dot\(c,vec3\([^)]*\)\)/g,'Y').replace(/r4053K\.w/g,'A').replace(/r4053K\.(rgb|xyz)/g,'K').replace(/r4053M\.x/g,'M').replace(/r4053M\.y/g,'N').replace(/\bfloat /g,'let ');ok(!/vec3|\.[rgbxyzw]\b/.test(js),'한 값으로 바꿈 '+js.slice(0,160));
 const un=new Function('c','self','Y','K','A','M','N','clamp','min','max','mix',js),cl=(v,p,q)=>Math.min(q,Math.max(p,v)),lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
 const setLum=(s,y)=>{const l=lum(s);let c=s.map(v=>v+y-l);const L=lum(c),mn=Math.min(...c),mx=Math.max(...c);if(mn<0)c=c.map(v=>L+(v-L)*L/(L-mn));if(mx>1)c=c.map(v=>L+(v-L)*(1-L)/(mx-L));return c;},cover=(c,S,a2)=>{const o=setLum(S,lum(c));return c.map((v,i)=>v*(1-a2)+o[i]*a2);};
 const fix=(c,S,A,self)=>{const l=lum(S),K=S.map(v=>v-l),M=1/Math.max(.001,-Math.min(...K)),N=1/Math.max(.001,...K),Y=lum(c);return c.map((v,i)=>un(v,self,Y,K[i],A,M,N,cl,Math.min,Math.max,(p,q,t)=>p+(q-p)*t));},dist=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
 const AIR=[[130/255,40/255,20/255],[60/255,30/255,120/255],[20/255,60/255,90/255]],BODY=[[.85,.82,.76],[.5,.48,.45],[.25,.22,.2],[.6,.4,.3],[.35,.3,.5]];
 for(const S of AIR)for(const c of BODY){for(const [self,least,who] of [[0,.75,'영웅'],[1,.4,'몹']]){const bad=dist(cover(c,S,.204),c),f=fix(c,S,.204,self),good=dist(cover(f,S,.204),c);if(bad>.02)ok(good<=bad*(1-least)+.004,who+' '+c+' 덮은 뒤에도 제 빛깔 '+bad.toFixed(3)+' → '+good.toFixed(3));near(lum(f),lum(c),who+' 밝기는 그대로',.02);ok(f.every(v=>v>=0&&v<=1),'범위 안');}
  fix(c,S,0,0).forEach((v,i)=>near(v,c[i],'세기 0 이면 그대로',1e-6));}
 for(const c of [[0,0,0],[1,1,1],[.02,.02,.02]]){const f=fix(c,AIR[0],.35,0);ok(f.every(v=>Number.isFinite(v)&&v>=0&&v<=1),'끝값 '+c);}
 ok(dist(cover(fix([.5,.48,.45],AIR[0],.204,1),AIR[0],.204),[.5,.48,.45])>dist(cover(fix([.5,.48,.45],AIR[0],.204,0),AIR[0],.204),[.5,.48,.45]),'몹은 영웅보다 방의 공기에 더 물듦(영웅이 먼저 읽힘)');}}
// ⑤ 따뜻한 공기가 덮인 방에서만 그늘이 서늘해진다. 보랏빛·푸른 방은 심사를 지난 그림 그대로다. 셰이더 글을 채널마다 돌려 본다
{const a=act.indexOf('float h=r4053K.w>0.?'),b=act.indexOf(';',act.indexOf('c=mix(c,dot(c,Y)*',a))+1;ok(a>0&&b>a,'서늘한 그늘 셈을 찾음');if(a>0){
 const w={};w.window=w;const sb={window:w,Math,localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>1,document:{}};vm.createContext(sb);vm.runInContext(act,sb);const Q=w.__STORYWORLD_ACTOR_LIGHT_R4050__.pure.RULE,f=v=>Number(v).toFixed(3);
 const js=act.slice(a,b).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\$\{v3\(RULE\.cool\)\}/g,'COOL').replace(/\$\{f\(RULE\.(\w+)\)\}/g,(_,k)=>f(Q[k])).replace('float h=','let h=').replace(/r4053K\.([xzw])/g,(_,k)=>'K'+k).replace('dot(c,Y)','L').replace(/\be\.([rb])\b/g,(_,k)=>'E'+k).replace(/\bl\b/g,'EL')+'return [c,h];';ok(!/\$|vec3/.test(js),'값으로 바꿈 '+js.slice(0,120));
 const cl=(v,p,q)=>Math.min(q,Math.max(p,v)),g=new Function('c','L','COOL','Kx','Kz','Kw','self','key','clamp','mix','smoothstep','Er','Eb','EL','max',js),run=(c,K,A,self,key,E=[1.1,.9,.6])=>{const L=.2126*c[0]+.7152*c[1]+.0722*c[2],o=c.map((v,i)=>g(v,L,Q.cool[i],K[0],K[2],A,self,key,cl,(p,q,t)=>p+(q-p)*t,(p,q,v2)=>{const t=cl((v2-p)/(q-p),0,1);return t*t*(3-2*t);},E[0],E[2],.2126*E[0]+.7152*E[1]+.0722*E[2],Math.max));return [o.map(v=>v[0]),o[0][1]];};
 const EMBER=[.256,-.097,-.176],VIOLET=[.05,-.07,.28],c=[.5,.42,.34],warm=v=>v[0]-v[2],Y=v=>.2126*v[0]+.7152*v[1]+.0722*v[2];
 for(const self of [0,1])for(const key of [-1,-.2,.3,.9]){const [v,h]=run(c,VIOLET,.2,self,key);eq(h,0,'보랏빛 방은 0');v.forEach((x,i)=>near(x,c[i],'보랏빛 방은 그대로'));const [z]=run(c,EMBER,0,self,key);z.forEach((x,i)=>near(x,c[i],'덮는 색이 없으면 그대로'));const [e]=run(c,EMBER,.2,self,key);near(Y(e),Y(c),'밝기는 그대로',.02);ok(warm(e)<warm(c),'불빛 방에서는 서늘해짐 '+warm(e).toFixed(3));}
 // 같은 부의 방은 공기 색이 모두 같다(거미굴도 덮는 색은 붉다). 몸에 실제로 닿는 빛이 보랏빛·푸른빛이면 서늘하게 식히지 않는다(심사를 지난 보랏빛 스밈을 지킨다)
 for(const self of [0,1])for(const key of [-1,-.2,.3,.9])for(const E of [[.55,.45,.95],[.3,.4,.7],[.02,.02,.06]]){const [v,h]=run(c,EMBER,.2,self,key,E);eq(h,0,'보랏빛이 닿는 몸은 0 '+E);v.forEach((x,i)=>near(x,c[i],'보랏빛이 닿는 몸은 그대로'));}
 {const hs=[[.6,.5,.9],[.6,.55,.62],[.7,.6,.6],[.9,.7,.5],[1.4,.9,.4]].map(E=>run(c,EMBER,.2,1,-.5,E)[1]);ok(hs.every((v,i)=>!i||v>=hs[i-1])&&hs[0]===0&&hs[4]>.95&&hs[2]>0&&hs[2]<hs[4],'빛이 따뜻할수록 차차(뚝 끊기지 않게) '+hs.map(v=>v.toFixed(2)));ok(Number.isFinite(run(c,EMBER,.2,1,0,[0,0,0])[1]),'빛이 없어도 셈이 선다');}
 ok(warm(run(c,EMBER,.2,1,-.5)[0])<warm(run(c,EMBER,.2,1,.9)[0])-.03,'그늘이 볕보다 서늘(따뜻한 볕, 서늘한 그늘)');ok(warm(run(c,EMBER,.2,1,-.5)[0])<warm(run(c,EMBER,.2,0,-.5)[0]),'영웅은 몹보다 제 빛깔을 더 지킴');}}
// ⑥ 서늘한 윗선은 이미 밝은 곳을 더 태우지 않는다(심사 기준: 영웅 둘레 200 넘는 넓이 3% 아래). 어두운 몸에는 그대로 걸린다
{const i=act.indexOf('float r4053Sky('),b=act.indexOf('}',i);ok(i>0,'윗선 누르기 셈을 찾음');if(i>0){const g=new Function('m','h','max','mix','clamp',act.slice(act.indexOf('{',i)+1,b).replace(/\bfloat /g,'let ')),run=(m,h)=>g(m,h,Math.max,(p,q,t)=>p+(q-p)*t,(v,p,q)=>Math.min(q,Math.max(p,v)));
 for(const m of [0,.3,.6,.9,1])eq(run(m,0),1,'따뜻한 방이 아니면 예전 그대로 '+m);ok(run(.2,1)>.9,'어두운 몸에는 거의 그대로 '+run(.2,1));ok(run(.75,1)<.12,'밝은 곳에는 거의 안 얹음 '+run(.75,1));eq(run(1,1),0,'하얀 곳에는 0');let q=2;for(let m=0;m<=1;m+=.05){const v=run(m,1);ok(v<=q+1e-9&&v>=0,'밝을수록 줄기만 '+m.toFixed(2));q=v;}}
 ok(/r4053Sky\(max\(c\.r,max\(c\.g,c\.b\)\),h\)/.test(act),'윗선에 씀');}
// ⑦ 불빛 방에 몰린 하얀 몹은 한 걸음 물러난다: 아주 밝은 결만 눌러 영웅이 먼저 읽히고, 맞는 순간에도 하얗게 뜨지 않는다. 영웅과 어두운 몸은 그대로
{const i=act.indexOf('float r4053Calm('),b=act.indexOf('}',i);ok(i>0,'하얀 몹 누르기 셈을 찾음');if(i>0){const g=new Function('y','h','self','smoothstep',act.slice(act.indexOf('{',i)+1,b)),run=(y,h,q)=>g(y,h,q,(p,r,v)=>{const t=Math.min(1,Math.max(0,(v-p)/(r-p)));return t*t*(3-2*t);});
 for(const y of [0,.3,.6,.9,1]){eq(run(y,1,0),1,'영웅은 그대로 '+y);eq(run(y,0,1),1,'따뜻한 방이 아니면 그대로 '+y);}eq(run(.4,1,1),1,'어두운 몹은 그대로');ok(run(.85,1,1)<=.88&&run(.85,1,1)>=.78,'하얀 결은 조금만 누름 '+run(.85,1,1));let q=0;for(let y=0;y<=1.001;y+=.02){const v=y*run(y,1,1);ok(v>=q-1e-9,'밝은 차례는 안 뒤집힘 '+y.toFixed(2));q=v;}ok(q<=.86,'가장 밝은 곳도 .86 아래 '+q.toFixed(2));}
 ok(/c\*=r4053Calm\(dot\(c,Y\),h,self\);\s*return c;/.test(act),'타격 빛까지 받은 뒤 마지막에 누름');}
// ⑧ R4057 심사 권고(12-31): 불빛 방 몹의 볕 받는 윗면에는 그 불빛 빛깔이 조금(10~15%) 남는다. 그늘·옆면·영웅·다른 방은 그대로, 밝기도 그대로
{const i=act.indexOf('float r4057Top('),b=act.indexOf('}',i);ok(i>0,'볕 받는 윗면 셈을 찾음');if(i>0){const g=new Function('h','self','up','key','smoothstep',act.slice(act.indexOf('{',i)+1,b)),run=(...q)=>g(...q,(p,r,v)=>{const t=Math.min(1,Math.max(0,(v-p)/(r-p)));return t*t*(3-2*t);});
 for(const u of [-1,0,.5,1])for(const k of [-1,0,.5,1]){eq(run(1,0,u,k),0,'영웅은 0');eq(run(0,1,u,k),0,'따뜻한 방이 아니면 0');const v=run(1,1,u,k);ok(v>=0&&v<=1,'몫 '+v);}
 eq(run(1,1,1,1),1,'볕 받는 윗면은 다');eq(run(1,1,0,1),0,'옆면은 0');eq(run(1,1,1,-.2),0,'그늘은 0');ok(run(1,1,.35,.6)>0&&run(1,1,.35,.6)<1,'사이는 차차');ok(run(.5,1,1,1)>0&&run(.5,1,1,1)<run(1,1,1,1),'빛이 덜 따뜻하면 덜');
 const w={};w.window=w;vm.runInNewContext(act,{window:w,Math,localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>1,document:{}});const k=w.__STORYWORLD_ACTOR_LIGHT_R4050__.pure.RULE.top;ok(k>=.4&&k<=.6,'섞는 몫 '+k);/* 화면에서 잰 값: .14 는 안 보이고(붉음 변화 1), .5 에서 바뀐 점의 붉음(R-B)이 33→43, 제 밝기의 14% = 권고한 10~15% */
 const line=act.match(/c=mix\(c,dot\(c,Y\)\*clamp\(e\/max\(l,\.001\),\.45,1\.6\),r4053M\.z\*r4057Top\(h,self,w\.y,key\)\);/);ok(line,'윗면에 씀, 밝기는 그대로(제 밝기 × 빛깔)');ok(act.indexOf(line?.[0])<act.indexOf(' c=r4052Hit(c,n);c*=r4053Calm'),'타격 빛보다 먼저');}}
// ④ 연결
{const F='body-tone-r4053.js',h=rd('runtime-text/index.html'),ROOT=path.join(R,'..'),tag=f=>h.indexOf('<script src="./'+f+'"></script>');ok(fs.existsSync(path.join(R,'runtime-text',F))&&rd('runtime-text/'+F)===src,'원본 = 배포본');ok(rd('runtime-text/actor-light-r4050.js')===act,'R4050 도 원본 = 배포본');ok(tag(F)>tag('actor-light-r4050.js')&&tag('actor-light-r4050.js')>0,'태그 차례');
 ok(rd('runtime-manifest.json').includes(F),'목록');ok(fs.readFileSync(path.join(ROOT,'scripts/verify-r96-public.py'),'utf8').includes(F),'공개 검사 목록');ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r4053-cpu-check.cjs'),'자동 검사 줄');}
console.log('R4053 cpu-check '+(fail?'FAIL '+(n-fail)+'/'+n:'OK '+n+'/'+n));process.exit(fail?1:0);
