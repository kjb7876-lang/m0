// R2990 무한생존 물결 모양·박자·보상 — CPU 검사.
// 사용자 2026-12-26 07:53Z "무한생존 단순4방향웨이브로만하지말고 aaa급뱀서류참고해서 더재미나고 도파민팡팡터지게 개선", 07:55Z "무한생존몹수고정안해도됨".
// 완료 조건: ① 물결마다 모양이 다르다 ② 한 지역 안에 몰아침과 숨 고르기가 있다 ③ 동시 수 상한은 그대로 ④ 둥지를 부순 쪽에서는 안 온다
//  ⑤ 보물함은 1·3·5개, 셋째 함까지는 꼭 3개 이상이 한 번 ⑥ 정화 폭주는 처치로만 차고, 연쇄는 끝이 있다 ⑦ 끄면 예전 물결(지역 666) 그대로
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../../..'),dir=path.join(root,'r96/client-source'),rd=f=>fs.readFileSync(path.join(dir,f),'utf8');
function world(store={},files=['survival-r600.js','survival-surge-r2990.js','survival-wings-r1430.js']){
 const el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},appendChild(){},setAttribute(){},querySelector:()=>null,addEventListener(){}});
 const g={document:{getElementById:()=>null,createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},head:{appendChild(){}},body:{appendChild(){},classList:{add(){},remove(){},toggle(){}}}},
  localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,performance:{now:()=>0},matchMedia:()=>({matches:false}),console,Math,JSON,Date,Promise,Object,Array,Number,String,Map,Set,WeakMap,Symbol,Error,navigator:{userAgent:''},location:{search:'',hash:''}};
 g.window=g;g.globalThis=g;g.self=g;vm.createContext(g);for(const f of files)vm.runInContext(rd(f),g);return g;}
