// R1440 CPU check (사용자 2026-12-07 13:48Z "플레이어 체력비율에따라 받는데미지 수준 달리하게 체력이높을때는 666프로 데미지 더받고
//  체력이 많이 낮아지면 77프로 데미지 덜받는 식으로", 13:49Z "6.66배임"):
//  플레이어가 조종하는 영웅이 받는 피해 = 지금 체력 비율 구간 배율(높음 ×6.66 … 낮음 ×0.23, 사이 여러 단계).
//  한 타가 구간 경계를 넘으면 넘은 뒤 몫은 다음 구간 배율로(적분) + 한 타 손실 상한(최대 체력 30%) → 높은 체력에서 한 방에 빈사로 못 건너뜀.
//  모든 피해 감소(방어·보호막·성흔·난이도·멀티 배수·광폭화)가 끝난 실제 손실(R53 admit)에 곱한다. 낙인(R1358)·각성 충격·강제 서사는 그대로.
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
const FILE='hp-band-damage-r1440.js';
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
const read=p=>{try{return fs.readFileSync(p,'utf8');}catch(_){return null;}};
const src=read(path.join(R,'client-source',FILE));
ok('overlay source exists',!!src);
ok('runtime copy matches',src!==null&&read(path.join(R,'runtime-text',FILE))===src);
const html=read(path.join(R,'runtime-text','index.html'))||'';
ok('index.html loads overlay once',(html.match(/<script src="\.\/hp-band-damage-r1440\.js"><\/script>/g)||[]).length===1);
ok('overlay tag after inline R62 coop admit wrapper (wraps R53 admit outermost)',html.indexOf('hp-band-damage-r1440.js')>html.indexOf('const woundsOriginal=window.__STORYWORLD_HOSPITAL_WOUNDS_R53__')&&html.indexOf('const woundsOriginal=window.__STORYWORLD_HOSPITAL_WOUNDS_R53__')>0);
ok('public verify expects overlay',/hp-band-damage-r1440\.js/.test(read(path.join(ROOT,'scripts','verify-r96-public.py'))||''));
ok('CI workflow runs this check',/qa\/r1440\/r1440-cpu-check\.cjs/.test(read(path.join(ROOT,'.github','workflows','pages.yml'))||''));
ok('runtime manifest lists overlay',/hp-band-damage-r1440\.js/.test(read(path.join(R,'runtime-manifest.json'))||''));

const MAX=1000;
function env(opt={}){
 const store={};if(opt.pref)store['storyworld.r1440.hpBand']=JSON.stringify(opt.pref);
 const sb={console,Math,JSON,Set,Map,WeakMap,Number,String,Object,Array,Error,setInterval:()=>0,clearInterval:()=>{},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},window:{},document:undefined};
 vm.createContext(sb);
 vm.runInContext(`var started=true,loading=false,modal=null,zone='dist03',layer='STORY';var player={hp:${opt.hp??MAX},hero:'hwando'};
  function maxHP(){return ${MAX};}
  var baseCalls=[];
  window.__STORYWORLD_HOSPITAL_WOUNDS_R53__=Object.freeze({admit(actual,source){baseCalls.push(actual);return ${opt.hospital?'actual*.2':'actual'};},statusRows(){return [];},clear(){} });
  var lastAdmit;function hurt(damage,source){if(!(damage>0)||!Number.isFinite(damage))return 'ignored';let actual=damage;actual=window.__STORYWORLD_HOSPITAL_WOUNDS_R53__?.admit(actual,source)??actual;lastAdmit=actual;player.hp-=actual;if(player.hp<=0){player.hp=0;return 'dead';}return 'hit';}
  function updateHUD(){}`,sb);
 if(src)vm.runInContext(src,sb);
 if(opt.twice&&src)vm.runInContext(src,sb);
 sb.API=sb.window.__STORYWORLD_HP_BAND_R1440__||{missing:true,BANDS:[{at:NaN,mult:NaN},{at:NaN,mult:NaN}],HIT_CAP:NaN,multAt:()=>NaN,enabled:()=>null,state:()=>null};
 sb.rawAdmit=(a,s)=>sb.window.__STORYWORLD_HOSPITAL_WOUNDS_R53__.admit(a,s);
 sb.doHurt=(d,s)=>vm.runInContext('hurt',sb)(d,s);
 // 엔진 hurt 사슬을 지나 R53 admit 이 돌려준 손실(= 체력에서 빠지는 값)
 sb.admit=(a,s)=>{vm.runInContext('lastAdmit=undefined',sb);const p=vm.runInContext('player',sb),h=p.hp;sb.doHurt(a,s);const v=vm.runInContext('lastAdmit',sb);vm.runInContext('player',sb).hp=h;return v===undefined?a:v;};
 sb.P=()=>vm.runInContext('player',sb);
 sb.base=()=>vm.runInContext('baseCalls',sb);
 sb.run=c=>vm.runInContext(c,sb);
 return sb;}
