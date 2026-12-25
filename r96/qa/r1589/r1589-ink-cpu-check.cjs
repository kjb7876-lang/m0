// R1589 환도 확률 발동 「묵월」(날아가는 먹 초승달)의 그림 — 회색 유리판처럼 보이던 흠 고치기. 피해·판정·속도·사거리는 그대로.
//  재는 것: 가짜 엔진에서 묵월을 터뜨리고 60장면으로 돌리며, 그리기 호출이 실제로 받은 변환(이동·회전·배율)으로 화면 자리를 되짚는다.
//   A 초승달 뒤에 막대가 없다: 옛 그림은 붓 꼬리가 거꾸로라 뭉툭한 네모가 뒤에 남았고, 바로 놓아도 진짜 게임에서는 닻처럼 보였다   B 흩날리는 결은 뒤쪽에만, 초승달보다 옅게
//   C 태어날 때 영웅을 덮지 않음(작게 나와 앞에서 커짐)   D 먹 몸은 어둡고 테두리는 밝음(밝은 바닥·어두운 바닥 모두)   E 그림 수·필터·오류
//   F 판정은 그대로: 맞은 적·맞은 순간·피해가 예전 식과 같음
//  node r96/qa/r1589/r1589-ink-cpu-check.cjs     (옛 코드로 견주려면 SRC88=<옛 client-source 폴더>)
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..'),F='hwando-ink-r945.js',src=fs.readFileSync(path.join(process.env.SRC88||path.join(R,'client-source'),F),'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m);};
const Hh=60,TILE=32,FA=1/3;// 영웅 키(화면 점), 한 칸, 마지막 불투명도(공통 규칙 R1369 뒤에 화면에 남는 몫)
function engine({enemies=[],low=false}={}){const hits=[],draws=[];let clock=10;const W={};
 const M0=[1,0,0,1,0,0],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const ctx={m:M0.slice(),st:[],filter:'none',globalAlpha:1,globalCompositeOperation:'source-over',commands:[],
  save(){this.st.push([this.m.slice(),this.filter,this.globalAlpha]);},restore(){const s=this.st.pop();if(s)[this.m,this.filter,this.globalAlpha]=[s[0],s[1],s[2]];},
  translate(x,y){this.m=mul(this.m,[1,0,0,1,x,y]);},rotate(a){this.m=mul(this.m,[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);},scale(a,b){this.m=mul(this.m,[a,0,0,b,0,0]);},setTransform(){},
  drawImage(im,...r){const [sx,sy,sw,sh,dx,dy,dw,dh]=r.length===8?r:[0,0,im.width,im.height,...r];const m=this.m,at=(u,v)=>{const x=dx+(u-sx)/sw*dw,y=dy+(v-sy)/sh*dh;return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];};
   const cmd={owner:{kind:'scene',id:'scene'},style:{globalAlpha:this.globalAlpha}};draws.push({cmd,src:String(im.src||im.__storyworldStaticSource?.path||''),filter:this.filter,alpha:this.globalAlpha,cell:[sx,sy,sw,sh],at,scale:Math.hypot(m[0],m[1])});this.commands.push(cmd);},
  beginPath(){},moveTo(){},lineTo(){},fill(){},stroke(){},arc(){},ellipse(){},closePath(){},fillRect(){},scope(o,f){return f();}};
 const room={id:'room1',props:[],enemies:enemies.map(e=>({radius:.3,hp:1e6,maxHp:1e6,spawnState:'active',...e}))};
 const g={window:W,localStorage:{getItem:()=>null,setItem:()=>{}},console,Math:Object.create(Math),JSON,Set,Map,WeakMap,WeakSet,Array,Object,String,Number,Error,Promise,get time(){return clock;},TILE,zoom:1,N:60,room,zone:'z',settings:{lowFx:low},effects:[],started:true,modal:false,loading:false,
  player:{x:20,y:20,hp:100,hero:'hwando',direction:'right',attackCD:0,specialCD:0,combo:0,moving:false,attackAnim:0},project:(x,y)=>({x:(x-y)*TILE,y:(x+y)*TILE/2}),actorHeight:()=>Hh,
  liveEnemies:()=>room.enemies.filter(e=>e.hp>0),damageable3:()=>true,blocked:()=>false,clearLine:()=>true,attackPower:()=>100,hitEnemy(e,v,s){hits.push([e.id,+clock.toFixed(4),+v.toFixed(6),s?.r945||s?.kind]);e.hp-=v;return true;},floatText:()=>{},
  nearestEnemy(r){let b=null,bd=1e9;for(const e of room.enemies){const d=Math.hypot(e.x-g.player.x,e.y-g.player.y);if(d<=r&&d<bd){bd=d;b=e;}}return b;},storyAim22:()=>0,fx(){},drawEffect(){},tick(){},enterRegion:async()=>true,sound(){},
  basicAttack(){const p=g.player;if(p.attackCD>0)return;const e=g.nearestEnemy(3.15);if(!e)return;p.combo++;p.attackCD=.48;p.attackAnim=.24;g.hitEnemy(e,100,{kind:'basic'});},special(){},drawHero(){},
  readyImage:p=>({image:{src:p,width:2048,height:1024,naturalWidth:2048,naturalHeight:1024}}),ensureImages:()=>Promise.resolve(),ctx,
  document:{createElement:()=>({width:0,height:0,style:{},classList:{add(){},remove(){}},setAttribute(){},appendChild(){},getContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:/^create/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>{o[k]=v;return true;}})}),body:null,head:null},setTimeout:()=>0,clearTimeout(){}};
 g.Math.random=()=>.999;const C=vm.createContext(g);vm.runInContext(src,C,{filename:F});const api=W.__STORYWORLD_HWANDO_INK_R945__;
 return {g,C,api,hits,draws,step(dt=1/60){clock+=dt;const p=g.player;p.attackCD=Math.max(0,p.attackCD-dt);p.attackAnim=Math.max(0,p.attackAnim-dt);C.tick(dt);},frame(){draws.length=0;ctx.commands.length=0;const s=g.effects.find(e=>e&&e.r945Sentinel);if(s)C.drawEffect(s);return draws.slice();},now:()=>clock};}
