// R2586 조종 영웅이 맞을 때 튀는 먹피: 납작한 붉은 부채꼴(R190 시트를 돌려 그림) 대신, 무게를 받아 떨어지는 줄기와 방울 그림을 쓴다
//  node r96/qa/r2586/r2586-hurt-ink-cpu-check.cjs      (예전 코드로 견주기: SRC=<예전 client-source>)
const fs=require('fs'),path=require('path'),vm=require('vm'),R96=path.join(__dirname,'../..'),ROOT=path.join(R96,'..'),SRC=process.env.SRC||path.join(R96,'client-source');
let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(v===undefined?'':' '+JSON.stringify(v)));},read=f=>{try{return fs.readFileSync(path.join(SRC,f),'utf8');}catch(_){return '';}};
const old=read('hero-visibility-r350.js'),mine=read('hero-hurt-r2586.js'),SHEET='assets/r2586/blood-ink.webp',H=60;
function game({ready=true,prefs={},ls={},low=false}={}){const draws=[],calls=[],asked=[];let cur=null;const store=new Map(Object.entries({'storyworld.r350.heroVisibility':JSON.stringify({veil:false,ghost:false,order:false,...prefs}),...ls}));
 const st=[{a:1,m:[1,0,0,1,0,0]}],top=()=>st[st.length-1],mul=(p,q)=>[p[0]*q[0]+p[2]*q[1],p[1]*q[0]+p[3]*q[1],p[0]*q[2]+p[2]*q[3],p[1]*q[2]+p[3]*q[3],p[0]*q[4]+p[2]*q[5]+p[4],p[1]*q[4]+p[3]*q[5]+p[5]];
 const ctx={commands:[],save(){st.push({a:top().a,m:[...top().m]});},restore(){if(st.length>1)st.pop();},translate(x,y){top().m=mul(top().m,[1,0,0,1,x,y]);},scale(x,y){top().m=mul(top().m,[x,0,0,y,0,0]);},rotate(r){const c=Math.cos(r),s=Math.sin(r);top().m=mul(top().m,[c,s,-s,c,0,0]);},
  scope(o,f){const p=cur;cur=o;try{f();}finally{cur=p;}},drawImage(im,sx,sy,sw,sh,x,y,w,h){const part=[x,y,w,h];if(im.path===SHEET){/* 칸의 일부만 그려도 칸 전체의 자리로 되돌려 잰다 */const C=192,cx=Math.floor(sx/C)*C,cy=Math.floor(sy/C)*C,z=w/sw,v=h/sh;x-=(sx-cx)*z;y-=(sy-cy)*v;w=C*z;h=C*v;sx=cx;sy=cy;}const m=top().m,at=(u,v)=>[m[0]*u+m[2]*v+m[4],m[1]*u+m[3]*v+m[5]];draws.push({part:[[part[0],part[1]],[part[0]+part[2],part[1]],[part[0]+part[2],part[1]+part[3]],[part[0],part[1]+part[3]]].map(q=>at(...q)),path:im.path,sx,sy,sw,sh,p:[at(x,y),at(x+w,y),at(x+w,y+h),at(x,y+h)],a:top().a,owner:cur,filter:top().f});ctx.commands.push({});},
  set globalAlpha(v){top().a=v;},get globalAlpha(){return top().a;},set filter(v){top().f=v;},get filter(){return top().f||'none';},globalCompositeOperation:'source-over'};
 const g={console,Math:Object.assign(Object.create(Math),{random:(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})()}),performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,clearInterval(){},clearTimeout(){},Date,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},document:{readyState:'complete',addEventListener(){},createElement:()=>({getContext:()=>null,style:{}})},
  time:10,started:true,loading:false,modal:null,settings:{lowFx:low},effects:[],room:{enemies:[]},player:{hero:'slayer',x:5,y:5,hp:100,invincible:0},maxHP:()=>100,actorHeight:()=>H,project:(x,y)=>({x:x*40-y*40,y:x*20+y*20}),ctx,
  readyImage:p=>ready&&(p!==SHEET||ready!=='no-ink')?{image:{path:p,naturalWidth:1920,naturalHeight:576}}:null,ensureImages:p=>{asked.push(...p);return Promise.resolve();},drawEffect(e){calls.push(e);},hurt(d){if(g.player.invincible>0)return 'invincible';g.player.hp-=d;return 'hit';},tick(){},enterRegion:async()=>true,addEventListener(){}};
 g.window=g;g.globalThis=g;vm.createContext(g);vm.runInContext(old,g,{filename:'r350'});if(mine)vm.runInContext(mine,g,{filename:'r2586'});
 const frame=dt=>{g.time+=dt;g.tick(dt);draws.length=0;for(const e of[...g.effects])g.drawEffect(e);return draws.map(d=>({...d}));};
 const hit=(d,src)=>{g.hurt(d,src);return frame(1/60);};return{g,frame,hit,calls,asked,store};}