const mob={id:'m1',kind:'melee'};

// 표(설정값 한 곳)
{const g=env(),A=g.API;ok('API exposed',!A.missing,Object.keys(A));
 if(!A.missing){const b=A.BANDS;
  ok('top band ×6.66 (user 13:49Z "6.66배")',b[0]&&b[0].mult===6.66,b[0]);
  ok('bottom band ×0.23 (77% less)',b[b.length-1]&&b[b.length-1].mult===.23&&b[b.length-1].at===0,b[b.length-1]);
  ok('at least 5 bands (several smooth steps)',b.length>=5,b.length);
  ok('bands sorted high→low and multipliers strictly decreasing',b.every((x,i)=>i===0||(x.at<b[i-1].at&&x.mult<b[i-1].mult)),b);
  ok('per-hit cap is a table value in (0,0.5]',A.HIT_CAP>0&&A.HIT_CAP<=.5,A.HIT_CAP);
  ok('bands table frozen (one source of truth)',Object.isFrozen(b));}
}
// 정상 경로
{const g=env();const r=g.admit(1,mob);ok('full HP: 1 actual → 6.66',near(r,6.66),r);}
{const g=env({hp:200});const r=g.admit(10,mob);ok('20% HP: 10 actual → 2.3 (×0.23)',near(r,2.3),r);}
{const g=env({hp:620});const r=g.admit(1,mob);ok('62% HP: middle band multiplier between top and bottom',r<6.66&&r>.23&&near(r,g.API.multAt(.62)),r);}
// 경계값
{const g=env({hp:850});const r=g.admit(1,mob);ok('exactly 85%: loss below 85% uses next band (×'+g.API.BANDS[1].mult+')',near(r,g.API.BANDS[1].mult),r);}
{const g=env({hp:851});const r=g.admit(1,mob);const exp=1+(1-1/6.66)*g.API.BANDS[1].mult;ok('851/1000: first 1 HP at ×6.66 then rest at next band (integrated)',near(r,exp,1e-6),[r,exp]);}
{const g=env({hp:1000});const r10=g.admit(10,mob);ok('full HP 10 actual stays in top band → 66.6',near(r10,66.6),r10);}
{const g=env({hp:1000});const r=g.admit(30,mob);const m1=g.API.BANDS[1].mult;const exp=150+(30-150/6.66)*m1;ok('full HP 30 actual crosses 85% boundary → '+exp.toFixed(3),near(r,exp,1e-6),[r,exp]);}
{const g=env({hp:1000});const r=g.admit(100,mob);ok('full HP big hit capped to HIT_CAP·maxHP (no skip to near-death)',near(r,g.API.HIT_CAP*MAX),r);}
{let worst=1;for(const a of [5,20,50,100,300,1000,5000,1e6]){const g=env({hp:1000});g.doHurt(a,mob);worst=Math.min(worst,g.P().hp/MAX);}
 ok('from full HP no single hit ends below 70% (any size)',worst>=.7-1e-9,worst);}
{let worst=1;for(const a of [5,50,500,1e6]){const g=env({hp:900});g.doHurt(a,mob);worst=Math.min(worst,g.P().hp/MAX);}
 ok('from 90% no single hit ends below 60%',worst>=.6-1e-9,worst);}
{const g=env({hp:1000.5});const r=g.admit(1,mob);ok('HP above max clamps to top band',near(r,6.66),r);}
// 낮은 체력 회귀: 치명타는 여전히 치명
{const g=env({hp:100});g.doHurt(500,mob);ok('10% HP, 500 actual (>100/0.23) still lethal',g.P().hp<=0,g.P().hp);}
{const g=env({hp:100});g.doHurt(400,mob);ok('10% HP, 400 actual survives at 8 (×0.23)',near(g.P().hp,8,1e-6),g.P().hp);}
// 연속성·단조
{let prev=-1,mono=true;for(let a=.5;a<=400;a+=.5){const g=env({hp:930});const r=g.admit(a,mob);if(r<prev-1e-9)mono=false;prev=r;}ok('loss monotonic in actual damage',mono);}
{const a=env({hp:550.001}).admit(2,mob),b=env({hp:549.999}).admit(2,mob);ok('continuous across a boundary (550.001 vs 549.999)',Math.abs(a-b)<.01,[a,b]);}
// 전체 생존량: 가득 → 0 까지 필요한 실제 피해 합 = Σ(구간 폭/배율)
{const g=env({hp:1000});let raw=0,n=0;while(g.P().hp>0&&n<100000){g.doHurt(.5,mob);raw+=.5;n++;}
 const B=g.API.BANDS;let exp=0;for(let i=0;i<B.length;i++){const top=i===0?1:B[i-1].at;exp+=(top-B[i].at)*MAX/B[i].mult;}if(!(exp>0))exp=NaN;
 ok('total raw damage full→0 equals Σ band width/mult ('+exp.toFixed(1)+')',Math.abs(raw-exp)<=1,[raw,exp]);}