const MO=d=>/hwando-ink-moon/.test(d.src),BL=d=>MO(d)||/hwando-q-wind-blade/.test(d.src),SW=d=>/hwando-ink-sweep/.test(d.src),HAND=d=>/^r945:(ink|white)$/.test(d.src);
const tone=f=>{const b=/brightness\(([\d.]+)\)/.exec(f||'');return b?Math.min(1,.78*+b[1]):.78;};// 시트는 옅은 회백색(밝기 약 .78)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// 초승달 그림이 칸 안에서 실제로 잘라 쓴 가로 자리(칸 좌표)와, 칸 좌표 → 화면
const C0=d=>MO(d)?[Math.floor(d.cell[0]/132)*132-100,Math.floor(d.cell[1]/180)*180-28]:[Math.floor(d.cell[0]/256)*256,Math.floor(d.cell[1]/256)*256],span=d=>[d.cell[0]-C0(d)[0],d.cell[0]-C0(d)[0]+d.cell[2]],on=(d,u,v)=>d.at(C0(d)[0]+u,C0(d)[1]+v),core=d=>span(d)[1]>200;
const DIRS=[...Array(8)].map((_,i)=>i*Math.PI/4);
const runs=DIRS.map(a=>{const foe={id:'a',x:20+Math.cos(a)*1.6,y:20+Math.sin(a)*1.6},E=engine({enemies:[foe,{id:'far',x:20+Math.cos(a)*5,y:20+Math.sin(a)*5}]});E.api.force('moon');E.C.basicAttack();const O={x:0,y:20*TILE-Hh*.42},P=E.g.project(20,20),u=[(Math.cos(a)-Math.sin(a))*TILE,(Math.cos(a)+Math.sin(a))*TILE/2],ul=Math.hypot(...u),un=[u[0]/ul,u[1]/ul];
 const fr=[];let t=0;for(let i=0;i<60;i++){E.step();t+=1/60;const d=E.frame(),b=E.api.inspect().blades||[];if(d.some(BL))fr.push({t,d,blade:d.filter(BL),tail:d.filter(x=>SW(x)||HAND(x))});}
 return {a,un,ul,P,o:[P.x,P.y-Hh*.42],fr,E};});