let n=0;const ok=m=>{n++;console.log('ok',n,m);};
const g=world(),SG=g.__STORYWORLD_SURVIVAL_SURGE_R2990__,W=g.__STORYWORLD_SURVIVAL_WINGS_R1430__.pure;
assert.ok(SG,'survival-surge-r2990.js 창구');const P=SG.pure,C=P.C,J=v=>JSON.parse(JSON.stringify(v));
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const A={x0:1,y0:1,x1:59,y1:59,w:58,h:58,cx:30,cy:30},c={x:30,y:30},ALL=['E','S','W','N'];
const ang=(q,f)=>Math.atan2(q.y-f.y,q.x-f.x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const widest=(L,f)=>{const a=L.map(q=>ang(q,f)).sort((x,y)=>x-y);let w=0,m=0;for(let i=0;i<a.length;i++){const d=(i+1<a.length?a[i+1]:a[0]+Math.PI*2)-a[i];if(d>w){w=d;m=a[i]+d/2;}}return {w,mid:wrap(m)};};

// 1. 물결 모양
{for(let r=0;r<30;r++){const keys=[];for(let j=1;j<=7;j++){const f=P.formOf(r*7+j);assert.ok(f&&P.SHAPES.includes(f.shape),'아는 모양 '+f?.shape);assert.ok(f.name&&f.line,'이름·안내');keys.push(f.shape);}
  assert.equal(keys[6],'all','지역 끝은 총공세');assert.equal(new Set(keys.slice(0,6)).size,6,'지역 '+r+' 1~6물결 모양이 모두 다름 '+keys);}
 const order=r=>[1,2,3,4,5,6].map(j=>P.formOf(r*7+j).shape).join();assert.ok(new Set([0,1,2,3,4,5,6,7].map(order)).size>=4,'지역마다 차례가 바뀜');
 assert.equal(order(3),order(3),'같은 물결은 늘 같은 모양(멀티·돌아오기)');assert.notEqual(P.formOf(1).shape,'ring','첫 물결부터 포위하지 않음');
 for(const k of [NaN,undefined,null,0,-5,Infinity,-Infinity,'x',1.7])assert.ok(P.SHAPES.includes(P.formOf(k).shape),'깨진 번호 '+k);
 assert.equal(P.formOf(1.7).shape,P.formOf(1).shape);ok('한 지역 일곱 물결의 모양이 모두 다르고, 지역마다 차례가 바뀌며, 깨진 번호에도 안전');}
// 2. 마릿수: 고정이 아니라 지역이 갈수록 늘되 끝이 있다(렉)
{const T=[];for(let r=0;r<40;r++){let s=0;for(let j=1;j<=7;j++){const z=P.size(r*7+j);assert.ok(Number.isInteger(z)&&z>=30&&z<=170,'물결 크기 '+[r,j,z]);s+=z;}T.push(s);if(r)assert.ok(s>=T[r-1],'지역 합이 줄지 않음 '+r);}
 assert.ok(T[0]>=380&&T[0]<=560,'첫 지역 합 '+T[0]);assert.ok(T[39]>T[0]&&T[39]<=760,'뒤 지역 합 '+T[39]);for(const k of [NaN,-3,Infinity,'x'])assert.ok(P.size(k)>0&&P.size(k)<=170);ok('지역 합 '+T[0]+'마리에서 '+T[39]+'마리까지(666 고정 아님)');}
// 3. 자리: 모양마다 생김새가 다르다. 모두 경기장 안, 유한, 화면 밖(중심에서 MIN_R 넘게)
{const mk=(shape,k,sides=ALL,seed=7,A1=A,f=c)=>P.spots({shape,n:k,focus:f,A:A1,sides,rnd:mul(seed),index:seed});
 for(const shape of P.SHAPES)for(let seed=1;seed<=12;seed++)for(const k of [1,2,12,24,34]){const s=mk(shape,k,ALL,seed);assert.equal(s.list.length,k,shape+' 수 '+k);
  for(const q of s.list){assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=A.x0+.7&&q.x<=A.x1-.7&&q.y>=A.y0+.7&&q.y<=A.y1-.7,shape+' 경기장 안');assert.ok(Math.hypot(q.x-c.x,q.y-c.y)>=C.MIN_R-.01,shape+' 화면 밖에서 나옴 '+Math.hypot(q.x-c.x,q.y-c.y));}}
 for(let s=1;s<=20;s++){const h=mk('herd',18,ALL,s),wh=Math.PI*2-widest(h.list,c).w;assert.ok(wh<.6,'떼몰이는 한 줄기 '+wh);
  const p=mk('pincer',24,ALL,s);let near=0;for(const q of p.list)if(p.list.some(o=>Math.abs(wrap(ang(o,c)-ang(q,c)-Math.PI))<.35))near++;assert.ok(near>=22,'협공은 맞은편 둘 '+near);
  const r=mk('ring',28,ALL,s),w=widest(r.list,c);assert.ok(w.w>=C.GAP*.9&&w.w<=C.GAP*1.7,'포위는 빈 곳 하나 '+w.w);assert.ok(P.GAPS.includes(r.gap),'빈 곳 이름 '+r.gap);
   const bear={'동쪽':0,'남쪽':Math.PI/2,'서쪽':Math.PI,'북쪽':-Math.PI/2}[r.gap];assert.ok(Math.abs(wrap(w.mid-bear))<.35,'안내한 빈 곳이 진짜 빈 곳 '+r.gap+' '+w.mid);
  const t=mk('tide',26,ALL,s),wt=Math.PI*2-widest(t.list,c).w;assert.ok(wt>1.2&&wt<2.6,'해일은 넓은 한 면 '+wt);
  const v=mk('spiral',24,ALL,s);assert.ok(widest(v.list,c).w<1.2,'소용돌이는 온 둘레');assert.equal(v.hold,false,'소용돌이는 나오는 대로 걸음');let turn=0;for(let i=2;i<v.list.length;i++)turn+=Math.sign(wrap(ang(v.list[i],c)-ang(v.list[i-2],c)));assert.ok(Math.abs(turn)>=20,'한쪽으로 돎 '+turn);}
 // 둥지를 부순 쪽
 for(const shape of P.SHAPES)for(const sides of [['E'],['S','N'],['W','N','E']])for(let s=1;s<=8;s++){const L=mk(shape,20,sides,s).list;for(const q of L){const a=ang(q,c),near=ALL.slice().sort((x,y)=>Math.abs(wrap(a-P.BEAR[x]))-Math.abs(wrap(a-P.BEAR[y])))[0];assert.ok(sides.includes(near),shape+' 부순 쪽에서 옴 '+near+' / '+sides);}}
 assert.equal(mk('ring',20,[]).list.length,0,'넷 다 부수면 오지 않음');
 // 작은 지도·가장자리·깨진 값
 const B={x0:1,y0:1,x1:15,y1:13,w:14,h:12,cx:8,cy:7};for(const shape of P.SHAPES){for(const q of mk(shape,20,ALL,3,B,{x:8,y:7}).list)assert.ok(q.x>=1.7&&q.x<=14.3&&q.y>=1.7&&q.y<=12.3,'작은 지도 안');for(const q of mk(shape,20,ALL,3,A,{x:3,y:57}).list)assert.ok(q.x>=1.7&&q.x<=58.3&&q.y>=1.7&&q.y<=58.3,'가장자리');}
 assert.equal(P.spots({shape:'없음',n:4,focus:c,A,sides:ALL,rnd:mul(1)}).list.length,4,'모르는 모양은 떼몰이');assert.deepEqual(J(P.spots({shape:'ring',n:NaN,focus:c,A,sides:ALL,rnd:mul(1)}).list),[]);
 ok('떼몰이·협공·포위(빈 곳 하나)·해일·소용돌이 자리가 서로 다르고, 부순 둥지 쪽에서는 오지 않음');}