const box=d=>{const x=d.p.map(q=>q[0]),y=d.p.map(q=>q[1]);return{x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y),w:Math.hypot(d.p[1][0]-d.p[0][0],d.p[1][1]-d.p[0][1])};};
const ink=L=>L.filter(d=>d.path===SHEET),from=d=>{/* 칸 안의 맞은 자리(.24,.46)가 화면 어디인가 */const[a,b,,c]=d.p;return[a[0]+(b[0]-a[0])*.24+(c[0]-a[0])*.46,a[1]+(b[1]-a[1])*.24+(c[1]-a[1])*.46];},aim=d=>Math.atan2(d.p[1][1]-d.p[0][1],d.p[1][0]-d.p[0][0]),fall=d=>d.p[3][1]-d.p[0][1];
const feet=g=>g.project(g.player.x,g.player.y);
{// ① 새 그림만, 방향
 const S=game(),L=S.hit(8,{x:4,y:6});ok(ink(L).length>=1&&L.every(d=>d.path===SHEET),'맞으면 새 먹피 그림만 그린다(납작한 부채꼴 그림은 안 씀)',L.map(d=>d.path));
 const dir=(sx,sy)=>{const T=game(),d=ink(T.hit(8,{x:5+sx,y:5+sy}))[0];if(!d)return null;const a=T.g.project(5+sx,5+sy),b=feet(T.g);return{away:b.x-a.x,x:Math.cos(aim(d)),tilt:Math.abs(Math.asin(Math.sin(aim(d))))*180/Math.PI,fall:fall(d)/Math.hypot(d.p[3][0]-d.p[0][0],d.p[3][1]-d.p[0][1])};};
 const D=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2+.01;D.push(dir(Math.cos(a)*1.5,Math.sin(a)*1.5));}
 ok(D.every(d=>d&&(Math.abs(d.away)<12||Math.sign(d.x)===Math.sign(d.away))),'때린 적의 반대쪽으로 튄다(열여섯 방향)',D.map(d=>d&&Math.sign(d.x)));
 ok(D.every(d=>d&&d.tilt<=32&&d.fall>.8),'기울여도 32도 안쪽이고 위아래가 뒤집히지 않는다(방울이 늘 아래로 떨어지게)',D.map(d=>d&&+d.tilt.toFixed(0)));
 ok(new Set(D.map(d=>d&&d.tilt.toFixed(0))).size>=4,'때린 쪽에 따라 조금씩 다르게 기운다');}
{// ② 자리와 크기
 const S=game(),d=ink(S.hit(8,{x:4,y:6}))[0],f=feet(S.g);if(d){const o=from(d),u=(f.y-o[1])/H;ok(u>.42&&u<.66,'맞은 자리는 가슴에서 배 사이(얼굴 아래)',+u.toFixed(2));ok(Math.abs(o[0]-f.x)/H>=.06&&Math.sign(o[0]-f.x)===Math.sign(Math.cos(aim(d))),'튀는 쪽 옆구리에서 나온다(가슴 한가운데를 덮지 않게)',+((o[0]-f.x)/H).toFixed(2));}else{ok(false,'맞은 자리는 가슴에서 배 사이(얼굴 아래)');ok(false,'튀는 쪽 옆구리에서 나온다(가슴 한가운데를 덮지 않게)');}
 const w=k=>{const T=game(),q=T.hit(k,{x:4,y:6}).filter(x=>x.path===SHEET);return q.length?Math.max(...q.map(x=>box(x).w))/H:0;},a=w(2),b=w(8),c=w(40);ok(a>=.75&&b>a&&c>b&&c<=1.75,'피해가 클수록 크게, 가장 커도 키의 1.75배 칸 안',[a,b,c].map(x=>+x.toFixed(2)));
 const rows=k=>{const s=new Set(),T=game();for(let i=0;i<8;i++){T.g.time+=1;T.g.player.hp=100;for(const q of ink(T.hit(k,{x:4,y:6})))s.add(q.sy);}return[...s].sort((x,y)=>x-y);};const r1=rows(4),r2=rows(30);ok(r1.length===2&&!r1.includes(384)&&r2.includes(384),'얕게 맞으면 두 그림을 번갈아, 크게 맞으면 큰 그림',[r1,r2]);}
{// ③ 시간: 열 장이 차례로, 끝나면 사라짐, 초당 장수와 무관
 const play=fps=>{const S=game();S.g.hurt(8,{x:4,y:6});const c=[];let last=0;for(let t=0;t<1.2;t+=1/fps){const d=ink(S.frame(1/fps))[0];if(d){c.push(d.sx/192);last=t;}}return{c,last,left:S.g.effects.length};},P=[15,30,60,144].map(play);
 ok(P.every(p=>p.c.length&&p.c.every((x,i)=>Number.isInteger(x)&&x>=0&&x<10&&(!i||x>=p.c[i-1]))),'그림 열 장이 앞에서 뒤로만 넘어간다');ok(new Set(P[2].c).size===10,'초당 60장이면 열 장을 모두 보인다',new Set(P[2].c).size);
 ok(P.every(p=>p.last>.24&&p.last<.5&&p.left===0),'.25~.5초 만에 끝나고 아무것도 안 남긴다',P.map(p=>+p.last.toFixed(2)));
 const S=game();S.hit(8,{x:4,y:6});const a=ink(S.frame(0))[0],b=ink(S.frame(0))[0];ok(!!a&&a.sx===b?.sx&&a.p[0][0]===b.p[0][0],'멈춘 화면에서는 그림도 멈춘다');
 const T=game();T.g.hurt(8,{x:4,y:6});T.frame(1/60);const p0=ink(T.frame(1/60))[0];T.g.player.x+=2;const p1=ink(T.frame(1/60))[0];ok(!!p0&&!!p1&&Math.abs(from(p0)[0]-from(p1)[0])<1,'점멸해도 피는 맞은 자리에 남는다');}
{// ④ 짙기와 임자(R1369 가 적중 그림으로 알아보게)
 const L=game().hit(20,{x:4,y:6}),I=ink(L);ok(I.length&&I.every(d=>d.owner?.kind==='effect'&&d.owner.r350===true&&d.owner.r350blood===true&&/^r350:blood:/.test(d.owner.id)),'임자 표시는 예전 피 그림과 같다(짙기 규칙과 그리는 차례가 그대로 걸림)',I[0]?.owner?.id);
 ok(I.length&&I.every(d=>!d.filter||d.filter==='none'),'색을 바꾸는 필터를 쓰지 않는다(그림에 이미 칠해져 있음)');}
{// ④-2 짙기 규칙 R1369 는 효과의 나이로 '적중 첫 .1초'를 알고, 몸 상자를 덮는 네모가 크면 옅게 한다 → 맞을 때마다 나이 0 에서 시작, 빈 자리는 안 그림
 const S=game(),ages=[],over=[];for(let i=0;i<4;i++){S.g.time+=.25+i*.6;S.g.player.hp=100;const L=ink(S.hit(i%2?30:6,{x:4,y:6})),E=S.g.effects.filter(e=>L.length&&/r2586/.test(e.type||''));ages.push(E.length?Math.min(...E.map(e=>e.age)):null);
  for(let k=0;k<20;k++){const f=feet(S.g),b={x0:f.x-H*.25,x1:f.x+H*.25,y0:f.y-H*.95,y1:f.y-H*.05};for(const d of ink(S.frame(1/60))){const x=d.part.map(q=>q[0]),y=d.part.map(q=>q[1]);over.push(Math.max(0,Math.min(b.x1,Math.max(...x))-Math.max(b.x0,Math.min(...x)))*Math.max(0,Math.min(b.y1,Math.max(...y))-Math.max(b.y0,Math.min(...y)))/(H*.5*H*.9));}}}
 ok(ages.every(a=>a!==null&&a>=0&&a<.03),'맞을 때마다 효과의 나이가 0 에서 시작한다(두 번째부터 옅어지지 않게)',ages);ok(over.length>30&&Math.max(...over)<.34,'그리는 네모가 몸 상자를 3분의 1 넘게 덮지 않는다',+Math.max(...over).toFixed(2));}
{// ④-3 진짜 짙기 규칙(fx-alpha-rules-r1369.js)이 몸을 덮는 고리(≤.333)가 아니라 적중 그림으로 본다
 const src=read('fx-alpha-rules-r1369.js'),g={console,Math,Date,Map,Set,WeakMap,WeakSet,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,requestAnimationFrame:()=>0,localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};g.window=g;g.globalThis=g;let R=null;try{vm.createContext(g);vm.runInContext(src,g);R=g.__STORYWORLD_FX_ALPHA_R1369__;}catch(e){console.log(String(e));}
 const S=game(),d=ink(S.hit(20,{x:4,y:6}))[0],e=S.g.effects.find(q=>/r2586/.test(q.type||''));const cat=d&&R?R.classify({kind:'image',owner:d.owner,sourcePath:'https://x/'+SHEET,r1369fx:{type:e?.type,age:0}}):null;ok(cat==='hit','짙기 규칙이 적중 그림으로 본다(몸을 덮는 고리로 보면 두 배 옅어짐)',cat);}
{// ④-4 다리에 겹쳐 뜨던 옛 도형 불꽃은 걷고, 때린 것의 성질을 알리는 그림과 막은 불꽃, 적에게 뜨는 불꽃은 그대로 둔다
 const px=(k,o={})=>({type:'pxfSprite',pxfKey:k,pxfStage:'hit',pxfSide:'enemy',pxfEvent:'pxf-hurt:3',...o}),through=(S,e)=>{S.calls.length=0;S.g.drawEffect(e);return S.calls.includes(e);},S=game(),W=game({ready:'no-ink'}),O=game({ls:{'storyworld.r2586.hurt':'off'}});
 ok(!through(S,px('melee-spark'))&&!through(S,px('extra-01')),'맞을 때 동그라미와 십자 도형 불꽃을 겹쳐 그리지 않는다');
 ok(['pxf-10','pxf-08','pxf-12','pxf-31'].every(k=>through(S,px(k)))&&through(S,px('pxf-06',{pxfStage:'parry',pxfSide:'player'}))&&through(S,px('melee-spark',{pxfSide:'player',pxfEvent:'pxf-hit:2'}))&&through(S,{type:'other'}),'불·번개·어둠, 막은 불꽃, 적에게 뜨는 불꽃은 그대로');
 ok(through(W,px('melee-spark'))&&through(O,px('melee-spark')),'먹피 그림이 없거나 끄면 예전 불꽃 그대로');}
{// ⑤ 여러 번, 안 맞음, 낮은 설정, 쓰러짐
 const S=game();let most=0;for(let i=0;i<40;i++){S.g.time+=.03;S.g.player.hp=100;most=Math.max(most,ink(S.hit(6,{x:4,y:6})).length);}ok(most>=2&&most<=3,'연달아 맞아도 한 번에 세 장까지',most);
 const T=game({low:true});let l=0;for(let i=0;i<40;i++){T.g.time+=.03;T.g.player.hp=100;l=Math.max(l,ink(T.hit(6,{x:4,y:6})).length);}ok(l===1,'간단한 이펙트 설정에서는 한 장',l);
 const U=game();U.g.player.invincible=1;ok(U.hit(20,{x:4,y:6}).length===0,'무적이라 안 다치면 피도 없다');
 const V=game();V.hit(8,{x:4,y:6});V.g.enterRegion('x');return0(V);}