const deg=a=>Math.round(a*180/Math.PI);
console.log('=== A 초승달 뒤에 막대가 없다 ===');
{let n0=0,ex='';for(const r of runs)for(const f of r.fr)if(f.tail.length){n0++;ex=ex||deg(r.a)+'도 '+f.t.toFixed(2)+'초';}
 ok(!n0,'여덟 방향 모두 초승달 뒤에 따로 붙인 붓 막대가 없음: 진짜 게임에서 닻처럼 보였다 (막대 있는 장면 '+n0+(ex?', 예 '+ex:'')+')');
 const late=runs.flatMap(r=>r.fr.filter(f=>f.t>=.1&&f.blade.some(d=>d.alpha>.05)));ok(late.length>60&&late.every(f=>f.d.filter(d=>MO(d)).length===1),'먹 초승달은 언제나 한 장(겹겹이 쌓지 않음) ('+late.length+'장면)');}
console.log('=== B 뒤로 흩날리는 결 ===');
{const back=[],front=[];for(const r of runs)for(const f of r.fr)for(const d of f.blade)if(!MO(d)){const [l,e]=span(d),q=on(d,l,122),w=on(d,e,122),c=on(d,205,122);back.push((c[0]-q[0])*r.un[0]+(c[1]-q[1])*r.un[1]);front.push((w[0]-c[0])*r.un[0]+(w[1]-c[1])*r.un[1]);}
 ok(back.length>0&&Math.min(...back)>0&&Math.max(...front)<=0,'결은 초승달 뒤쪽에만 (앞으로 나간 것 '+(front.length?Math.max(...front).toFixed(2):'-')+'점)');
 const A=runs.flatMap(r=>r.fr.flatMap(f=>{const m=f.blade.find(MO),w=f.blade.find(d=>!MO(d));return m&&w&&m.alpha>.1?[w.alpha/m.alpha]:[];}));ok(A.length&&Math.max(...A)<=.75,'결은 초승달보다 옅음 ('+(A.length?Math.max(...A).toFixed(2):'-')+'배, 한도 .75)');}
console.log('=== C 태어날 때 ===');
// 초승달 몸(칸 안에서 밝은 부분): x 128~222, y 50~200
const body=d=>{const [a,b]=span(d),l=Math.max(128,a),r=Math.min(222,b);return [[l,50],[r,50],[r,200],[l,200]].map(q=>on(d,q[0],q[1]));};
const tall=d=>dist(on(d,205,50),on(d,205,200))/Hh;
const cover=(d,o)=>{const P=body(d),N=24;let k=0,all=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=o[0]+(i/(N-1)-.5)*Hh*.5,y=o[1]+Hh*.42-Hh*(j/(N-1));all++;let s=0,In=true;for(let q=0;q<4;q++){const A=P[q],B=P[(q+1)%4],c=(B[0]-A[0])*(y-A[1])-(B[1]-A[1])*(x-A[0]);if(!s)s=Math.sign(c);else if(Math.sign(c)!==s&&c!==0){In=false;break;}}if(In)k++;}return k/all;};
{const sm=[],gr=[],cv=[];for(const r of runs){const f0=r.fr[0];sm.push(Math.max(...f0.blade.map(tall)));const late=r.fr.filter(f=>dist(on(f.blade[0],205,122),r.o)>=1.55*Hh);for(const f of late)gr.push(Math.max(...f.blade.filter(d=>core(d)&&(MO(d)||tone(d.filter)<.2)).map(tall)));
  for(const f of r.fr.slice(0,8))cv.push(Math.max(...f.blade.filter(core).map(d=>cover(d,r.o)*d.alpha)));}
 ok(Math.max(...sm)<=1.35,'첫 장면의 초승달 높이는 키의 1.35배 이하 ('+Math.max(...sm).toFixed(2)+')');
 ok(Math.min(...gr)>=1.88&&Math.max(...gr)<=2.08,'영웅에게서 키의 1.55배 멀어진 뒤에는 다 자람: 먹 몸 높이가 예전과 같은 키의 1.98배 (±5%, '+Math.min(...gr).toFixed(2)+'~'+Math.max(...gr).toFixed(2)+')');
 ok(Math.max(...cv)<=.45,'첫 여덟 장면에 영웅 몸을 덮는 몫(넓이 x 불투명도) .45 이하 ('+Math.max(...cv).toFixed(2)+')');
 const jump=[];for(const r of runs)for(let i=1;i<r.fr.length;i++)jump.push(Math.abs(Math.max(...r.fr[i].blade.map(tall))-Math.max(...r.fr[i-1].blade.map(tall))));ok(Math.max(...jump)<=.45,'크기가 한 장면에 키의 .45 넘게 튀지 않음 ('+Math.max(...jump).toFixed(2)+')');}