// 4. 박자: 한 무리가 나온 뒤 숨을 고르고, 빨리 잡으면 빨리 온다. 막히지 않는다
{const q=o=>P.ready({since:0,alive:0,room:60,want:24,...o});assert.equal(q({since:.2}),false,'무리 사이 최소 틈');assert.equal(q({since:C.LULL_MIN+.01,alive:2}),true,'다 잡았으면 바로');
 assert.equal(q({since:C.LULL_MIN+.5,alive:30}),false,'아직 많이 남았으면 숨 고르기');assert.equal(q({since:C.LULL_MAX+.01,alive:30}),true,'아무리 늦어도 LULL_MAX 뒤에는');assert.equal(q({since:C.LULL_MAX+1,alive:50,room:3}),false,'자리가 모자라면 기다림');
 assert.equal(q({since:C.STUCK+.01,alive:59,room:1}),true,'오래 막히면 있는 자리만큼');assert.equal(q({since:C.STUCK+9,alive:60,room:0}),false,'자리가 없으면 안 나옴');assert.equal(q({since:NaN,alive:NaN,room:NaN,want:NaN}),false);
 assert.ok(C.LULL_MIN>=.8&&C.LULL_MAX<=8&&C.LULL_MAX>C.LULL_MIN&&C.STUCK>C.LULL_MAX);
 for(const cap of [20,28,30,60])for(let k=1;k<=14;k++){const s=P.groupSize(k,cap);assert.ok(Number.isInteger(s)&&s>=4&&s<=Math.ceil(cap*.72),'무리 크기 ≤ 상한의 72% '+[k,cap,s]);}assert.ok(P.groupSize(3,NaN)>0);ok('무리 → 숨 고르기 → 무리, 빨리 잡으면 빨리 오고 막히지 않음');}
// 5. 보물함
{const R=mul(5),cnt={1:0,3:0,5:0};let miss=0,run=0;for(let i=0;i<20000;i++){const k=P.chestRoll(R(),miss);assert.ok([1,3,5].includes(k));cnt[k]++;if(k===1){miss++;run++;assert.ok(run<=2,'작은 함이 세 번 이어지지 않음');}else{miss=0;run=0;}}
 assert.ok(cnt[5]>600&&cnt[5]<2600&&cnt[3]>cnt[5]&&cnt[1]>cnt[3],JSON.stringify(cnt));assert.equal(P.chestRoll(.999,2)>=3,true);assert.equal(P.chestRoll(0,2)>=3,true);assert.ok([1,3,5].includes(P.chestRoll(NaN,NaN)));
 const per=r=>[1,2,3,4,5,6,7].filter(j=>P.formOf(r*7+j).chest).length;for(let r=0;r<20;r++)assert.equal(per(r),3,'지역마다 함 셋');ok('보물함 1·3·5개, 셋째까지는 꼭 큰 함, 지역마다 셋 '+JSON.stringify(cnt));}