function return0(V){Promise.resolve().then(()=>Promise.resolve()).then(()=>setImmediate(()=>{ok(ink(V.frame(1/60)).length===0,'다른 곳으로 옮기면 치운다');rest();}));}
function rest(){
 const A=game({ready:'no-ink'}),La=A.hit(8,{x:4,y:6});ok(ink(La).length===0&&A.asked.includes(SHEET),'그림이 아직 안 왔으면 부르기만 한다',A.asked.length);
 const B=game({prefs:{blood:false}});ok(B.hit(20,{x:4,y:6}).length===0,'피를 끈 설정이면 안 그린다');
 const C=game({ls:{'storyworld.r2586.hurt':'off'}}),Lc=C.hit(8,{x:4,y:6});ok(Lc.length>0&&ink(Lc).length===0,'끄는 스위치를 쓰면 예전 그림',Lc.map(d=>path.basename(d.path)));
 const D=game();D.g.player.hp=100;D.g.frameHp=D.g.player.hp;D.hit(8,null);ok(D.g.player.hp===92&&D.g.player.x===5&&D.g.player.y===5&&D.g.player.invincible===0,'체력과 자리는 건드리지 않는다');
 ok(!/drop-shadow|blur\(|createRadialGradient|\.arc\(|\.ellipse\(|fillRect/.test(mine)&&mine.length>0,'도형을 그리지 않는다(그림만)');
 // ⑥ 그림과 배포 자리
 let im=null;try{const b=fs.readFileSync(path.join(R96,'runtime-text',SHEET));const t=b.toString('latin1',12,16);im={bytes:b.length,size:t==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:null};}catch(_){}ok(!!im&&im.size?.[0]===1920&&im.size[1]===576&&im.bytes<9e4,'그림판 1920×576, 90KB 아래',im);
 const page=fs.readFileSync(path.join(R96,'runtime-text/index.html'),'utf8'),at=f=>page.indexOf('"./'+f+'"');ok(at('hero-hurt-r2586.js')>0&&at('hero-visibility-r350.js')>0&&page.split('"./hero-hurt-r2586.js"').length===2,'페이지가 한 번만 부른다(차례는 상관없음: R350 이 맞을 때마다 찾는다)');
 const has=(f,t)=>{try{return fs.readFileSync(path.join(ROOT,f),'utf8').includes(t);}catch(_){return false;}};ok(has('scripts/verify-r96-public.py','hero-hurt-r2586.js')&&has('.github/workflows/pages.yml','r96/qa/r2586/r2586-hurt-ink-cpu-check.cjs')&&has('r96/runtime-manifest.json','hero-hurt-r2586.js')&&has('r96/runtime-manifest.json','r2586/blood-ink.webp'),'공개판 확인 목록·CI·배포 목록에 있다');
 ok(['hero-visibility-r350.js','hero-hurt-r2586.js','decode-ahead-r1714.js'].every(f=>{try{return fs.readFileSync(path.join(R96,'client-source',f),'utf8')===fs.readFileSync(path.join(R96,'runtime-text',f),'utf8');}catch(_){return false;}}),'게임에 드는 사본이 원본과 같다');ok(read('decode-ahead-r1714.js').includes('r2586/blood-ink.webp'),'미리 풀어 두는 목록에 있다');
 console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);}
