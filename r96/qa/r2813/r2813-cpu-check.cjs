// R2813: 같은 몹이 만날 때마다 3D 크기가 최대 25% 달랐다(네발 가고일: 칸 높이 3.95~5.12). 새 3D 는 처음 여섯 장면(0.1초)에 2D 칸 높이를 재고 굳히는데,
//  2D 는 처음 0.6초 동안 제 기준 키를 찾아가며 크기가 바뀐다(mob-dir-art-r1377 lock35) → 자리 잡은 뒤의 2D 크기를 따라간다.
//  정상: 2D 가 자리 잡으면 그 크기로 / 경계: 숨쉬기(±2%)·짧은 튐·빈 줄·덜 잰 몹은 그대로 / 회귀: 걷기·대기 시트의 칸 크기가 달라도, 공격 중에도 흔들리지 않음, 한 번에 튀지 않음.
const assert=require('assert'),{world,room0}=require('../mob3d/lib.cjs').tools;let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
const A=world({room:room0('dist05')}).win.__STORYWORLD_MOB3D_R1410__,f=A.sizeFrom,g=A.settleSize;assert.strictEqual(typeof g,'function','settleSize 가 있어야 함');
const P=50,K={size:/202-black/},IDLE='assets/r1395/202-black-pillar-gargoyle-a/idle_side4.webp',WALK='assets/r1395/202-black-pillar-gargoyle-a/walk_side6.webp',quad=h=>[[0,0],[h,0],[h,h],[0,h]],row=(p,u)=>({sourcePath:p,points:quad(u*P)}),med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
// 처음 여섯 장면을 u0 로 잰 몹. run: 초마다 fps 장면, h(t) = 그때 2D 칸 높이(화면 한 칸 길이), 시트·자세도 때마다 바꿀 수 있음
const born=(u0,p=IDLE)=>{const i={hs:[],born:0,pose:'idle'};for(let k=0;k<8;k++)f(i,[row(p,u0)],P,K,undefined,k,()=>.55);i.cellU=med(i.cs);return i;};
const run=(i,sec,h,{t0=1,fps=60,sheet=()=>IDLE,pose=()=>'idle'}={})=>{let big=0;for(let k=0;k<sec*fps;k++){const t=t0+k/fps,u=h(t-t0,k);i.pose=pose(t-t0,k);const c=i.cellU;g(i,u===null?[]:[row(sheet(t-t0,k),u)],P,K,t);big=Math.max(big,Math.abs(i.cellU/c-1));}return big;};
const close=(a,b,e,m)=>ok(Math.abs(a/b-1)<=e,`${m} ${a} ≠ ${b}`);
// 정상: 크게도 작게도, 어느 장면 속도에서도 자리 잡은 크기로 간다
for(const [u0,u1] of [[5.12,4.45],[3.92,4.5],[4.9,3.9]])for(const fps of [20,60,144]){const i=born(u0),r=i.targetU/i.cellU,b=run(i,3,t=>t<.4?u0+(u1-u0)*t/.4:u1,{fps});close(i.cellU,u1,.012,`${fps}장 칸`);close(i.targetU/i.cellU,r,1e-6,'보이는 키도 같은 비율');if(fps>=60)ok(b<=.02,'한 장면에 2% 넘게 튀지 않음 '+b);}
{const a=born(5.12),b=born(3.92);run(a,3,()=>4.5);run(b,3,()=>4.5);close(a.cellU,b.cellU,.012,'언제 만나도 같은 크기');}
// 몸이 실제로 커지면(광폭화 +8%) 2D 처럼 따라 커진다
{const i=born(4.5);run(i,2,t=>t<.5?4.5:4.5*1.08);close(i.cellU,4.5*1.08,.012,'커진 몸을 따름');}
// 경계
{const i=born(4.5);run(i,6,t=>4.5*(1+.02*Math.sin(t*3)));ok(i.cellU===4.5,'숨쉬기에는 그대로 '+i.cellU);}
{const i=born(4.5);run(i,3,t=>t>1&&t<1.2?5.4:4.5);ok(i.cellU===4.5,'0.2초 튐은 무시 '+i.cellU);}
{const i=born(4.5);run(i,2,()=>null);run(i,2,()=>0);g(i,[{sourcePath:IDLE}],P,K,9);ok(i.cellU===4.5&&Number.isFinite(i.targetU),'빈 줄·높이 0·꼭짓점 없음');}
{const i={hs:[],born:0,pose:'idle'};run(i,1,()=>4.5);ok(i.cellU===undefined&&i.targetU===undefined,'아직 안 잰 몹은 손대지 않음');}
{const i=born(4.5);run(i,1,()=>4.5,{t0:50});run(i,2,()=>5.2,{t0:3});close(i.cellU,5.2,.012,'시간이 되돌아가도(방 다시 들어옴) 이어서 잼');}
// 회귀: 칸 크기가 다른 시트·공격 자세·칸마다 다른 배율에는 흔들리지 않는다
{const i=born(3.9);run(i,4,t=>(t%2<1?3.9:5.01),{sheet:t=>t%2<1?IDLE:WALK,pose:t=>t%2<1?'idle':'walk'});ok(i.cellU===3.9,'걷기 시트가 커도 그대로 '+i.cellU);}
{const i=born(4.5);run(i,2,()=>5.4,{pose:()=>'attack'});ok(i.cellU===4.5,'공격 중에는 재지 않음');run(i,1,()=>5.4,{t0:4,pose:()=>'hit'});ok(i.cellU===4.5,'맞을 때도');}
{const i=born(4.5);run(i,3,(t,k)=>(k%24<12?4.5:5.3));ok(i.cellU===4.5,'칸마다 배율이 다르면 그대로 '+i.cellU);}
{const i=born(4.5);i.guess=true;run(i,2,()=>5.4);ok(i.cellU===4.5,'옛 그림으로 어림한 몹은 새 원화를 기다림');}
console.log('R2813 cpu-check PASS '+n);