// 6. 정화 폭주
{let f=P.feverNew(),t=0,k=0;while(!(f.until>t)&&k<500){t+=.1;P.feverKill(f,t,1);k++;}assert.equal(k,C.NEED,'처치 '+C.NEED+'번에 폭주');assert.equal(+(f.until-t).toFixed(3),C.FEVER);assert.equal(f.n,1);
 P.feverKill(f,t+1,1);assert.equal(f.g,0,'폭주 동안에는 차지 않음');let k2=0;t=f.until+.1;while(!(f.until>t)&&k2<900){t+=.1;P.feverKill(f,t,1);k2++;}assert.ok(k2>k&&k2<=C.NEED_MAX,'다음 폭주는 더 많이 '+k2);
 for(let i=0;i<30;i++){t=f.until+.1;f.g=0;let z=0;while(!(f.until>t)&&z<900){t+=.1;P.feverKill(f,t,1);z++;}assert.ok(z<=C.NEED_MAX,'끝이 있음');}
 const h=P.feverNew();P.feverKill(h,10,20);P.feverStep(h,10+C.KEEP-.1,.5);assert.equal(h.g,20,'잠깐은 그대로');P.feverStep(h,10+C.KEEP+.1,1);assert.ok(h.g<20&&h.g>0,'오래 못 잡으면 천천히 줆');P.feverStep(h,99,1e4);assert.equal(h.g,0);P.feverKill(h,NaN,NaN);P.feverStep(h,NaN,NaN);assert.ok(Number.isFinite(h.g));
 // 연쇄
 const mobs=[];for(let i=0;i<400;i++)mobs.push({x:30+(i%20)*.5,y:30+Math.floor(i/20)*.5,hp:10,maxHp:10});const T=P.burstTargets({x:30,y:30},mobs);assert.ok(T.length>0&&T.length<=C.BURST_HIT,'한 번에 닿는 수 '+T.length);for(const e of T)assert.ok(Math.hypot(e.x-30,e.y-30)<=C.BURST_R);
 assert.equal(P.burstTargets({x:0,y:0},[{x:.5,y:0,hp:5,r600Boss:true},{x:.5,y:0,hp:5,boss:true},{x:.5,y:0,hp:5,r1430Nest:'E'},{x:.5,y:0,hp:0},{x:NaN,y:0,hp:5}]).length,0,'보스·둥지·죽은 몹은 빼고');assert.ok(C.BURST_FRAME>=2&&C.BURST_FRAME<=6&&C.BURST_QUEUE<=60,'한 프레임에 터지는 수 제한');ok('정화 폭주는 처치로 차고 '+C.FEVER+'초, 다음엔 더 많이, 연쇄는 한 번에 '+C.BURST_HIT+'마리·한 프레임 '+C.BURST_FRAME+'번까지');}
// 7. 끄기·없음·이어짐: 예전 물결 그대로
{let s=0;for(let j=1;j<=7;j++)s+=W.waveSize(j,1,false);assert.equal(s,666,'예전 계획표는 남겨 둠(끄면 이것)');
 const off=world({'storyworld.r2990.surge':'{"on":false}'});assert.equal(off.__STORYWORLD_SURVIVAL_SURGE_R2990__.on(),false);assert.equal(off.__STORYWORLD_SURVIVAL_SURGE_R2990__.size(3),0,'끄면 크기를 정하지 않음');for(const bad of ['{','null','[]','"x"','{"on":1}'])assert.equal(world({'storyworld.r2990.surge':bad}).__STORYWORLD_SURVIVAL_SURGE_R2990__.on(),true,'깨진 설정 '+bad);
 assert.equal(SG.on(),true);assert.equal(SG.size(3),P.size(3));const none=world({},['survival-r600.js','survival-wings-r1430.js']);assert.ok(none.__STORYWORLD_SURVIVAL_WINGS_R1430__,'이 파일이 없어도 본진 방어는 켜짐');ok('끄거나 파일이 없으면 예전 물결(지역 666)');}
