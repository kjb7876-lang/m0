/* R1695 보스와 맞붙을 때 — 영웅의 분신이 보스 몸을 통째로 덮지 않는다. CPU 검사(화면 검증 아님, GPU·실기기 미검증).
 *  재 본 장면(붉은 하이힐, 환도): 분신 여섯(한 명이 .65·.86 두 겹)이 보스 그림 상자의 약 130%를 앞에서 덮어 보스가 안 보였다. R1676 은 이펙트만 보고 분신은 빼 두었다.
 *  ① 보스·중간보스 앞의 분신은 합쳐서 상한(평소 .45, 공격 준비 중 .3) 안으로 옅어진다  ② 그래도 사라지지는 않고, 한 분신의 두 겹은 같은 비율이다
 *  ③ 보통 몹·보스 뒤·떨어진 분신·진짜 영웅·배치 영웅은 그대로  ④ 툭 바뀌지 않고 이어지며, 끄면 예전 그대로다
 *  ⑤ 장면에 바로 그린 환도 먹 획(r350 표시)도 이펙트 상한(R1676)에 든다 */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),F='body-read-r1676.js';
const rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d)));};
ok('배포 사본이 원본과 같다',fs.readFileSync(path.join(R,'runtime-text',F),'utf8')===C(F));ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1695/r1695-cpu-check.cjs'));
function world(o={}){const store=new Map(Object.entries(o.store||{}));let img=null;const g={clearRect(){img=null;},drawImage(i){img=i;},getImageData(x,y,w,h){const d=new Uint8ClampedArray(w*h*4);for(let n=0;n<w*h;n++)d[n*4+3]=255*(typeof img?.px==='function'?img.px((n%w+.5)/w,(Math.floor(n/w)+.5)/h):img?.px??1);return{data:d};}};
 const w={console,Math,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},document:{createElement:()=>({width:0,height:0,getContext:()=>g})},time:0,player:{x:0,y:0,hp:100},room:{enemies:o.enemies||[]}};w.window=w;vm.createContext(w);vm.runInContext(C(F),w);return w;}