// 공통 규칙(R350·R1369)은 그림의 '네모'가 몸을 덮는 만큼 옅게 한다 → 빈 자리까지 큰 네모로 그리면 먹이 4% 까지 지워진다
{const r=runs[7],f=r.fr.find(f=>f.t>=.3),box=d=>{const P=[[0,0],[1,0],[1,1],[0,1]].map(q=>d.at(d.cell[0]+q[0]*d.cell[2],d.cell[1]+q[1]*d.cell[3])),X=P.map(q=>q[0]),Y=P.map(q=>q[1]);return [(Math.max(...X)-Math.min(...X))/Hh,(Math.max(...Y)-Math.min(...Y))/Hh];},B=f.blade.map(box),w=Math.max(...B.map(b=>b[0])),h=Math.max(...B.map(b=>b[1]));
 ok(w<=1.9&&h<=2.6,'오른쪽으로 날 때 초승달 그림 한 장의 네모가 키의 1.9 x 2.6배 이하 ('+w.toFixed(2)+' x '+h.toFixed(2)+')');}
console.log('=== D 먹빛 ===');
// 실제 그림 화소를 그리는 차례대로 겹쳐, 고른 바닥 위에서 보이는 밝기를 잰다. 마지막 불투명도는 게임에서 잰 두 값: 몸을 덮을 때 1/3, 빈 곳을 날 때 2/3(공통 규칙 뒤)
{const {execFileSync}=require('child_process'),PIX=new Map(),load=src=>{if(PIX.has(src))return PIX.get(src);const f=path.join(R,'runtime-text',src);let o=null;if(fs.existsSync(f)){const b=execFileSync('python3',['-I','-c','import sys\nfrom PIL import Image\na=Image.open(sys.argv[1]).convert("RGBA")\nsys.stdout.buffer.write(a.size[0].to_bytes(4,"little")+a.size[1].to_bytes(4,"little")+a.tobytes())',f],{maxBuffer:1<<28});o={w:b.readUInt32LE(0),h:b.readUInt32LE(4),d:b.subarray(8)};}PIX.set(src,o);return o;};
 const look=(d,u,v)=>{const P=load(d.src),x=Math.floor(u),y=Math.floor(v);if(!P||u<d.cell[0]||v<d.cell[1]||u>=d.cell[0]+d.cell[2]||v>=d.cell[1]+d.cell[3]||x<0||y<0||x>=P.w||y>=P.h)return [0,0];const i=(y*P.w+x)*4;let l=(.3*P.d[i]+.59*P.d[i+1]+.11*P.d[i+2])/255;for(const m of String(d.filter).matchAll(/(brightness|contrast)\(([\d.]+)\)/g))l=m[1]==='brightness'?l*+m[2]:(l-.5)*+m[2]+.5;return [Math.max(0,Math.min(1,l)),P.d[i+3]/255];};
 // 화면 자리 → 그 그림의 화소 자리(변환 되돌리기)
 const back=(d,q)=>{const o=d.at(0,0),ex=d.at(1,0),ey=d.at(0,1),a=ex[0]-o[0],b=ex[1]-o[1],c=ey[0]-o[0],e=ey[1]-o[1],D=a*e-b*c,x=q[0]-o[0],y=q[1]-o[1];return [(x*e-y*c)/D,(a*y-b*x)/D];};
 const mix=(L,q,B,FA)=>{let v=B,see=1;for(const d of L){const [l,al]=look(d,...back(d,q)),k=al*d.alpha*FA;v=v*(1-k)+l*k;see*=1-k;}return [v,1-see];};
 const S=runs.filter((_,i)=>i===1||i===3||i===7).map(r=>{const f=r.fr.find(f=>f.t>=.3),main=f.blade.filter(core).reduce((a,b)=>b.scale<a.scale?b:a),mid=[],all=[];// 몸 = 등줄에서 안쪽(칸 170~206, 78~170), 온 자리 = 칸 126~230, 34~206
  for(let u=126;u<=230;u+=4)for(let v=34;v<=206;v+=4){const q=on(main,u,v);all.push(q);if(u>=182&&u<=206&&v>=90&&v<=158)mid.push(q);}return {f,mid,all,main};});
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,top=a=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length*.97)];};
 for(const [k,B] of Object.entries({밝은:.55,중간:.32,어두운:.12}))for(const [w,FA] of [['빈 곳을 날 때',2/3],['몸을 덮을 때',1/3]]){const V=S.map(z=>({mid:avg(z.mid.map(q=>mix(z.f.blade,q,B,FA)[0])),rim:top(z.all.map(q=>mix(z.f.blade,q,B,FA)[0]))})),mid=Math.max(...V.map(x=>x.mid)),gap=Math.min(...V.map(x=>x.rim-x.mid));
  ok((k==='어두운'||mid<=B*.8)&&gap>=(FA>.5?.3:.14),k+' 바닥('+B+'), '+w+': 먹 몸 '+mid.toFixed(2)+(k==='어두운'?'':' (한도 '+(B*.8).toFixed(2)+')')+', 테두리와의 차이 '+gap.toFixed(2)+' (한도 '+(FA>.5?.3:.14)+')');}
 const thick=Math.max(...S.map(z=>avg(z.mid.map(q=>mix(z.f.blade,q,.5,2/3)[1]))));ok(thick<=.75,'빈 곳을 날 때도 뒤가 비침: 먹 몸의 겹친 불투명도 '+thick.toFixed(2)+' (한도 .75)');
 // 잘린 모서리: 그림을 잘라 쓴 자리의 테두리가 세로로 곧은 금으로 보이면 안 된다
 let cut=0;for(const z of S)for(const d of z.f.blade){const [a,b]=span(d);for(const x of [a,b]){if(x<30||x>=230)continue;const jump=u=>avg([...Array(43)].map((_,i)=>{const v=36+i*4;return Math.abs(mix(z.f.blade,on(z.main,u+1.2,v),.55,2/3)[0]-mix(z.f.blade,on(z.main,u-1.2,v),.55,2/3)[0]);}));cut=Math.max(cut,jump(x)-Math.max(jump(x-6),jump(x+6)));}}
 ok(cut<=.012,'그림을 잘라 쓴 자리에 곧은 금이 보이지 않음 (둘레보다 튀는 밝기 '+cut.toFixed(3)+', 한도 .012)');}