// 예외: 강제 서사·각성 충격, 0·음수·NaN, 끄기
{const g=env();ok('forcedStory source unchanged',g.admit(10,{forcedStory:true})===10);}
{const g=env();ok('awakening-shock unchanged',g.admit(10,{kind:'awakening-shock'})===10);}
{const g=env();ok('0/negative/NaN pass through unchanged',g.rawAdmit(0,mob)===0&&g.rawAdmit(-3,mob)===-3&&Number.isNaN(g.rawAdmit(NaN,mob)));}
// 회귀(r86 enemy-check·cold-check): hurt 밖에서 R53 admit API 를 직접 부르면(예산 나누기 단위 검사) 배율 없음
{const g=env({hp:1000});ok('direct R53 admit API call outside hurt is unchanged',g.rawAdmit(100,mob)===100,g.rawAdmit(100,mob));}
{const g=env({hp:1000,hospital:true});ok('direct R53 admit outside hurt: hospital 20% split unchanged',g.rawAdmit(100,mob)===20);}
// 다른 오버레이가 R1440 뒤에 hurt 를 다시 감싸도(바깥) 적용
{const g=env({hp:1000});g.run('{const b=hurt;hurt=function(d,s){return b.call(this,d,s);};}');const r=g.admit(1,mob);ok('later outer hurt wrapper still scaled',near(r,6.66),r);}
// hurt 안에서 예외가 나도 깊이 표시가 남지 않음
{const g=env({hp:1000});g.run('{const b=hurt;hurt=function(d,s){if(s&&s.boom)throw Error("boom");return b.call(this,d,s);};}');try{g.doHurt(1,{boom:true});}catch(_){}ok('after a throwing hurt call, direct admit stays unchanged',g.rawAdmit(10,mob)===10,g.rawAdmit(10,mob));}
{const g=env({pref:{on:false}});ok('setting off → unchanged',g.admit(10,mob)===10);}
{const g=env({pref:{on:false}});ok('setting off → API reports off',g.API.enabled()===false);}
// 순서: R53 병원 상처(지연 몫) 등 안쪽 admit 은 바뀐 값을 받는다
{const g=env({hospital:true});const r=g.admit(1,mob);ok('inner R53 admit receives scaled amount',near(g.base()[0],6.66),g.base());ok('returns inner R53 result',near(r,6.66*.2),r);}
// 두 번 실행해도 한 번만 곱함
{const g=env({twice:true});const r=g.admit(1,mob);ok('loaded twice → scaled once',near(r,6.66),r);}
// 멀티: 전역 player 를 피해자로 바꿔 끼우면(R62 withPlayer) 그 영웅의 체력 비율을 쓴다
{const g=env({hp:1000});g.run('player={hp:200,hero:"neon"}');const r=g.admit(10,mob);ok('coop: uses swapped victim player hp ratio',near(r,2.3),r);}
// 무한생존·사몽 모드도 적용(모드 예외 없음)
{const g=env();g.window.__STORYWORLD_SURVIVAL_R600__={active:()=>true};const r=g.admit(1,mob);ok('survival active: still applies',near(r,6.66),r);}
// 표시: 구간 이름·배율
{const g=env({hp:1000});const s=g.API.state();ok('state reports band index/mult',s&&s.index===0&&s.mult===6.66,s);}
{const g=env({hp:100});const s=g.API.state();ok('state at 10% → last band',s&&s.index===g.API.BANDS.length-1&&s.mult===.23,s);}

const pass=checks.filter(c=>c.pass).length;
for(const c of checks)console.log((c.pass?'PASS':'FAIL')+' '+c.name+(c.pass?'':' :: '+JSON.stringify(c.detail)));
console.log(`R1440 CPU ${pass}/${checks.length}`);
if(pass!==checks.length)process.exit(1);