const sq=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];let serial=0;
const boss=(o={})=>({x:3,y:0,hp:100,maxHp:100,boss:true,...o}),body=(e,o={})=>({kind:'image',owner:{kind:'enemy',id:'enemy:b',x:e.x,y:e.y},points:sq(100,100,100,150),sourceRect:[0,0,64,64],image:{px:1},style:{globalAlpha:1},order:10,...o});
const MAN={px:(u,v)=>Math.abs(u-.5)<.32?1:0};
const layer=(x,y,a,o={})=>({kind:'image',owner:{kind:'hero',id:'hero:'+(++serial),x:0,y:0,r350:true,r945Clone:true,...(o.owner||{})},points:sq(x,y,70,90),sourceRect:[0,0,64,64],image:MAN,style:{globalAlpha:a},order:o.order??(20+serial*1e-3)});
const clone=(x,y,o)=>[layer(x,y,.65,o),layer(x,y,.86,o)],SIX=[[70,120],[110,110],[150,120],[80,170],[120,165],[150,175]],six=o=>SIX.flatMap(([x,y])=>clone(x,y,o));
const A=c=>c.style.globalAlpha;
// 보스 몸 가운데의 점들에서 실제로 가려지는 비율
const cover=L=>{let s=0,n=0;for(let i=0;i<8;i++)for(let j=0;j<10;j++){const x=100+100*(.2+.6*(i+.5)/8),y=100+150*(.08+.88*(j+.5)/10);let q=1;for(const c of L){const P=c.points,u=(x-P[0][0])/(P[1][0]-P[0][0]),v=(y-P[0][1])/(P[3][1]-P[0][1]);if(u<0||v<0||u>=1||v>=1)continue;q*=1-A(c)*(typeof c.image.px==='function'?c.image.px(u,v):c.image.px);}s+=1-q;n++;}return s/n;};
let clock=5;const run=(w,mk,n=40,dt=1/60,each)=>{let L;for(let i=0;i<n;i++){clock+=dt;w.time=clock;L=mk();w.__STORYWORLD_BODY_READ_R1676__.limit([...(L.pre||[]),...L],{classify:c=>c.cat??null,ageOf:()=>NaN,t:clock});each?.(L,i);}return L;};
const scene=(e,mk)=>()=>{const L=mk();L.pre=[body(e)];return L;};
{const w=world(),e=boss();w.room.enemies=[e];ok('  (준비) 여섯 분신이 원래는 보스 몸의 60% 넘게 덮는다',cover(six())>.6,cover(six()));
 const L=run(w,scene(e,six)),v=cover(L);ok('① 여섯 분신이 겹쳐도 보스 몸은 절반 넘게 보인다',v<=.47&&v>.3,v);ok('② 분신이 사라지지는 않는다(원래의 1/5 이상)',L.every((c,i)=>A(c)>=[.65,.86][i%2]*.2-1e-9),L.map(A));
 ok('② 한 분신의 두 겹은 같은 비율로',L.every((c,i)=>i%2||Math.abs(A(c)/.65-A(L[i+1])/.86)<.02),L.map(A));
 e.attack={started:1};const g=cover(run(w,scene(e,six)));ok('① 보스가 공격을 준비하는 동안은 더 옅다(.3 안)',g<=.32,g);e.attack=null;}
{const w=world(),e=boss({boss:false,midboss:true});w.room.enemies=[e];ok('① 중간보스도',cover(run(w,scene(e,six)))<=.47);}
{const w=world(),e=boss({boss:false});w.room.enemies=[e];const L=run(w,scene(e,six));ok('③ 보통 몹 앞에서는 그대로(떼를 쓸어버리는 맛)',L.every((c,i)=>A(c)===[.65,.86][i%2]));}
{const w=world(),e=boss();w.room.enemies=[e];const keep=(n,mk)=>{const a=mk().map(A),L=run(w,scene(e,mk));ok('③ '+n+' 그대로',L.every((c,i)=>A(c)===a[i]),L.map(A));};
 keep('보스 뒤에 선 분신은',()=>six({order:3}));keep('보스와 떨어진 분신은',()=>clone(400,120));keep('진짜 영웅 몸은',()=>[layer(120,130,1,{owner:{r945Clone:undefined,r350:undefined}})]);keep('배치 영웅은',()=>six({owner:{r720Ally:true}}));keep('귀퉁이만 스친 분신 하나는',()=>clone(178,150));
 const L=run(w,scene(e,()=>[...six(),...clone(400,120)]));ok('③ 보스를 덮는 분신만 옅어지고 곁의 분신은 진하게 남는다',A(L[12])===.65&&A(L[13])===.86&&A(L[4])<.5,L.map(A));
 e.hp=0;ok('③ 쓰러진 보스는 대상이 아니다',run(w,scene(e,six)).every((c,i)=>A(c)===[.65,.86][i%2]));}
{const w=world(),e=boss();w.room.enemies=[e];let last=null,jump=0;const see=L=>{const a=A(L[1])/.86;if(last!=null)jump=Math.max(jump,Math.abs(a-last));last=a;};
 // 분신이 옆에서 걸어 들어왔다 나간다
 const walk=s=>()=>{const L=SIX.flatMap(([x,y])=>clone(x+s.x,y));L.pre=[body(e)];return L;},s={x:260};run(w,walk(s),1,1/60,see);run(w,walk(s),130,1/60,(L,i)=>{see(L);s.x=Math.max(0,260-i*2.6);});const low=last;run(w,walk(s),160,1/60,(L,i)=>{see(L);s.x+=2.6;});ok('④ 드나드는 동안 한 장면에 .12 넘게 바뀌지 않는다',jump<=.12,jump);ok('④ 겹치면 옅고 떨어지면 원래대로 돌아온다',low<.6&&last===1,[low,last]);}
{const w=world(),e=boss();w.room.enemies=[e];const first=run(w,scene(e,six),1);ok('④ 분신이 갑자기 나타난 첫 장면부터 옅다(번쩍 가리지 않는다)',cover(first)<=.47,cover(first));}
{const w=world({store:{'storyworld.r1676.bodyRead':'off'}}),e=boss();w.room.enemies=[e];ok('④ 끄면 예전 그대로',run(w,scene(e,six)).every((c,i)=>A(c)===[.65,.86][i%2]));}
{const w=world(),e=boss();w.room.enemies=[e];const L=six(),st=L.map(c=>c.style);clock+=1;w.__STORYWORLD_BODY_READ_R1676__.limit([body(e),...L,null,{},{...layer(0,0,1),points:null},{...layer(100,100,1),style:null}],{classify:()=>null,t:clock});ok('경계: 같이 쓰는 style 은 고치지 않고, 깨진 명령에도 오류가 없다',st.every((s,i)=>s.globalAlpha===[.65,.86][i%2])&&A(L[2])<.65&&w.__STORYWORLD_BODY_READ_R1676__.inspect().stats.errors===0,w.__STORYWORLD_BODY_READ_R1676__.inspect());
 clock=1;ok('경계: 시각이 거꾸로 가도 멈추지 않는다',cover(run(w,scene(e,six),3))<=.47);}
{const w=world(),e=boss();w.room.enemies=[e];const f=[1,2,3,4,5].map(i=>({...layer(90,90,.33),owner:{kind:'effect',id:'h'+i},points:sq(90,90,120,170),cat:'hit'})),L=()=>[...f.map(c=>({...c,style:{globalAlpha:.33}})),...six()];const r=run(w,scene(e,L));ok('① 이펙트 상한(R1676)과 함께 들어도 둘 다 지킨다',cover(r.slice(0,5))<=.36&&cover(r.slice(5))<=.47,[cover(r.slice(0,5)),cover(r.slice(5))]);}
// ⑤ 환도 먹 획은 '영웅 비침'과 같은 r350 표시를 달고 장면에 바로 그려진다 → 상한에서 빠져 보스를 62%까지 덮었다
{const w=world(),e=boss();w.room.enemies=[e];const INK=()=>Array.from({length:6},(_,i)=>({kind:'image',owner:{kind:'scene',id:'scene',x:0,y:0,r350:true,r1034Ink:true,groundAligned:false},points:sq(80+i*4,90+i*6,150,150),sourceRect:[0,0,64,64],image:{px:.7},style:{globalAlpha:.33},order:30+i,cat:'other',age:.6-i*.1}));
 const at=(mk,n=30)=>{let L;for(let i=0;i<n;i++){clock+=1/60;L=mk();w.__STORYWORLD_BODY_READ_R1676__.limit([body(e),...L],{classify:c=>c.cat??null,ageOf:c=>c.age,t:clock});}return L;};
 ok('  (준비) 먹 획 여섯이 원래는 보스 몸의 60% 넘게 덮는다',cover(INK())>.6,cover(INK()));const L=at(INK);ok('⑤ 장면에 바로 그린 먹 획도 합쳐 1/3 안이다',cover(L)<=.36,cover(L));ok('⑤ 지금 긋는 획은 그대로 진하다',A(L[5])>=.32&&A(L[0])<.2,L.map(A));
 const ghost=()=>[1,2,3].map(()=>({...INK()[0],owner:{kind:'hero',id:'r350:ghost:hero',r350:true}}));ok('⑤ 진짜 영웅 비침(R350)은 여전히 손대지 않는다',at(ghost).every(c=>A(c)===.33));
 const lone=()=>[INK()[5]];ok('⑤ 획 하나는 그대로',A(at(lone)[0])===.33);}
const good=rows.filter(Boolean).length;console.log(`R1695 cpu ${good}/${rows.length}`);process.exit(good===rows.length?0:1);