console.log('=== E 그림 수·필터·오류 ===');
{let mx=0,flt=new Set();for(const r of runs)for(const f of r.fr){mx=Math.max(mx,f.d.filter(d=>BL(d)||SW(d)||HAND(d)).length);for(const d of f.d)for(const m of String(d.filter).match(/[a-z-]+(?=\()/g)||[])flt.add(m);}
 ok(mx<=2,'검기 하나에 그림 두 장까지(예전 5장) ('+mx+')');ok([...flt].every(x=>['grayscale','brightness','contrast','saturate','hue-rotate'].includes(x)),'기록기가 아는 필터만 ('+[...flt].join(',')+')');
 ok(runs.every(r=>r.E.api.inspect().errors===0),'그리기 오류 0');
 {const M=runs.flatMap(r=>r.fr.flatMap(f=>f.blade.filter(MO)));ok(M.length>0&&M.every(d=>d.cmd.owner.r350===true&&d.cmd.owner.r945Sweep===true),'초승달은 다른 먹 획과 같은 표시: 영웅 가림(R350)에서 빠지고 몸 위 합계 한도(R1676)에는 들어감 ('+M.length+'장)');
  const T=runs.flatMap(r=>r.fr.flatMap(f=>f.d.filter(d=>!MO(d))));ok(T.every(d=>!d.cmd.owner.r350),'흩날리는 결은 영웅 위에서 그대로 옅어짐');}
 const E=engine({enemies:[{id:'a',x:21.5,y:20}],low:true});E.api.force('moon');E.C.basicAttack();for(let i=0;i<10;i++)E.step();const d=E.frame();ok(d.some(BL)&&E.api.inspect().errors===0,'저사양 설정에서도 그려짐');
 const E2=engine({enemies:[{id:'a',x:21.5,y:20}]});const ri=E2.g.readyImage;E2.g.readyImage=p=>/ink-moon/.test(p)?null:ri(p);E2.api.force('moon');E2.C.basicAttack();for(let i=0;i<10;i++)E2.step();const d2=E2.frame();ok(d2.some(BL)&&E2.api.inspect().errors===0,'새 초승달 시트를 아직 못 읽었어도 검풍 시트로 그려지고 오류 없음');}
console.log('=== F 판정은 그대로 ===');
{const E=engine({enemies:[{id:'a',x:21.5,y:20},{id:'b',x:23,y:20.4},{id:'c',x:26,y:19.6},{id:'side',x:23,y:22.2},{id:'over',x:28.6,y:20}]});const C=E.api.config.moon;E.api.force('moon');E.C.basicAttack();const t0=E.now();for(let i=0;i<50;i++)E.step();
 const m=E.hits.filter(h=>h[3]==='moon');ok(JSON.stringify(m.map(h=>h[0]))==='["a","b","c"]'&&m.every(h=>Math.abs(h[2]-100*C.mult)<1e-6),'줄 위의 셋만 한 번씩, 피해 공격력 x '+C.mult+' ('+m.map(h=>h[0]+' '+(h[1]-t0).toFixed(3)+'초').join(', ')+')');
 // 맞는 순간 = 초승달 중심이 반지름(.7)+몸(.3) 안에 처음 들어온 장면. 빠르기 13칸/초, 출발 .6칸(첫 tick 은 시계만 맞추고 움직이지 않음)
 const want=[[1.5,0],[3,.4],[6,-.4]].map(([x,y])=>{let s=.6;for(let i=2;i<60;i++){s+=13/60;if(Math.hypot(x-s,y)<1)return i/60;}return 9;});ok(m.length===3&&m.every((h,i)=>Math.abs(h[1]-t0-want[i])<=1e-3),'맞는 순간도 13칸/초 그대로 (바란 값 '+want.map(x=>x.toFixed(3)).join(', ')+')');
 ok(C.speed===13&&C.range===7&&C.radius===.7&&C.mult===.9&&C.chance===.18&&C.icd===1.2,'확률 18%, 대기 1.2초, 사거리 7칸, 굵기 .7, 피해 x.9 그대로');}
console.log('\n통과 '+(n-bad)+' / 실패 '+bad);process.exit(bad?1:0);
