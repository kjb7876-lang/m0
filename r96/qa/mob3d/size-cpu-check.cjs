// R2293 앞서 발견한 버그: 부조 인형 몹이 태어난 뒤 새 원화가 늦게 읽히면(30 장면 넘게 옛 그림) 옛 그림 칸을 새 원화 칸으로 셈해 3D 키가 절반으로 굳었다(되살아난 수호기사).
//  정상: 새 원화로 여섯 번 재고 멈춤 / 경계: 30 장면까지는 기다림, 옛 그림뿐이면 어림값 / 회귀: 새 원화가 나오면 어림값을 버림, 부조 인형이 아닌 몹은 그대로.
const assert=require('assert'),{world,room0}=require('./lib.cjs').tools;let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
const A=world({room:room0('dist04')}).win.__STORYWORLD_MOB3D_R1410__,f=A.sizeFrom;assert.strictEqual(typeof f,'function','sizeFrom 이 있어야 함');
const quad=h=>[[0,0],[h,0],[h,h],[0,h]],row=(p,h)=>({sourcePath:p,points:quad(h)}),K={size:/201-revived/},C={px:1.65,fit:1},NEW='assets/r1395/201-revived-warden-knight/walk_side6.webp',OLD='assets/episode1a/corrupted_guardian.webp';
const inst=()=>({hs:[],born:0}),near=(a,b,m)=>ok(Math.abs(a-b)<1e-6,m+' '+a+' ≠ '+b),want=128*1.65*200/512/50,frac=()=>.8;
// 정상
{const i=inst();for(let k=0;k<9;k++)f(i,[row(NEW,128)],50,K,C,k,frac);near(i.targetU,want,'새 원화 키');ok(i.hs.length===6,'여섯 번 재고 멈춤 '+i.hs.length);near(i.target,want*50,'화면 키');ok(i.cs.length===6,'칸 표본');}
// 경계: 30 장면까지는 아무 값도 안 남기고, 그 뒤에는 옛 그림의 보이는 키(칸 높이 × 보이는 비율)
{const i=inst();for(let k=0;k<=30;k++)f(i,[row(OLD,90)],50,K,C,k,frac);ok(!i.hs.length&&i.targetU===undefined,'30 장면까지 기다림');f(i,[row(OLD,90)],50,K,C,31,frac);near(i.targetU,90*.8/50,'옛 그림의 보이는 키');ok(!i.cs?.length,'옛 그림은 칸 표본이 아님');}
// 회귀: 옛 그림으로 굳은 뒤에도 새 원화가 나오면 다시 잰다
for(const late of [31,33,36,37,60,400]){const i=inst();for(let k=0;k<late;k++)f(i,[row(OLD,90)],50,K,C,k,frac);f(i,[row(NEW,128)],50,K,C,late,frac);near(i.targetU,want,'늦게 읽힌 새 원화 '+late);for(let k=0;k<20;k++)f(i,[row(k%2?NEW:OLD,k%2?128:90)],50,K,C,late+1+k,frac);near(i.targetU,want,'그 뒤 섞여 나와도 그대로 '+late);ok(i.hs.length===6,'여섯 번');}
// 같은 순간 테 그림과 함께 와도 새 원화만
{const i=inst();f(i,[row('r409:o:1',150),row(NEW,128)],50,K,C,99,frac);near(i.targetU,want,'테 그림은 건너뜀');}
// 부조 인형이 아닌 몹(크기 표 있음·없음)
{const i=inst();for(let k=0;k<8;k++)f(i,[row(NEW,100)],50,K,undefined,k,frac);near(i.targetU,100*.8/50,'입체 몹은 보이는 키');const j=inst();f(j,[row(OLD,100)],50,{test:/zzz/},undefined,0,frac);near(j.targetU,100*.8/50,'크기 표 없는 몹은 바로 잼');}
// 빈 값
{const i=inst();f(i,[],50,K,C,99,frac);f(i,[row(NEW,0)],50,K,C,99,frac);f(i,[{sourcePath:NEW}],50,K,C,99,frac);ok(!i.hs.length,'빈 줄·높이 0·꼭짓점 없음은 안 남김');}
console.log(JSON.stringify({pass:n,fail:0}));
