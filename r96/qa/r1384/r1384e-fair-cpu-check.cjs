// R1384e 3D 헌터 화살 판정 = 엔진 출발점 기준 — CPU 검사
//  원인(SW-0027 hero-summon-v1 browser.mjs:610 흔들림, main 99cfb981 배포 CI): 3D 시위 기준점이 얼굴 높이라 땅 위 18px 로 그리는 화살의
//  땅 자리가 영웅 뒤(화면 위쪽) 0.7~1.7칸으로 밀렸다. 그림만의 보정이 판정을 바꿔 ① 영웅 뒤에 선 다른 몹을 먼저 맞히고 ② 길이 늘어
//  엔진보다 늦게 닿았다(세로 화면 하네스 40발 중 22발 놓침).
//  고침(fair, 엔진 출발점 = 영웅 발): ① 3D 길(출발점→표적)에만 걸리고 엔진 길에는 안 걸리는 몹은 이 화살이 이미 지나간 것으로 치고 관통 수를 그만큼 늘림
//             ② 길이 늘어난 만큼만 빨라져 표적에 닿는 시각 = 엔진 출발점에서 원래 속도로 날 때(짧아지면 속도 그대로), 표적 뒤 사거리 그대로
//  ① 연결: 원본 = 사본, CI 줄
//  ② 늘어난 길: 닿는 시각이 엔진과 같음, 방향은 3D 출발점→표적 그대로, 표적 뒤로 나는 거리 그대로
//  ③ 줄어든 길: 속도·수명 그대로(launch3d 결과 그대로)
//  ④ 3D 길에만 걸리는 몹만 건너뜀(엔진 길 위 몹은 그대로 맞음)
//  ⑤ 잘못된 입력 → null
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch(_){return null;}};
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};const near=(a,b,e)=>Math.abs(a-b)<=e;
const Cy='hunter-cycle-3d-r1364.js',c=rd('client-source/'+Cy)||'';
ok(!!c&&c===rd('runtime-text/'+Cy),'① R1364 원본 = 사본');
ok(/r1384e-fair-cpu-check\.cjs/.test(rd('../.github/workflows/pages.yml')||''),'① CI 줄');
const win={};const sb={window:win,localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'loading'},performance:{now:()=>0},Number,Math,Object,String,Array,JSON,Set,console};win.addEventListener=()=>{};
vm.createContext(sb);try{vm.runInContext(c,sb);}catch(e){ok(false,'불러오기 '+e);}const A=win.__STORYWORLD_HUNTER_CYCLE_R1364__;
const F=A&&A.fair;ok(typeof F==='function','fair() 내보냄');
if(typeof F==='function'){
 // 엔진 출발점 (10,10), 표적 (14,10) 거리 4, 속도 16, 수명 .7 / 3D 출발점은 영웅 뒤 (9,9)
 const n={x:10,y:10,vx:16,vy:0,life:.7},tg={x:14,y:10},Lx=9,Ly=9,d=Math.hypot(14-Lx,10-Ly),L={x:Lx,y:Ly,vx:16*(14-Lx)/d,vy:16*(10-Ly)/d,life:.7+(d-4)/16};
 const foes=[{id:'back',x:9.5,y:9.45,radius:.4},{id:'lane',x:12,y:10,radius:.4},{id:'side',x:9,y:12,radius:.4},{id:'mid',x:11.5,y:9.5,radius:.3}];
 const r=F(n,L,tg,foes,.14);
 ok(!!r,'② 결과 있음');
 if(r){const sp=Math.hypot(r.vx,r.vy),tHit=d/sp;
  ok(near(tHit,4/16,1e-9),'② 늘어난 길: 표적에 닿는 시각 = 엔진 출발점에서 원래 속도 ('+tHit.toFixed(4)+' = '+(4/16).toFixed(4)+'초)');
  ok(near(Math.atan2(r.vy,r.vx),Math.atan2(L.vy,L.vx),1e-9),'② 방향은 3D 출발점→표적 그대로');
  ok(near((r.life-tHit)*sp,(.7-4/16)*16,1e-9),'② 표적 뒤로 나는 거리 그대로 ('+((r.life-tHit)*sp).toFixed(3)+')');
  ok(r.ghost.join(',')==='back,mid','④ 3D 길에만 걸리는 몹(영웅 뒤·길 중간)만 건너뜀, 엔진 길 위 몹은 그대로 ['+r.ghost.join(',')+']');}
 const rt=F(n,L,{...tg,radius:.4},foes,.14),cr=.54;
 ok(!!rt&&near((d-cr)/Math.hypot(rt.vx,rt.vy),(4-cr)/16,1e-9),'② 표적 몸(반지름+화살)에 닿는 시각 = 엔진 출발점에서 원래 속도');
 const L2={x:11,y:10.2,vx:16,vy:0,life:.6},r2=F(n,L2,tg,foes,.14);
 ok(!!r2&&r2.vx===L2.vx&&r2.vy===L2.vy&&r2.life===L2.life,'③ 줄어든 길: 속도·수명 그대로');
 ok(F(null,L,tg,foes,.14)===null&&F(n,{...L,vx:NaN},tg,foes,.14)===null&&F(n,L,null,foes,.14)===null,'⑤ 잘못된 입력 → null');
 ok(/s\.hit\.add\(/.test(c)&&/s\.pierce\+=|s\.pierce=/.test(c),'④ place 가 건너뛸 몹을 맞은 목록에 넣고 관통 수를 늘림');
}
console.log(fail?'R1384e FAIL '+fail:'R1384e OK');process.exit(fail?1:0);