// 8. 연결
{const src=rd('survival-wings-r1430.js');for(const k of ['SG()?.size','SG()?.spawn','SG()?.vacuum'])assert.ok(src.includes(k),'본진 물결 연결 '+k);const s=rd('survival-surge-r2990.js');
 assert.ok(!/ctx\.(arc|ellipse|lineTo|stroke|createRadialGradient|createLinearGradient)\b/.test(s),'코드로 그린 도형 이펙트 없음');assert.ok(!/drop-shadow|blur\(/.test(s),'기록기가 못 받는 필터 없음');
 const html=fs.readFileSync(path.join(root,'r96/runtime-text/index.html'),'utf8'),at=f=>html.indexOf('src="./'+f+'"');assert.ok(at('survival-wings-r1430.js')>0&&at('survival-surge-r2990.js')>at('survival-wings-r1430.js'),'스크립트 태그');
 assert.ok(fs.readFileSync(path.join(root,'scripts/verify-r96-public.py'),'utf8').includes('survival-surge-r2990.js'),'공개판 확인 목록');assert.ok(fs.readFileSync(path.join(root,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r2990/r2990-cpu-check.cjs'),'CI 줄');
 for(const f of ['assets/r2990/chest.webp','assets/r2990/purge.webp','assets/r2990/bloom.webp']){assert.ok(fs.existsSync(path.join(root,'r96/runtime-text',f)),f);assert.ok(s.includes(f),'쓰는 그림 '+f);assert.ok(rd('decode-ahead-r1714.js').includes(f.replace('assets/','')),'미리 받기 '+f);}ok('물결 코드·스크립트 태그·공개판 확인·CI·그림 미리 받기 연결');}
// 9. 큰 글씨: r1770 글꼴에는 '정화 폭주'·물결 이름 글자가 없어 맨글꼴로 나왔다 → 다 들어 있는 r2293 글꼴
{const s=rd('survival-surge-r2990.js');assert.ok(s.includes("url('assets/r2293/brush.woff2')")&&!s.includes('r1770/brush'),'큰 글씨 글꼴');assert.ok(!/font:[^;]*'SWBrush'/.test(s),'다른 파일이 같은 이름으로 넣은 작은 글꼴과 안 섞임');ok('물결 이름·폭주·보물함 큰 글씨가 붓글씨 글꼴로 나옴');}
// 10. 연쇄 터짐은 한꺼번에가 아니라 파도처럼 하나씩
{let last=NaN;const at=[];for(let i=0;i<C.BURST_QUEUE;i++){last=P.burstAt(5,last);at.push(last);}assert.ok(Math.abs(at[0]-5-C.BURST_WAIT)<1e-9,'첫 터짐은 잠깐 뒤');for(let i=1;i<at.length;i++)assert.ok(at[i]-at[i-1]>=.03&&at[i]-at[i-1]<=.08,'하나씩 '+i);assert.ok(at.at(-1)-5<=2.5,'가득 차도 2.5초 안');
 assert.ok(Math.abs(P.burstAt(99,at.at(-1))-99-C.BURST_WAIT)<1e-9,'한참 뒤엔 바로');assert.ok(Math.abs(P.burstAt(1,1e9)-1-C.BURST_WAIT)<1e-9,'새 판으로 시계가 돌아가도 바로');assert.ok(Number.isFinite(P.burstAt(NaN,NaN)));ok('연쇄 터짐이 하나씩 이어짐');}
// 11. 총공세는 예전처럼 네 줄기가 아니라 앞에서 본 대열이 무리마다 바뀌며 온다
{const A={x0:1,y0:1,x1:86,y1:112},focus={x:43,y:56},one=(k,sides)=>P.spots({shape:'all',n:24,focus,A,sides,rnd:mul(k+3),index:k});const four=['E','S','W','N'],got=[0,1,2,3].map(k=>one(k,four).shape);
 assert.equal(new Set(got).size,4,'네 무리가 모두 다른 대열 '+got);assert.ok(!got.includes('all'));for(let k=0;k<4;k++)for(const sides of [four,['E'],['S','N']]){const r=one(k,sides);assert.equal(r.list.length,24);for(const q of r.list)assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=A.x0&&q.x<=A.x1&&q.y>=A.y0&&q.y<=A.y1);}
 assert.equal(one(1,[]).list.length,0,'둥지가 모두 부서지면 안 나옴');ok('총공세는 무리마다 대열이 바뀜 '+got);}
// 12. 심사(12-26) 지적: 열린 함이 영웅을 가리지 않고, 다 준 뒤 0.6초 안에 사라지고, 터짐은 옆으로 번지고, 얻은 것이 영웅에게 날아든다
{const p={x:43,y:56},scr=(a,b)=>({x:(a.x-a.y)-(b.x-b.y),y:((a.x+a.y)-(b.x+b.y))/2}),free=()=>true;
 for(const from of [{x:43,y:56},{x:44.3,y:56},{x:42,y:56.6},{x:43,y:57.3},{x:41.8,y:55.2}]){const q=P.chestSeat(from,p,free),d=scr(q,p);assert.ok(d.y<=-.5&&Math.abs(d.x)>=1,'영웅보다 뒤, 옆으로 한 칸쯤 '+JSON.stringify(d));assert.ok(Math.hypot(q.x-p.x,q.y-p.y)<=2.2,'너무 멀지 않음');}
 assert.ok(scr(P.chestSeat({x:44.3,y:56},p,free),p).x>0&&scr(P.chestSeat({x:41.7,y:56},p,free),p).x<0,'떨어진 쪽으로 비킴');
 const wall=q=>scr(q,p).x<0;const w=P.chestSeat({x:44.3,y:56},p,wall);assert.ok(scr(w,p).x<0&&scr(w,p).y<=-.5,'한쪽이 막히면 반대쪽');const none=P.chestSeat({x:44.3,y:56},p,()=>false);assert.ok(Number.isFinite(none.x)&&scr(none,p).y<0,'다 막혀도 영웅 뒤');
 assert.equal(P.chestAlpha({x:43,y:54.5},p,9),1,'영웅 뒤의 함은 또렷');assert.ok(P.chestAlpha({x:43.4,y:56.4},p,9)<=.3,'영웅이 함 뒤로 가면 옅게');assert.equal(P.chestAlpha({x:48,y:60},p,9),1,'멀면 그대로');assert.equal(P.chestAlpha({x:43,y:54.5},p,0),0,'다 사라짐');assert.ok(C.CHEST_OUT>0&&C.CHEST_OUT<=.6,'다 준 뒤 '+C.CHEST_OUT);
 const Q=[{x:9,y:0},{x:1,y:0},{x:4,y:0},{x:2,y:0}];let at={x:0,y:0};const seq=[];while(Q.length){const i=P.nextBurst(Q,at);at=Q.splice(i,1)[0];seq.push(at.x);}assert.deepEqual(seq,[1,2,4,9],'가장 가까운 다음 적으로 번짐');assert.equal(P.nextBurst([{x:5,y:5}],null),0);assert.equal(P.nextBurst([],null),-1);assert.ok(C.BURST_GAP>=.06,'번지는 순서가 눈에 보이는 틈');
 const h={x:100,y:100},c={x:0,y:0};const a0=P.giftAt(c,h,0,50),a1=P.giftAt(c,h,1,50),m=P.giftAt(c,h,.4,50);assert.ok(Math.hypot(a0.x-c.x,a0.y-c.y)<1e-6&&Math.hypot(a1.x-h.x,a1.y-h.y)<1e-6,'함에서 나와 영웅에게');assert.ok(m.y<c.y,'먼저 튀어 오름');
 const s=rd('survival-surge-r2990.js');assert.ok(s.includes('assets/r2990/gift.webp')&&fs.existsSync(path.join(root,'r96/runtime-text/assets/r2990/gift.webp'))&&rd('decode-ahead-r1714.js').includes('r2990/gift.webp'),'날아드는 보석 그림');assert.ok(/r2990g[^]*>정화</.test(s),'폭주 막대 이름');ok('함은 영웅 뒤로 비키고 빨리 사라짐, 터짐은 옆으로 번짐, 얻은 것이 영웅에게 날아듦, 막대 이름');}
// 13. R2991 자동 리뷰(12-26) 지적: 모이는 동안 정말 서 있고, 부순 둥지 쪽 남은 자리는 다른 둥지로, 중간보스 없는 지역에도 셋째 함이 있다
{const step=g.__STORYWORLD_SURVIVAL_R600__.pure.coreStride;assert.equal(typeof step,'function','걸음 길이 계산');assert.equal(step({speed:0,r2990Pace:1.2},1/30),0,'모이는 동안은 0');assert.ok(Math.abs(step({speed:2},.1)-.25)<1e-9);assert.ok(Math.abs(step({speed:0},.1)-.125)<1e-9,'물결 무리가 아니면 예전처럼');for(const e of [{},{speed:NaN},{speed:null},{speed:-3}])assert.ok(step(e,.1)>=0&&Number.isFinite(step(e,.1)),'깨진 걸음 '+JSON.stringify(e));
 const run=(shape,n,gone)=>{const w=world();w.room={id:'t',props:[]};w.time=5;w.player={x:30,y:31,hp:10};w.toast=()=>{};w.blocked=()=>false;{const mk=w.document.createElement;w.document.createElement=()=>Object.assign(mk(),{firstChild:{},lastChild:{},isConnected:true});}const G2=w.__STORYWORLD_SURVIVAL_SURGE_R2990__;const made=[],k=[1,2,3,4,5,6,7].find(j=>P.formOf(j).shape===shape),x={S:{serial:1},w:{n:k,left:n,phase:'spawn'},side:0};
  const nests={E:{x:45,y:30},S:{x:30,y:45},W:{x:15,y:30},N:{x:30,y:15}},env=sides=>({alive:made.length,cap:90,low:false,sides,A,c,mob:at=>{const e={x:at.x,y:at.y,hp:9,speed:1};made.push(e);return e;},leader:at=>{const e={x:at.x,y:at.y,hp:9,speed:1};made.push(e);return e;},nest:q=>sides.map(d=>nests[d]).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0]});
  let t=5;w.time=t;G2.spawn(x,t,env(ALL));const first=made.length;const left=ALL.filter(d=>!gone.includes(d));for(let i=0;i<4;i++){t+=.35;w.time=t;G2.spawn(x,t,env(left));}assert.equal(G2.inspect().lastError,null);return {first,late:made.slice(first)};};
 for(const [shape,gone] of [['herd',['E']],['herd',['S','E']],['ring',['E']],['spiral',['W','N']],['pincer',['E']]]){const r=run(shape,60,gone);assert.ok(r.first>0&&r.late.length>0,shape+' 나옴 '+r.first+'/'+r.late.length);for(const e of r.late){const a=ang(e,c),near=Object.keys(P.BEAR).sort((p,q)=>Math.abs(wrap(a-P.BEAR[p]))-Math.abs(wrap(a-P.BEAR[q])))[0];assert.ok(!gone.includes(near)||Math.abs(Math.abs(wrap(a-P.BEAR[near]))-Math.PI/4)<.02,shape+' 부순 '+gone+' 쪽에서 나옴 '+a.toFixed(2));}}
 let k=0;const m=W.midFallback(()=>({k:k++}));assert.equal(k,3,'정예 셋은 그대로');assert.equal(m.k,0,'하나가 함을 맡음');k=0;assert.equal(W.midFallback(()=>++k===1?null:{k}).k,2,'첫 정예가 못 나와도');assert.equal(W.midFallback(()=>null),null);assert.ok(/midFallback\(\(\)=>waveMob/.test(rd('survival-wings-r1430.js')),'물결에서 씀');
 // 심사 권고: 구슬 곁에서 열면 구슬에서 떨어진 자리, 폭주 제목은 짧게
 for(const p of [{x:30,y:31.4},{x:32,y:32},{x:31.6,y:31.8},{x:31,y:31},{x:29,y:30.4},{x:30,y:28.8}])for(const from of [p,{x:p.x+1,y:p.y},{x:p.x-1,y:p.y}]){const q=P.chestSeat(from,p,()=>true,c);assert.ok(Math.hypot(q.x-c.x,q.y-c.y)>=1.5,'구슬에서 떨어짐 '+JSON.stringify([p,q]));{const sx=(q.x-q.y)-(c.x-c.y),sy=((q.x+q.y)-(c.x+c.y))/2;assert.ok(!(Math.abs(sx)<2.2&&sy>-.3&&sy<2.6),'구슬 체력 막대에 안 닿음 '+JSON.stringify([p,sx,sy]));}const d={x:(q.x-q.y)-(p.x-p.y),y:((q.x+q.y)-(p.x+p.y))/2};assert.ok(Math.abs(d.x)>=1&&d.y<=.35,'영웅을 가리지 않음 '+JSON.stringify(d));}
 assert.ok(C.FEVER_TITLE<=1.2&&C.FEVER_TITLE>=.8,'폭주 제목 '+C.FEVER_TITLE);ok('모이는 무리는 서 있음, 부순 둥지 쪽에서 더 안 나옴, 중간보스 없는 지역도 함 셋, 구슬 곁 함 자리, 짧은 폭주 제목');}
console.log('OK R2990 CPU '+n+'묶음');
