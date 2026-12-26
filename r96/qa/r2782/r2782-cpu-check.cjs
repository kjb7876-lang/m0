// R2782: 새로 나타난 3D 몹이 처음 30 장면 동안 아주 작게(키 0 → 대신 쓰는 값) 보이던 버그, 그리고 첫 묶음 여섯의 2D 그림 줄.
//  원인: 크기 표의 정규식이 게임이 실제로 그리는 2D 그림(r1349·r1337 시트)과 안 맞거나 새 원화가 늦게 읽히면, 30 장면을 기다리는 동안 키가 비어 있었다.
//  정상: 첫 장면부터 옛 그림의 보이는 키 / 경계: 줄 없음·높이 0 이면 그대로 비움, 굳는 값(targetU·hs)은 안 남김 / 회귀: 새 원화가 나오면 그 키로.
const assert=require('assert'),{world,room0}=require('../mob3d/lib.cjs').tools;let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},near=(a,b,m)=>ok(Math.abs(a-b)<1e-6,m+' '+a+' ≠ '+b);
const A=world({room:room0('dist02')}).win.__STORYWORLD_MOB3D_R1410__,f=A.sizeFrom,quad=h=>[[0,0],[h,0],[h,h],[0,h]],row=(p,h)=>({sourcePath:p,points:quad(h)}),frac=()=>.8;
const K={size:/201-revived/},NEW='assets/r1395/201-revived-warden-knight/walk_side6.webp',OLD='assets/episode1a/corrupted_guardian.webp';
for(const card of [undefined,{px:1.65,fit:1}])for(const at of [0,1,15,30]){const i={hs:[],born:0};f(i,[row(OLD,90)],50,K,card,at,frac);near(i.target,72,'첫 장면부터 보이는 키 '+at);ok(!i.hs.length&&i.targetU===undefined,'굳는 값은 아직 없음');}
{const i={hs:[],born:0};f(i,[],50,K,undefined,0,frac);ok(i.target===undefined,'줄이 없으면 비움');f(i,[row(OLD,0)],50,K,undefined,1,frac);ok(i.target===undefined,'높이 0 은 비움');}
{const i={hs:[],born:0};for(let k=0;k<9;k++)f(i,[row(OLD,90)],50,K,undefined,k,frac);f(i,[row(NEW,128)],50,K,undefined,9,frac);near(i.target,128*.8,'새 원화가 나오면 그 키');ok(i.hs.length===1,'새 원화로만 잼');}
{const i={hs:[],born:0};for(let k=0;k<9;k++)f(i,[row(NEW,128)],50,K,undefined,k,frac);f(i,[row(OLD,40)],50,K,undefined,10,frac);near(i.target,128*.8,'다 잰 뒤에는 옛 그림에 안 흔들림');}
// 첫 묶음: 게임이 실제로 그리는 2D 그림이 크기 표와 맞음(브라우저에서 읽은 이름)
for(const [k,...P] of [['swampSpirit','assets/r380/mobs/swamp-spirit-v1.webp','assets/r1349/dots/swampspirit-idle4-hit3.webp'],['marketSuspect','assets/r1337/mobs/blackmarket-v1.webp','assets/r1337/mobs/blackmarket-up.webp','assets/r1337/mobs/blackmarket-down.webp'],['webBoundGuard','assets/r1349/dots/webguard-idle4-hit3.webp'],['drugCraver','assets/r380/mobs/drug-craver-v1.webp'],['hellgateSentry','assets/r1395/205-hellgate-sentry-demon/walk_side6.webp']])for(const p of P){const re=A.sizeRe(k);ok(re,'크기 표 '+k);ok(re.test(p),k+' 크기 표가 '+p+' 를 앎');}
console.log('R2782 cpu-check PASS '+n);
