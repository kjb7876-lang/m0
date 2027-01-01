// R1600 3D 영웅 모습 — 새 몸(R1600 GLB)에만 쓰는 재질·먹선·칼 궤적과, 계산기(hero-rig-r1600.js)의 뼈 값을 모델에 옮기는 부분.
//  · 재질: 그림(텍스처) 색을 그대로 살리고 그 위에 왼쪽 위 빛 3단 명암, 구석 그늘, 쇠붙이 광택, 붉은 빛줄기, 가장자리 빛만 얹는다. 장면 조명을 안 받아 어느 맵·탑에서도 같은 색이다.
//  · 대검: 칼날 전체에 흰 테를 두르지 않는다. 베는 순간에만 나아가는 쪽 날이 짧게 빛나고, 칼 면이 바늘처럼 얇게 보일 자리에서는 손안에서 30도 안쪽으로 돌려 면을 보인다.
//  · 먹선: 화면 픽셀 두께로 그린다(멀어도 뭉치지 않고 가까워도 두꺼워지지 않는다). 칼끝에서는 저절로 가늘어진다.
//  · 칼 궤적: 실제 칼날이 지나간 자리만 잇는 붓 자국(최대 불투명도 .6).
//  · 바닥 그림자: 두 장화 밑의 작은 접지 그림자와, 팔다리·대검을 바닥에 눕힌 짧고 옅은 몸 그림자를 한 장에 그린다. 몸 아래 바닥에 깔리므로 장화를 덮지 않는다.
//  · 그리는 차례(본편, opt.over): 하늘 안개 판(r98-sky-haze)은 불투명한 것을 다 그린 뒤 화면 전체를 덮는다 → 몸을 깊이 쓰는 반투명 줄에 세워 안개·바닥 무늬 다음, 이펙트 앞에 그린다(2D 몹과 같은 줄).
//  · 맨손으로 시전하는 영웅(무기 뼈가 없음)은 칼 궤적·칼 면 돌리기가 없고, 대신 닿는 순간에 고유색 빛(그림의 발광 자리)이 밝아진다. 시전 이펙트는 게임의 프레임 시트가 맡는다.
//  게임 상태는 읽지 않는다. 본편은 hero-motion-r1600.js, 탑은 탑 쪽 덧댐이 update 를 부른다.
(()=>{'use strict';
const host=typeof window==='undefined'?globalThis:window;
if(host.__STORYWORLD_HERO_LOOK_R1600__)return;
const {min,max,hypot,exp,abs,PI}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// R4350 둘레선(먹선과 바깥 옅은 테)은 그리지 않는다(사용자 2026-12-31 "모두 빼기"). 먹선만 빼면 옅은 테가 흰 오려 붙인 자국처럼 남아 둘을 함께 뺐다. 되돌리기: localStorage storyworld.r4350.outline='on' 뒤 새로 고침
const OUTLINE=(()=>{try{return host.localStorage.getItem('storyworld.r4350.outline')==='on';}catch(_){return false;}})();
const HEROES=Object.freeze({
 slayer:Object.freeze({rim:[.99,.55,.50],ink:[.075,.028,.030],pale:[.80,.66,.56],glow:[1.25,.16,.12],edge:[1,.88,.78],cool:[.13,.17,.25],lit:[1.13,1.08,1.02],shade:[.60,.55,.62],lift:.30,sat:1.04,
  reach:[-.31,1.48],trail:Object.freeze({r0:.78,r1:1.46,dark:[.30,.01,.02],main:[.90,.06,.08],hot:[1,.82,.70],life:.13,a:.60,ink:Object.freeze({sheet:'assets/r3351/slash/slayer.webp',r0:.16,r1:1.50,ink:[.20,.0,.115],edge:[1.,.16,.12],life:.21,wash:.12/* 풀밭의 초록이 비쳐 올리브색이 되던 것: 먹에 검붉은 자줏빛을 섞고, 붉은 비침은 옅게 */})}),body:Object.freeze({parry:Object.freeze({out:28,yaw:0}),alive:Object.freeze({tip:1.48})/* 늘어뜨린 칼끝이 땅에 묻히지 않게(R2582) */,regrip:.115,twin:true/* 양날 대검: 반 바퀴 돌려 쥐어도 같은 칼(R2589) */,heavy:Object.freeze({w:11,z:.42,kick:.44,most:3.9,rest:.70,face:[.195,.03,.37]/* 세워 든 칼이 얼굴 앞에 오면 이만큼 비킨다 */})/* 대검의 무게: 꺾을 때 칼끝이 늦게 따라온다 */,coat:Object.freeze({hem:Object.freeze([48,45,42,39])})})}),
 // 윤서하: 크림색 긴 외투, 푸른 시계 후광(#78CEFF). 밝은 천이 허옇게 뜨지 않게 밝은 쪽을 눌러 둔다
 seoha:Object.freeze({rim:[.62,.80,.98],ink:[.040,.036,.060],pale:[.34,.47,.62],glow:[.47,.81,1.],cool:[.12,.20,.30],lit:[1.04,1.02,1.00],shade:[.56,.56,.68],lift:.20,sat:1.06,rimK:.36,crown:.34,air:.75/* 긴 머리·후광이 등에 드리운 붙박이 그늘은 머리가 움직이면 어긋난다 → 밝은 외투에서는 거의 뺀다 */,trail:null,body:Object.freeze({parry:Object.freeze({arm:-34,out:0,yaw:15,quit:.15}),coat:Object.freeze({hem:Object.freeze([47,44,41,38]),lag:Object.freeze([9,8,14])/* 휙 돌거나 뛰쳐나갈 때 네 자락이 판자처럼 펼쳐지지 않게(R2909) */})}),tower:Object.freeze({crown:0,rim:[.45,.72,1.],lit:[.76,.72,.67],shade:[.32,.30,.37]})}),
 // 네온: 검은 찢긴 옷과 창날의 청록 번개(#34E6C4). 창은 손안에서 미끄러지므로 궤적은 창날 길이만큼만
 neon:Object.freeze({rim:[.50,.96,.84],ink:[.030,.044,.046],pale:[.40,.64,.58],glow:[.14,1.04,.66],gem:.8,edge:[.80,1.,.94],blade:[.76,.86,1.02,1.18],cool:[.10,.20,.22],lit:[1.10,1.08,1.05],shade:[.55,.60,.64],lift:.30,sat:1.06,rimK:.50,crown:.30,
  reach:[-.58,1.14],trail:Object.freeze({r0:.64,r1:1.16,dark:[.01,.15,.13],main:[.08,.88,.68],hot:[.80,1.,.94],life:.12,a:.60,ink:Object.freeze({r0:.38,r1:1.18,ink:[.006,.062,.058],edge:[.12,.98,.76],life:.21,stab:[0],thrust:.19})}),tower:Object.freeze({crown:0,lift:.20,rim:[.30,.95,.75],lit:[1.02,1.,.96],shade:[.44,.49,.52]}),
  body:Object.freeze({parry:Object.freeze({arm:-34,out:0,yaw:0}),mane:Object.freeze({rise:Object.freeze([102,92,80,70,62,57,53,50,47])}),coat:Object.freeze({hem:Object.freeze([50,47,44,41]),lag:Object.freeze([9,8,14]),apron:Object.freeze([50,34,34,36]),loin:Object.freeze({g:1.8,tilt:Object.freeze([34,30,24,20])})})})}),
  // 미카엘라: 흰 갑옷과 검은 외투, 분홍 하트(#FF5FA8). 지팡이는 베는 날이 아니라 궤적·날 빛이 없고, 자루가 둥글어 하트의 넓은 면을 보는 쪽으로 크게 돌릴 수 있다
  michaela:Object.freeze({rim:[.98,.66,.82],ink:[.052,.030,.046],pale:[.80,.56,.68],glow:[1.25,.34,.72],gem:.9,cool:[.17,.17,.28],lit:[1.00,.985,.985],shade:[.55,.55,.66],lift:.20,sat:1.06,rimK:.34,crown:.32,trail:null,wand:true,turn:1.25,body:Object.freeze({parry:Object.freeze({yaw:0}),coat:Object.freeze({stiff:[200,150,120,100],g:6.4,hem:Object.freeze([50,47,44,41]),lag:Object.freeze([9,8,14])}),mane:Object.freeze({drag:2.4})/* 달릴 때 꽁지머리가 등에 붙어 까딱이지 않고 뒤로 날린다 */})/* 두꺼운 외투: 밑단이 안으로 말리지 않고 치마폭처럼 벌어진다 */,reach:[-.20,.58],tower:Object.freeze({crown:0,rim:[.95,.50,.72],lit:[.74,.70,.71],shade:[.32,.29,.36]})}),
  // 라우렌: 자주색 긴 외투와 강철 판금, 보랏빛 룬 건틀릿과 창날(#C8A0DF). 넓게 베는 창이라 궤적을 조금 길게 남긴다
  lauren:Object.freeze({rim:[.80,.64,1.],ink:[.042,.026,.054],pale:[.70,.57,.82],glow:[.66,.27,1.18],gem:.9,edge:[.95,.88,1.],blade:[.76,.86,1.02,1.18],cool:[.14,.14,.26],lit:[1.10,1.06,1.06],shade:[.56,.54,.66],lift:.26,sat:1.06,rimK:.44,crown:.30,
   reach:[-.58,1.14],trail:Object.freeze({r0:.62,r1:1.16,dark:[.07,.01,.16],main:[.50,.17,.94],hot:[.95,.86,1.],life:.14,a:.60,ink:Object.freeze({sheet:'assets/r3351/slash/lauren.webp',r0:.38,r1:1.18,ink:[.045,.012,.10],edge:[.66,.36,1.],life:.21,stab:[4],back:1.5})}),body:Object.freeze({parry:Object.freeze({arm:-34,out:0,yaw:0}),mane:Object.freeze({rise:Object.freeze([108,98,86,74,64,58])}),coat:Object.freeze({stiff:[260,220,200,180],g:9,hem:Object.freeze([42,40,38,36]),cone:[46,28,24,20]})/* 빳빳한 긴 외투: 엉덩이께에서 부풀지 않고 밑단까지 곧게 퍼진다. 앞자락이 옆으로 누우면 둥근 막대처럼 보여 들리는 각을 줄임 */}),tower:Object.freeze({crown:0,lift:.18,rim:[.62,.42,.98],lit:[1.00,.96,.97],shade:[.44,.42,.52]})}),
  // 헌터: 검은 가죽과 핏빛 문양(#E0202C), 왼손의 긴 활. 활은 베는 날이 아니라 궤적이 없다. 휘는 활은 몸과 같은 뼈대의 메시라 따로 돌리지 않는다
  hunter:Object.freeze({rim:[.98,.60,.55],ink:[.050,.024,.028],pale:[.96,.88,.78]/* 핏빛 이펙트 속에서 몸이 묻히지 않게 바깥 테는 상아색 */,glow:[1.25,.16,.14],gem:.9,cool:[.13,.16,.24],lit:[1.20,1.09,1.05],shade:[.58,.55,.64],lift:.36,sat:1.24,rimK:.46,crown:.42,reach:[-.60,.60]/* 활: 바닥 그늘은 손 위아래 두 활대 */,trail:null,body:Object.freeze({block:Object.freeze({arm:0,off:0}),flow:true,regrip:.05,near:.30,mane:Object.freeze({rise:Object.freeze([108,98,86,74,64,58])}),coat:Object.freeze({stiff:[200,150,120,100],g:6.4,hem:Object.freeze([44,41,38,36])})}),tower:Object.freeze({crown:0,lift:.20,rim:[.98,.40,.38],lit:[1.02,.98,.96],shade:[.44,.42,.50]})}),
  // 페르소나: 먹빛 두건 망토와 붉은 안감(언주 #CC3428), 은발, 푸른 눈. 맨손으로 지휘하듯 쏜다. 망토는 가슴에 매달린다
  persona:Object.freeze({rim:[.98,.58,.52],ink:[.040,.026,.032],pale:[.96,.86,.80],paleIn:.30/* 두 팔이 늘 몸 앞에서 움직인다: 밝은 테는 몸 바깥에만 */,glow:[.30,.78,1.25],gem:.9,cool:[.13,.15,.22],lit:[1.20,1.09,1.07],shade:[.52,.48,.54],lift:.16,sat:1.28,rimK:.54,crown:.46,trail:null,palm:Object.freeze({r:.23,hot:[1.,.925,.878],warm:[1.,.690,.549],main:[.80,.204,.157],dark:[.275,.055,.039],lamp:[.95,.34,.24],stroke:Object.freeze({w:.075,dark:[.16,.012,.02],main:[.80,.17,.13],hot:[1.,.74,.60],life:.17,a:.62})})/* 지휘하는 손끝의 빛(언주 세 색)과 그 손이 허공에 긋는 붓 자국 */,body:Object.freeze({parry:Object.freeze({arm:-34,out:0,yaw:0}),heft:Object.freeze({sway:Object.freeze([12.5,.946]),dip:Object.freeze([13.1,.783]),stop:Object.freeze([.564,.093]),start:Object.freeze([.36,.045]),turn:Object.freeze([.19,.05]),soak:.011,hip:.57})/* 앞자락이 가슴에 매달려 있어 몸이 오래 흔들리면 자락이 늦게 가라앉는다: 빨리 젖히고 되흔들리지 않게(R2575) */,coat:Object.freeze({stiff:[130,64,40,28],g:8,hem:Object.freeze([46,43,40,38]),drag:2.6,rel:5.5,tilt:.20,inertia:.30,ease:.01,inner:[0,.01,.02,.02],show:28/* 맨 앞 두 갈래: 서 있을 때 적어도 이만큼은 면을 보인다(날로 서면 칼집처럼 보였다) */,fore:[.04,.08,.12,.16]/* 앞자락이 도는 박자에 몸 앞으로 넘어와 손과 얼굴을 가르지 않게 */,settle:[160,.5,27.3]/* 멈추거나 제자리에서 휙 돌 때 앞자락이 옆으로 뻗어 붉은 칼집처럼 보이지 않게: 멈추거나 돈 뒤 [1]초 동안 더 뻣뻣하고([0]) 더 무겁게([2]) 늘어진 자리로. 그 뒤로 서 있는 모양은 예전 그대로 */})}),tower:Object.freeze({crown:0,lift:.20,rim:[.98,.38,.34],lit:[1.,.96,.95],shade:[.44,.42,.50]})}),
  // 기억사수: 흰 두건 외투와 짙은 속옷, 두 손 소총의 푸른 기억 빛(#467CFF). 총은 베는 날이 아니라 궤적이 없고, 겨눈 줄이 중요하므로 면을 돌리지 않는다.
  //  gun = 총 기준(위 x, 총열 앞 y)의 총구와 총열 뒤 점: 탄·섬광·광선·탑이 모두 이 자리를 쓴다. snap = 탄이 누른 장면에 나가므로 그 장면부터 바로 겨눈다
  gunner:Object.freeze({rim:[.66,.80,1.],ink:[.034,.036,.058],inkIn:.18/* 흰 외투의 잔주름마다 먹선이 서면 게임 크기에서 검은 점선으로 부서진다: 무릎 위로는 앞뒤가 이만큼 벌어진 자리에만. .08 은 등과 두건의 얕은 층(8~14cm)에 걸려 검은 점이 남았고, 바깥 테(paleIn)와 같아지면 테가 먹선을 덮는다(R2907) */,tuck:.09/* 흰 외투 속의 검은 다리: 홱 돌거나 막 뛰기 시작할 때 허벅지가 자락을 뚫어 구멍처럼 보이던 것 */,slant:.5/* 두건·외투 속의 어두운 면이 비스듬히 누우면 깊이가 어긋나 흰 천 위에 점으로 찍힌다: 누운 만큼 뒤로 물린다 */,pale:[.40,.55,.80]/* 흰 테는 흰 외투와 한 덩이가 되고 먹선과 번갈아 얼룩말 무늬로 보였다(R2900) */,paleIn:.30,line:Object.freeze({ink:.024,pale:.096,wide:2.5,px:1.1})/* 앞에서 보이는 자락은 폭이 2~3픽셀뿐이라 먹선이 굵으면 흰 천이 먹선에 다 먹힌다 */,glow:[.27,.50,1.14],gem:.9,cool:[.12,.17,.30],lit:[1.02,1.02,1.04],shade:[.75,.76,.86],down:.86/* 누우면 넓은 등이 통째로 하늘을 보아 화면에서 가장 흰 덩어리가 된다: 눕는 만큼 빛 받는 면을 가라앉힌다 */,lift:.20,sat:1.08,rimK:.36,crown:.32,air:.45,trail:null,gun:Object.freeze({muzzle:Object.freeze([.0968,.7167,0]),back:Object.freeze([.100,.142,0]),beat:6/* 여섯 발이 한 묶음 */}),reach:[-.26,.72],
   body:Object.freeze({parry:Object.freeze({arm:-15,out:14,yaw:0,up:.12,quit:.045}),flow:true,heft:Object.freeze({sway:Object.freeze([10,.55]),stop:Object.freeze([.325,.10]),start:Object.freeze([.18,.03]),fade:100/* 총을 가슴 앞에 세워 안으면(R2917) 멈추자마자 쏠 때 왼손이 더 먼 길을 온다: 젖힌 몸을 조금 더 빨리 거두고 덜 젖힌다. qa/r2575 의 두 손 2.5cm 와 qa/r1609 의 골반 13cm 를 함께 지키는 값 */})/* 떠난 뒤 몸이 되흔들리면 총열이 앞 허벅지에 닿는다(R2575) */,snap:Object.freeze({lead:.012,hl:.007}),hips:Object.freeze({})/* 총구가 먼저 돌고 허리 아래는 뒤따른다(R2580) */,alive:Object.freeze({chest:0,neck:80*Math.PI/180,hang:.94})/* 눈길은 고개로만: 가슴이 돌면 총구가 돈다(R2582) */,skills:Object.freeze({E:Object.freeze({full:0,until:.88,blend:.022})}),coat:Object.freeze({stiff:[190,145,105,75],g:6.2,drag:4,rel:9,vmax:8,stride:Object.freeze({g:11,drag:2,fan:[4,8,10,10],span:[1,1,.6,0],ease:[1,4]}),hem:Object.freeze([51,47,44,41])/* 휙 돌 때 옆자락이 칼날처럼 뻗지 않게(R2909) *//* 달리는 동안: 더 무겁게 드리우고 좌우로 벌어진다(fan = 마디별 옆 힘, span = 앞에서 뒤로 갈래별 몫). 앞에서 보면 자락이 두 다리의 흰 배경이 된다(R2900) */,cone:[81,48,44,40],inertia:.25,ease:.012,inner:[-.018,.03,.035,.065],slit:2/* 뒤트임: 위 두 마디만 붙어 있다 */,lap:[.22,.07,9],calm:[300,32],brim:.3,born:240/* 처음부터 늘어져 있게 1초어치를 미리 */,foot:[.09,.075]/* 세운 장화 */})}),tower:Object.freeze({crown:0,rim:[.36,.58,1.],lit:[.78,.75,.72],shade:[.33,.32,.39]})}),
  // EGO: 먹빛 갑옷과 두건, 언주 안감에 흰 깃털을 덮은 긴 망토, 짧은 조선 환도. 날이 손에서 88cm 라 궤적도 그만큼만. 먹빛 몸이 어두운 바닥에 묻히지 않게 바깥 테는 상아색
  ego:Object.freeze({rim:[.80,.80,.90],ink:[.034,.028,.040],pale:[.87,.81,.80],line:Object.freeze({ink:.062,deep:.45,wide:2.55})/* 깃털과 팔다리가 많이 겹치는 몸이라 작은 화면에서 선이 몸을 조각낸다 → 본편에선 뒤로 깊이 비는 바깥 테에만(발치는 얕게: 바닥에 묻히지 않음). 앞모습은 먹색뿐이라 갈색 바닥에 묻히므로 테는 한 픽셀 안팎으로 또렷하게 */,glow:[1.22,.17,.17],gem:.85,edge:[1,.86,.80],blade:[.10,.24,.62,.88],cool:[.12,.14,.25],lit:[1.07,1.05,1.06],shade:[.53,.54,.68],lift:.24,sat:1.06,rimK:.44,crown:.30,
   trail:Object.freeze({bend:1,r0:.42,r1:.87,dark:[.24,.01,.04],main:[.86,.08,.13],hot:[1,.86,.80],life:.13,a:.60}),
   // 베기 자국(R3350): 먹에서 언주로 번지는 붓결에 흰 칼빛을 얹은 시트 한 장. slashfx(MIT)로 EGO 의 색과 붓결에 맞춰 뽑았다(만든 값: tools/r3350). 사용자 지시 2026-12-28 "넣어"
   //  예전 도트 시트 두 장(assets/r1139/ego/trail-horizontal.webp, assets/r1048/fx/ego_slash.webp)은 2D 쪽이 계속 쓴다
   //  arc=시트에 그려진 부채꼴의 가운데 줄 [가운데 x, y, 반지름, 시작 각, 끝 각](칸을 256 으로 본 화소와 도), half=띠 폭의 반, out=볼록한 쪽, ember=섞인 자리를 붉은 쪽으로 미는 세기(1=안 밂)
   brush:Object.freeze({gate:'__STORYWORLD_EGO_ARC_FOLLOW_R1360__',at:.78,cells:12,show:.36,cap:.62,body:.28,wide:.25,ember:1.05,sheets:Object.freeze([
    Object.freeze({path:'assets/r3350/slash/ego.webp',a:1,half:30,out:-1,arc:[128,196,98.56,168,12]})])}),reach:[-.24,.86],body:Object.freeze({parry:Object.freeze({yaw:0}),alive:Object.freeze({tip:.90}),coat:Object.freeze({stiff:[120,60,34,22,16],g:8.4,cone:[52,34,28,26,26],inertia:.2,heavy:8,arms:[.05,.07,.05],whip:[5.5,1.4,8.5,10]/* 뒤로 당긴 팔이 깃털을 뚫지 않고 자락을 민다. 밀린 자락은 휙 뒤집히지 않는다(끝마디도 8.5m/초까지) */}),linger:.05,heft:Object.freeze({start:Object.freeze([.20,.045])/* 떠날 때 몸이 덜 젖혀야 깃털 끝이 어깨 쪽으로 들리지 않는다 */})}),tower:Object.freeze({crown:0,lift:.18,rim:[.98,.44,.42],lit:[1.02,.98,.97],shade:[.44,.42,.50]})})});
// 본편 카메라 쪽(세계 축): 위로 30도, 대각선 45도
const ISO=Object.freeze([Math.cos(PI/6)*Math.SQRT1_2,.5,Math.cos(PI/6)*Math.SQRT1_2]);
const VS=`#include <common>
#ifndef R16U
#define R16U 1.
#endif
#include <uv_pars_vertex>
#include <skinning_pars_vertex>
varying vec3 vR16n;varying vec3 vR16v;varying float vR16y;
#ifdef BLADE
varying vec2 vR16b;varying float vR16e;
#endif
void main(){
#include <uv_vertex>
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vR16n=normalize(transformedNormal);vR16v=-mvPosition.xyz;vR16y=(modelMatrix*vec4(transformed,1.)).y;
#ifndef BLADE
{// 뒤집혀 보이는 면(외투 안감의 뒷면)은 깊이만 2cm 뒤로 물린다: 겉천이 늘 이겨 안감 색이 점으로 새지 않는다
vec3 e=isOrthographic?vec3(0.,0.,1.):normalize(vR16v);float r16Behind=smoothstep(.05,.35,-dot(vR16n,e));vec4 q=projectionMatrix*vec4(mvPosition.xyz-e*(.02*R16U*length(modelViewMatrix[0].xyz)*r16Behind),1.);gl_Position.z=q.z/q.w*gl_Position.w;}
#endif
#ifdef BLADE
vR16b=position.xy*BLADE;vR16e=normal.x;
#endif
}`;
const FS=`uniform vec3 diffuse;uniform vec3 emissive;uniform float opacity;
uniform float uGlow;uniform vec3 uRim,uGlowC,uLit,uShade;uniform vec4 uTone;uniform vec3 uFoot;uniform vec4 uCool;uniform float uCrown,uAir,uGem;
#ifdef BLADE
uniform vec2 uEdge;uniform vec3 uEdgeC;uniform vec4 uEdgeR;varying vec2 vR16b;varying float vR16e;
#endif
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <emissivemap_pars_fragment>
#include <roughnessmap_pars_fragment>
varying vec3 vR16n;varying vec3 vR16v;varying float vR16y;
vec3 enc(vec3 c){return mix(1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){
 vec3 own=enc(diffuse);vec3 orm=vec3(1.,.8,0.);vec3 em=vec3(0.);
#ifdef USE_MAP
 own*=enc(texture2D(map,vMapUv).rgb);
#endif
#ifdef USE_ROUGHNESSMAP
 orm=texture2D(roughnessMap,vRoughnessMapUv).rgb;
#endif
#ifdef USE_EMISSIVEMAP
 em=enc(texture2D(emissiveMap,vEmissiveMapUv).rgb);
#endif
 vec3 n=normalize(vR16n);vec3 v=isOrthographic?vec3(0.,0.,1.):normalize(vR16v);if(!gl_FrontFacing&&dot(n,v)<0.)n=-n;/* 뒤집힌 가는 면은 법선이 보는 쪽을 가리키면 그대로 둔다(천에 어두운 실선이 생기지 않는다) */
 float leg=1.-smoothstep(.45,.95,vR16y-uTone.w);
#ifdef BLADE
 leg=0.;
#endif
 float l=dot(own,vec3(.2126,.7152,.0722));own=mix(own,sqrt(max(own,0.)),uTone.x+uCool.w*leg*(1.-smoothstep(.20,.46,l)));/* 다리 쪽은 어두운 천만 밝힌다 */l=dot(own,vec3(.2126,.7152,.0722));own=max(mix(vec3(l),own,uTone.y),0.);
 vec3 L=normalize(vec3(-.48,.66,.58));float key=dot(n,L),aa=min(.2,.3*fwidth(key));
 float ao=mix(orm.r,1.,uAir*smoothstep(.16,.36,l));key-= (1.-ao)*.55;
 float band=.5*smoothstep(-.20-aa,.04+aa,key)+.5*smoothstep(.32-aa,.58+aa,key);
 float metal=orm.b,gl=1.-orm.g;
#ifdef BLADE
 metal*=.5;gl*=.6;own*=1.-.70*smoothstep(.10,.42,abs(vR16e));/* 칼 면은 잿빛 쇠로 가라앉힌다. 밝은 것은 아래의 날 빛 하나 */
#endif
 vec3 c=own*mix(uShade,uLit,band)*mix(.62,1.,ao)*(1.-.30*metal);
vec3 h=normalize(L+v);float nh=max(dot(n,h),0.);
 // 쇠: 하늘(위)·땅(아래) 사이 어두운 띠가 있는 반사 + 또렷한 빛점
 vec3 r=reflect(-v,n);float sky=smoothstep(.05,.75,r.y)-.55*smoothstep(-.35,-.02,r.y)*smoothstep(.30,.02,r.y);
 c+=metal*(own*.55+.07)*sky*(.35+gl);c+=(metal*.50+.05)*(own*.4+.6)*(smoothstep(.0,1.,pow(nh,mix(10.,90.,gl)))*(.25+gl*.9));
 float edge=1.-clamp(abs(dot(n,v)),0.,1.),side=smoothstep(-.35,.6,dot(normalize(n.xy+vec2(1e-5)),normalize(vec2(-.62,.78))));
 c+=uRim*pow(edge,2.6)*side*uTone.z*mix(.55,1.,ao);
 c+=uRim*pow(edge,1.7)*mix(.45,1.,side)*uCrown*smoothstep(1.12,1.40,vR16y-uTone.w)*mix(.5,1.,ao);/* 머리·어깨 역광: 어두운 바닥에 묻히지 않게 */
 c+=uCool.rgb*pow(edge,2.2)*(1.-side)*leg*mix(.5,1.,ao)*(1.-smoothstep(.10,.34,max(own.r,max(own.g,own.b))-min(own.r,min(own.g,own.b))));/* 뒤쪽 다리: 차갑고 약한 가장자리 빛 */
 c*=mix(vec3(1.),uFoot,1.-smoothstep(0.,.30,(vR16y-uTone.w)));
 float e=max(em.r,max(em.g,em.b));vec3 gc=mix(uGlowC*(.55+.6*e),own*1.12,uGem*smoothstep(.30,.75,max(own.r,max(own.g,own.b))));c=mix(c,gc,clamp(e*uGlow*1.1,0.,.92));c+=uGlowC*e*e*uGlow*.35*(1.-.55*uGem);
 if(uGem>0.){float mg=max(c.r,max(c.g,c.b));c=mix(c,c/max(mg,1.),e);}/* 등불 유리: 칠한 밝고 어두움을 살리고, 밝아져도 고유색이 옆 색으로 넘어가지 않게 */
 c+=enc(emissive);
#ifdef BLADE
 // 나아가는 쪽 날(깎인 면)만, 칼 뿌리에서 자라 끝으로 가며 가늘어지는 빛
 float lead=smoothstep(.10,.55,vR16e*uEdge.x)*step(0.,vR16b.x*uEdge.x)*smoothstep(uEdgeR.x,uEdgeR.y,vR16b.y)*(1.-.75*smoothstep(uEdgeR.z,uEdgeR.w,vR16b.y));c=mix(c,uEdgeC,clamp(lead*uEdge.y,0.,1.)*.9);
#endif
 c=min(c,.80)+.16*(1.-exp(-max(c-.80,0.)/.16));/* 밝은 끝은 부드럽게 눌러 새하얗게 날아가지 않는다 */
 gl_FragColor=vec4(dec(clamp(c,0.,1.)),opacity);
#include <colorspace_fragment>
}`;
const V3=(T,a)=>new T.Vector3(a[0],a[1],a[2]);
// 손끝 빛이 있는 영웅만: 그 빛이 가까운 소매·가슴·두건 안쪽에 비친다. 다른 영웅의 셰이더 글은 그대로 둔다
const FSP=FS.replace('uniform float uCrown,uAir,uGem;','uniform float uCrown,uAir,uGem;uniform vec4 uPalm[2];uniform vec3 uLamp;').replace(' c+=enc(emissive);\n',` for(int i=0;i<2;i++){vec3 d=(viewMatrix*vec4(uPalm[i].xyz,1.)).xyz+vR16v;float q=dot(d,d);c+=uLamp*(own*1.5+.05)*(.25+.75*max(dot(n,d*inversesqrt(q+1e-5)),0.))*uPalm[i].w/(1.+q*26.)*mix(.6,1.,ao);}
 c+=enc(emissive);
`);
// 휴대폰·낮은 사양: 그림을 반으로 줄여 올린다(그래픽 메모리 1/4)
function halve(t){const m=t&&t.image,w=m&&m.width,h=m&&m.height;if(!(w>512)||t.userData.r1600Half||typeof document==='undefined')return;const c=document.createElement('canvas');c.width=w>>1;c.height=h>>1;const x=c.getContext('2d');if(!x)return;x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);t.image=c;t.userData.r1600Half=true;t.needsUpdate=true;m.close?.();}
function uniforms(T,base,tune){const cfg=tune?{...base,...tune}:base;return{uGlow:{value:1},uRim:{value:V3(T,cfg.rim)},uGlowC:{value:V3(T,cfg.glow)},uLit:{value:V3(T,cfg.lit)},uShade:{value:V3(T,cfg.shade)},uTone:{value:new T.Vector4(cfg.lift,cfg.sat,cfg.rimK??.42,0)},uFoot:{value:V3(T,cfg.foot||[.90,.89,.93])},uCool:{value:new T.Vector4(...(cfg.cool||[0,0,0]),cfg.legLift??.14)},uEdge:{value:new T.Vector2(1,0)},uEdgeC:{value:V3(T,cfg.edge||[1,.9,.82])},uEdgeR:{value:new T.Vector4(...(cfg.blade||[.18,.62,1.12,1.50]))},uCrown:{value:cfg.crown??0},uAir:{value:cfg.air??0},uGem:{value:cfg.gem??0},uPx:{value:new T.Vector2(.002,.002)},...(cfg.palm?{uPalm:{value:[new T.Vector4(),new T.Vector4()]},uLamp:{value:V3(T,cfg.palm.lamp)}}:{})};}
// 재질: 받은 표준 재질 물건을 그대로 두고(투명도·고유색 빛을 다른 덧댐이 계속 만질 수 있게) 셰이더 글만 통째로 바꾼다
function dress(m,U,blade=0,unit=1){m.defines={...m.defines,R16U:unit.toFixed(5)};if(blade)m.defines.BLADE=blade.toFixed(12);m.side=0;/* 앞면만: 안감은 따로 뒤집어 둔 면이 있다. 뒷면까지 그리면 겉천에 검은 점이 찍힌다 */m.emissive?.setRGB?.(0,0,0);m.emissiveIntensity=1;/* 붉은 빛줄기는 그림(emissiveMap)과 uGlow 로만. emissive 값은 다른 덧댐이 더하는 고유색 몸 빛 자리 */m.forceSinglePass=true;m.alphaTest=0;m.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];s.vertexShader=VS;s.fragmentShader=U.uPalm?FSP:FS;};m.customProgramCacheKey=()=>'r1600-look-v6'+(blade?'-blade':'')+(U.uPalm?'-palm':'');m.userData.r1600=true;m.needsUpdate=true;return m;}
// 모델 파일은 꼭짓점 자리를 잘게 눌러 담고(1/16384) 물체 배율로 되돌린다 → 몸 길이로 적은 물림 값은 그 배율만큼 키워야 실제 길이가 된다.
// 안 하면 물림이 0 이나 마찬가지라 껍질이 머리카락·허리 앞까지 나와 테두리 색으로 덮는다
const unitOf=m=>1/(Math.abs(m.scale.y)||1);
// 먹선 껍질: 화면에서 px 만큼 부풀린 뒷면. 갈라진 꼭짓점은 같은 자리끼리 법선을 합쳐 틈이 없다
// three 는 뒷면 재질(FLIP_SIDED)에서 법선을 한 번 뒤집는다 → 되돌려야 선이 몸 바깥으로 간다(안 그러면 둘레가 끊기고 옷 안자락이 까맣게 덮임)
// push: 껍질을 카메라에서 이만큼(모델 길이) 뒤로 물린다. 앞뒤가 그보다 벌어진 자리에만 몸 안쪽 선이 생겨 잔주름마다 선이 서지 않는다
// r16Out.w: 가는 부분(시위 1, 화살 .5)은 선을 줄인다. 시위 둘레에 선이 다 붙으면 멀리서 굵은 막대로 보인다
// deep: 허리 위에서는 이만큼까지 더 물린다(팔이 몸 앞을 지나는 자리에 밝은 선이 서지 않게). 발치는 바닥에 묻히지 않게 push 그대로
const SVS=(px,push,unit=1,slim=1,deep=0)=>`#include <common>
#include <skinning_pars_vertex>
attribute vec4 r16Out;uniform vec2 uPx;${deep?'uniform vec4 uTone;':''}
void main(){vec3 objectNormal=r16Out.xyz;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
#ifdef FLIP_SIDED
transformedNormal=-transformedNormal;
#endif
vec2 q=(projectionMatrix*vec4(transformedNormal,0.)).xy/uPx;float L=length(q);
gl_Position.xy+=(L>1e-5?q/L*min(1.,L*1e3):vec2(0.))*(1.-${slim.toFixed(2)}*r16Out.w)*uPx*${px.toFixed(3)}*gl_Position.w;vec4 deep=projectionMatrix*vec4(mvPosition.xyz+(isOrthographic?vec3(0.,0.,-1.):normalize(mvPosition.xyz))*${deep?`mix(${push.toFixed(3)},${deep.toFixed(3)},smoothstep(.14,.60,(modelMatrix*vec4(transformed,1.)).y-uTone.w))*${unit.toFixed(5)}`:(push*unit).toFixed(5)}*length(modelViewMatrix[1].xyz),1.);gl_Position.z=deep.z/deep.w*gl_Position.w;}`;
// 뼈 이름으로 가는 부분을 찾는다: 이어진 조각 가운데 시위 뼈에 매인 꼭짓점이 있으면 그 조각 전체(끝은 활대 뼈에 매여 있다)
function slender(mesh,id,k){const B=mesh.skeleton?.bones,J=mesh.geometry.attributes.skinIndex,W=mesh.geometry.attributes.skinWeight,ix=mesh.geometry.index;if(!B||!J||!W||!ix)return null;const at=n=>B.findIndex(b=>b.name===n),nock=at('Nock'),arrow=at('Arrow');if(nock<0)return null;
 const up=Int32Array.from({length:k},(_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},w=new Float32Array(k);for(let i=0;i<ix.count;i+=3){const a=find(id[ix.getX(i)]);up[find(id[ix.getX(i+1)])]=a;up[find(id[ix.getX(i+2)])]=a;}
 for(let i=0;i<id.length;i++)if(W.getX(i)>.5){const b=J.getX(i),v=b===nock?1:b===arrow?.5:0;if(v){const r=find(id[i]);w[r]=max(w[r],v);}}return i=>w[find(id[i])];}
// 얼굴 안쪽에는 먹선을 세우지 않는다: 코와 입술이 볼보다 조금 나온 자리마다 선이 한 칸씩 부서져 게임 크기에서 검은 점으로 남았다. 턱과 볼의 바깥 선은 그대로
// 영웅: [머리 뼈에서 본 코끝 x, y, z, 선이 아예 없는 반지름, 선이 다 서는 반지름] (m)
const FACE=Object.freeze({seoha:Object.freeze([0,-.002,.100,.038,.052])});
function calmFace(mesh,f){const B=mesh.skeleton?.bones,J=mesh.geometry.attributes.skinIndex,W=mesh.geometry.attributes.skinWeight,P=mesh.geometry.attributes.position,h=B?B.findIndex(b=>b.name==='Head'):-1;if(!f||h<0||!J||!W)return null;
 const L=mesh.skeleton.boneInverses[h].elements,M=mesh.bindMatrix.elements,at=(E,x,y,z,k)=>E[k]*x+E[4+k]*y+E[8+k]*z+E[12+k];
 return i=>{let g=0;for(let e=0;e<4;e++)if(J.getComponent(i,e)===h)g+=W.getComponent(i,e);if(g<.5)return 0;const p=[P.getX(i),P.getY(i),P.getZ(i)],b=[0,1,2].map(k=>at(M,...p,k)),q=[0,1,2].map(k=>at(L,...b,k)-f[k]),t=clamp((f[4]-hypot(...q))/(f[4]-f[3]),0,1);return t*t*(3-2*t);};}
function outNormals(T,mesh,face){const g=mesh.geometry;if(g.attributes.r16Out)return;const p=g.attributes.position,n=g.attributes.normal,N=p.count,I=p.isInterleavedBufferAttribute,B=I?p.data.array:p.array,st=I?p.data.stride:p.itemSize,of=I?p.offset:0,small=B instanceof Int16Array||B instanceof Uint16Array,at=new Map(),id=new Uint32Array(N),sum=new Float64Array(N*3);let k=0;
 for(let i=0;i<N;i++){const a=i*st+of,h=small?((B[a]+65536)*131072+B[a+1]+65536)*131072+B[a+2]+65536:B[a]+','+B[a+1]+','+B[a+2];let j=at.get(h);if(j===undefined){j=k++;at.set(h,j);}id[i]=j;sum[j*3]+=n.getX(i);sum[j*3+1]+=n.getY(i);sum[j*3+2]+=n.getZ(i);}
 const thin=slender(mesh,id,k)||calmFace(mesh,face),o=new Int8Array(N*4);for(let i=0;i<N;i++){const j=id[i]*3,f=127/(hypot(sum[j],sum[j+1],sum[j+2])||1);o[i*4]=Math.round(sum[j]*f);o[i*4+1]=Math.round(sum[j+1]*f);o[i*4+2]=Math.round(sum[j+2]*f);if(thin)o[i*4+3]=Math.round(thin(i)*127);}
 g.setAttribute('r16Out',new T.BufferAttribute(o,4,true));}
function shell(T,mesh,U,rgb,px,order,push,name,slim=1,deep=0){outNormals(T,mesh);const m=new T.ShaderMaterial({side:T.BackSide,uniforms:{uPx:U.uPx,uC:{value:V3(T,rgb)},uA:{value:1},...(deep?{uTone:U.uTone}:{})},vertexShader:SVS(px,push,unitOf(mesh),slim,deep),fragmentShader:`uniform vec3 uC;uniform float uA;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){gl_FragColor=vec4(dec(uC),uA);
#include <colorspace_fragment>
}`});
 m.userData.r1305Ink=true;m.userData.r1600=true;const s=mesh.isSkinnedMesh?new T.SkinnedMesh(mesh.geometry,m):new T.Mesh(mesh.geometry,m);s.name=name;if(mesh.isSkinnedMesh){s.bind(mesh.skeleton,mesh.bindMatrix);s.bindMode=mesh.bindMode;}s.frustumCulled=false;s.castShadow=s.receiveShadow=false;s.position.copy(mesh.position);s.quaternion.copy(mesh.quaternion);s.scale.copy(mesh.scale);s.renderOrder=mesh.renderOrder+order;s.layers.mask=mesh.layers.mask;s.userData.r1055Skip=s.userData.r451=true;s.visible=OUTLINE;mesh.parent.add(s);return s;}
// ── 칼 궤적 ── 칼날 안쪽·끝 두 점의 지난 자리를 이어 만든 띠(세계 좌표, 모델 크기 1)
// 먹 칼바람(R1618): 게임에 있던 먹 초승달 그림(R2130)을 곧게 편 띠를, 칼이 쓸고 간 자리 전체에 깐다. 가로 = 지난 시간(왼쪽이 칼날), 세로 = 칼 안쪽에서 칼끝, 네 줄 = 마르는 차례
//  R3351: 영웅마다 제 색과 재질로 뽑은 띠(ink.sheet, 512x256)가 있으면 그것을 색까지 그대로 입힌다. 자리와 마르는 차례는 같다. slashfx(MIT)로 만들었다(tools/r3350)
const BAND='assets/r1618/ink-band.webp',ROWS=4,bands=new Map(),askedAt=new Map();
function inkBand(T,path=BAND){const band=bands.get(path);if(band)return band;const im=typeof readyImage==='function'?readyImage(path)?.image:null;if(!im){const t=Date.now();if(t-(askedAt.get(path)||0)>1500&&typeof ensureImages==='function'){askedAt.set(path,t);Promise.resolve(ensureImages([path])).catch(()=>{});}return null;}
 const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=true;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;bands.set(path,t);return t;}
function makeTrail(T,cfg,layers,rig=null){const K=rig&&cfg.ink||null;if(K)inkBand(T,K.sheet);const N=48,SUB=8,M=N*SUB,FOLD=K?.fold??.5/* cos 60도 */,pos=new Float32Array(M*2*3),uv=new Float32Array(M*2*2),end=K?new Float32Array(M*4):null,idx=[];for(let i=0;i<M-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(35048));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(35048));if(K)g.setAttribute('aE',new T.BufferAttribute(end,2).setUsage(35048));g.setIndex(idx);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,uniforms:{uD:{value:V3(T,cfg.dark)},uM:{value:V3(T,cfg.main)},uH:{value:V3(T,cfg.hot)},uA:{value:cfg.a},uS:{value:0},...(K?{tB:{value:null},uOn:{value:0},uOwn:{value:K.sheet?1:0},uI:{value:V3(T,K.ink)},uE:{value:V3(T,K.edge)},uLv:{value:1},uW:{value:K.wash??.36},uP0:{value:new T.Vector3()},uP1:{value:new T.Vector3()}}:{})},defines:K?{INK:1}:{},
  vertexShader:`varying vec2 vU;
#ifdef INK
attribute vec2 aE;uniform vec3 uP0,uP1;varying vec3 vS;varying vec4 vB;varying float vR;varying vec2 vE;
#endif
void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
#ifdef INK
vec2 k=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);mat4 m=projectionMatrix*modelViewMatrix;vec4 a=m*vec4(uP0,1.),b=m*vec4(uP1,1.);vB=vec4(a.xy/a.w*k,b.xy/b.w*k);vR=.25*length(modelViewMatrix[1].xyz)*projectionMatrix[1][1]/a.w;vS=vec3(gl_Position.xy*k,gl_Position.w);vE=aE;
#endif
}`,
  fragmentShader:`uniform vec3 uD,uM,uH;uniform float uA,uS;varying vec2 vU;
float h1(float n){return fract(sin(n*91.345+uS)*47453.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
#ifdef INK
uniform sampler2D tB;uniform vec3 uI,uE;uniform float uOn,uLv,uW,uOwn;varying vec3 vS;varying vec4 vB;varying float vR;varying vec2 vE;/* 제 획의 끝까지 남은 시간, 그 획이 마른 정도 */
void band(float u,float v){float uDry=vE.y,r=clamp(uDry,0.,3.),r0=floor(r),x=.012+.97*u,y=.02+.96*v;vec4 s=mix(texture2D(tB,vec2(x,(r0+y)*.25)),texture2D(tB,vec2(x,(min(r0+1.,3.)+y)*.25)),smoothstep(.15,.85,r-r0));
 float e=smoothstep(.22,.80,s.r/max(s.a,.01)),head=1.-smoothstep(.0,.42,u),w=uW*smoothstep(.02,.45,v)*(1.-smoothstep(.965,1.,v))*(1.-smoothstep(.35,.95,u))*(1.-uDry*.33);/* 붓털 사이로 비치는 엷은 고유색 */
 vec3 c=mix(mix(uI,uM*.22,.8*smoothstep(.40,.92,v)*(1.-.5*u))+uM*.10*n1(v*60.+u*3.),mix(uE,uH,head*.85),e);if(uOwn>.5)c=s.rgb/max(s.a,.004);float a=s.a+w*(1.-s.a);if(a<.004)discard;c=(c*s.a+uM*w*(1.-s.a))/a;
 /* 칼이 멎으면 머리 쪽부터 붓털 결로 갈라지며 마른다 */a*=smoothstep(-.03,.09,vE.x-.19*uDry+.13*(n1(v*34.+2.)-.5)*min(uDry*2.,1.)+.03);
 /* 몸 앞을 지나는 자리는 옅게(R1369) */vec2 d=vB.zw-vB.xy,q=vS.xy/vS.z-vB.xy;float g=length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-8),0.,1.))/vR;
 gl_FragColor=vec4(dec(c),a*mix(.28,.66,smoothstep(.85,1.35,g))*uLv*uA);
#include <colorspace_fragment>
}
#endif
void main(){float u=clamp(vU.x,0.,1.),v=clamp(vU.y,0.,1.);
#ifdef INK
 if(uOn>.5){band(u,v);return;}
#endif
 // 붓 자국: 짙은 것은 칼끝이 지나간 좁은 띠뿐이고 안쪽은 엷은 번짐, 꼬리는 결이 갈라지며 마른다
 float hair=.50*n1(v*22.+u*1.3)+.32*n1(v*57.+9.-u*2.)+.18*n1(v*130.+3.);
 float tip=smoothstep(.56,.90,v)*(1.-smoothstep(.965,1.,v)),wash=.15*smoothstep(.0,.55,v)*(1.-smoothstep(.20,.70,u));
 float dry=mix(-.25,.92,smoothstep(.0,.95,u)),bristle=smoothstep(dry-.10,dry+.14,hair*.72+.34*tip);
 float a=(tip+wash*(1.-tip))*bristle*(1.-smoothstep(.62,1.,u));
 float hot=smoothstep(.80,.95,v)*(1.-smoothstep(.0,.30,u));vec3 c=mix(uM,uD,smoothstep(.10,.80,u+.30*(1.-v)));c=mix(c,uH,hot*.80);
 gl_FragColor=vec4(dec(c),a*uA);if(gl_FragColor.a<.004)discard;
#include <colorspace_fragment>
}`});
 const mesh=new T.Mesh(g,m);mesh.name='r1600-blade-trail';mesh.frustumCulled=false;mesh.renderOrder=3;mesh.userData.r1055Skip=mesh.userData.r451=mesh.userData.r1600Trail=true;mesh.visible=false;if(layers!==undefined)mesh.layers.mask=layers;
 const pts=[],h0=[0,0,0],h1=[0,0,0],sum=K?new Float64Array((M+1)*6):null,ss=v=>(v=clamp(v,0,1),v*v*(3-2*v));let k=0,live=0;
 // 붓 자국은 꺾인 자리도 둥글다: 앞뒤 .018초의 가운데를 따라가게 고른다(칼에 닿은 끝은 그대로)
 const round=(a,b,H)=>{for(let c=0;c<6;c++)sum[a*6+c]=0;for(let i=a;i<b;i++)for(let c=0;c<6;c++)sum[(i+1)*6+c]=sum[i*6+c]+pos[i*6+c];for(let i=a+1;i<b-1;i++){const r=min(H,i-a,b-1-i);for(let c=0;c<6;c++)pos[i*6+c]=(sum[(i+r+1)*6+c]-sum[(i-r)*6+c])/(2*r+1);}};
 // 가장 새 토막은 다음 자리를 아직 모른다 → 앞 토막이 휜 만큼 계속 휜다고 보고 다음 자리를 짐작한다(느린 화면·빠른 연타에서 칼끝 쪽이 곧은 줄로 꺾여 보이지 않게)
 const ahead=(q,b,a)=>{const u=[b[0]-q[0],b[1]-q[1],b[2]-q[2]],v=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],n=hypot(...x),L=hypot(...v),K=hypot(...u);if(n<1e-7||L<1e-5||K<1e-5)return [a[0]+v[0],a[1]+v[1],a[2]+v[2]];const t=min(Math.atan2(n,u[0]*v[0]+u[1]*v[1]+u[2]*v[2]),1.1)*min(1,L/K),c=Math.cos(t),s=Math.sin(t);for(let i=0;i<3;i++)x[i]/=n;const w=[x[1]*v[2]-x[2]*v[1],x[2]*v[0]-x[0]*v[2],x[0]*v[1]-x[1]*v[0]];return [a[0]+v[0]*c+w[0]*s,a[1]+v[1]*c+w[1]*s,a[2]+v[2]*c+w[2]*s];};
 // 칼이 방향을 확 바꾼 자리: 한 띠로 이으면 종이처럼 접혀 보인다 → 거기서 붓을 떼고 새 자국을 시작한다. 꺾인 것은 조금 더 가 봐야 알므로, 알아챈 순간 꺾인 자리 뒤를 새 자국으로 옮긴다
 const turn={j:NaN,n:0},gap=(p,q)=>hypot(p.b[0]-q.b[0],p.b[1]-q.b[1],p.b[2]-q.b[2]);
 function crease(){const e=pts.length-1,j=pts[e].j,mine=i=>i>=0&&!pts[i].k&&pts[i].j===j;let far=0,at=-1,most=FOLD;for(let i=e;mine(i-1)&&far<.60;i--){if(far>=.12){let k=i,l=0;while(mine(k-1)&&l<.12){l+=gap(pts[k],pts[k-1]);k--;}if(l>=.12){const o=pts[i].b,p=pts[k].b,q=pts[e].b,u=[o[0]-p[0],o[1]-p[1],o[2]-p[2]],v=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],c=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(hypot(...u)*hypot(...v)||1);if(c<most){most=c;at=i;}}}far+=gap(pts[i],pts[i-1]);}
  if(at<0)return;turn.n++;for(let i=at,l=0;i<=e;i++){if(i>at)l+=gap(pts[i],pts[i-1]);pts[i].j=Math.floor(j)+turn.n/64;pts[i].s=l;}}
 return{mesh,pts,ink:K,// 찌르기: 칼날은 제 길로만 가서 쓸고 간 넓이가 없다 → 닿는 순간의 칼끝에서 뒤로 1.2, 앞으로 .5 까지 뻗는 붓 자국 하나를 못박아 둔다. n = 얼마나 뻗었나(0~1), t0 = 뻗기 시작한 때
  stab(c,d,V,n,t0,life){for(let i=pts.length-1;i>=0;i--)if(pts[i].k)pts.splice(i,1);const x=d[1]*V[2]-d[2]*V[1],y=d[2]*V[0]-d[0]*V[2],z=d[0]*V[1]-d[1]*V[0],h=(K?.thrust??.25)/(hypot(x,y,z)||1),q=[x*h,y*h,z*h],to=-.45+.97*n*(2-n);for(let i=0;i<=8;i++){const u=i/8,at=-1.2+(to+1.2)*u,o=[0,1,2].map(k=>c[k]+d[k]*at);pts.push({a:o.map((v,k)=>v-q[k]),b:o.map((v,k)=>v+q[k]),t:t0-life*.8*(1-u),w:1,k:1,s:9});}},
  push(a,b,t,w,k=0,hold=.09,j=0,idle=0/* 이번 장면 가운데 맞혀서 멈칫한 몫 */){let s=9;if(K){if(j!==turn.j){turn.j=j;turn.n=0;}j+=turn.n/64;}if(K){const q=pts[pts.length-1];if(q&&!q.k&&q.j===j/* 다음 칼은 새 자국 */){w=max(w,q.w-(t-q.t)*(1-idle)/hold);s=w<.05?0:q.s+hypot(b[0]-q.b[0],b[1]-q.b[1],b[2]-q.b[2]);}else s=0;}pts.push({a:[...a],b:[...b],t,w,k,s,j});while(pts.length>N)pts.shift();if(K&&!k)crease();},clear(){pts.length=0;mesh.visible=false;},seed(){m.uniforms.uS.value=(m.uniforms.uS.value+1.7)%50;},
  // 먹 띠를 쓸 수 있나(그림이 아직 안 왔으면 예전 궤적으로 그린다). 바뀌는 순간에는 앞서 쌓인 자리를 비운다
  inked(){if(!K)return null;const t=inkBand(T,K.sheet),was=m.uniforms.uOn.value;m.uniforms.tB.value=t;m.uniforms.uOn.value=t?1:0;if(was!==m.uniforms.uOn.value)pts.length=0;return t?K:null;},
  draw(now,life){while(pts.length&&now-pts[0].t>life*1.05)pts.shift();const n=pts.length;live=0;for(const p of pts)live=max(live,p.w);if(n<3||live<=.02){mesh.visible=false;return;}
   if(K&&m.uniforms.uOn.value){for(let i=n-1;i>=0;){let j=i,t=-1;while(j>=0&&pts[j].j===pts[i].j&&pts[j].k===pts[i].k){if(t<0&&pts[j].w>.35)t=pts[j].t;j--;}if(t<0)t=pts[j+1].t;for(let q=i;q>j;q--)pts[q].e=t;i=j;}const lv=+host.__STORYWORLD_HIT_TRANSLUCENT_R1271__?.level?.();m.uniforms.uLv.value=(lv>=.05&&lv<=1?min(1,lv/.666):1)/cfg.a;rig.at(rig.ix.Head,null,h1);rig.at(rig.ix.Pelvis,null,h0);m.uniforms.uP0.value.set(h0[0],(rig.root.y||0)+.25,h0[2]);m.uniforms.uP1.value.set(h1[0],h1[1]+.10,h1[2]);}
   const ink=!!(K&&m.uniforms.uOn.value);let q=0;const cr=(p0,p1,p2,p3,u,i)=>{const a=p1[i],b=(p2[i]-p0[i])*.5,c=p0[i]-2.5*p1[i]+2*p2[i]-.5*p3[i],d=1.5*(p1[i]-p2[i])+.5*(p3[i]-p0[i]);return a+u*(b+u*(c+u*d));};
   for(let i=n-1;i>0;i--){const A=pts[i],B=pts[i-1],Q=pts[max(0,i-2)],P=pts[i+1]||(cfg.bend&&i>1?{a:ahead(Q.a,B.a,A.a),b:ahead(Q.b,B.b,A.b)}:A);for(let s=0;s<SUB;s++){const u=s/SUB,o=q*6,e=q*4,age=(now-(A.t+(B.t-A.t)*u))/life,w=A.k===B.k&&A.j===B.j?A.w+(B.w-A.w)*u:0,/* 먹 띠는 초승달: 긋기 시작한 자리와, 칼이 멎은 뒤 그 자리가 칼끝 쪽으로 가늘어진다 */tt=A.t+(B.t-A.t)*u,dry=ink?clamp((now-A.e)/life,0,1)*(ROWS-1):0,thin=ink?1-(1-(1-w)*.65)*(.06+.94*ss((A.s+(B.s-A.s)*u)/1.1))*(1-.94*min(1,dry/1.2)*(1-ss((A.e-tt)/life/.5))):0;
     for(let c=0;c<3;c++){const y=cr(P.b,A.b,B.b,Q.b,u,c),x0=cr(P.a,A.a,B.a,Q.a,u,c),f=ink?thin:clamp(age,0,1)*.35+(1-w)*.65;/* 늙거나 느린 자리는 칼끝 쪽으로 좁아진다 */if(A.k){const h=.5-.5*(.10+.90*Math.sqrt(clamp((A.e-tt)/.05,0,1)))*w;/* 찌른 자국은 앞이 뾰족하다 */pos[o+c]=x0+(y-x0)*h;pos[o+3+c]=y-(y-x0)*h;}else{pos[o+c]=x0+(y-x0)*f;pos[o+3+c]=y;}}
     uv[e]=uv[e+2]=ink?max(age,1-w,1-(A.s+(B.s-A.s)*u)/.35):max(age,1-w);uv[e+1]=0;uv[e+3]=1;if(ink){end[e]=end[e+2]=(A.e-tt)/life;end[e+1]=end[e+3]=dry;}q++;}}
   if(ink&&n>2){const dt=(pts[n-1].t-pts[0].t)/(n-1);let i=0;while(i<n){let j=i;while(j<n&&pts[n-1-j].k===pts[n-1-i].k&&pts[n-1-j].j===pts[n-1-i].j)j++;if(!pts[n-1-i].k){const x=i*SUB,y=min(q,(j-1)*SUB);if(y-x>4)round(x,y,clamp(Math.round((K.round??.018)/max(dt,1e-4)*SUB),2,28));}i=j;}}
   g.setDrawRange(0,max(0,(q-1)*6));g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;if(K)g.attributes.aE.needsUpdate=true;mesh.visible=q>2;}};}
// 궤적이 없는 영웅: 부르는 쪽이 구별하지 않아도 되게 빈 물건을 준다
function noTrail(T){const mesh=new T.Object3D();mesh.name='r1600-no-trail';mesh.visible=false;return{mesh,pts:[],push(){},clear(){mesh.visible=false;},seed(){},draw(){}};}
// ── 손끝 빛 ── 맨손으로 지휘하는 영웅: 그 박자에 긋는 손끝에 맺히는 작은 빛과, 그 손이 지나간 자리에 남았다 마르는 붓 자국. 2D 그리기 명령은 뼈가 움직이기 전에
// 만들어져 빠른 손을 한 장면(최대 18cm) 늦게 따라온다 → 뼈를 옮긴 같은 장면에서 직접 놓는다. 빛은 손마다 늘 보는 쪽을 향한 네모 한 장이고, 몸이나 팔 뒤로 가면 가려진다
function makePalms(T,cfg,rig,motion,layers,U){const P=new Float32Array(24),G=new Float32Array(8),Z=new Float32Array(8).fill(1),ix=rig.ix,b=[0,0,0],F=[0,0,0],v3=new T.Vector3();
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(35048));g.setAttribute('glow',new T.BufferAttribute(G,1).setUsage(35048));g.setAttribute('wide',new T.BufferAttribute(Z,1).setUsage(35048));g.setAttribute('corner',new T.BufferAttribute(new Float32Array([-1,-1,1,-1,1,1,-1,1,-1,-1,1,-1,1,1,-1,1]),2));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,uniforms:{uA:{value:1},uR:{value:cfg.r},uT:{value:0},uH:{value:V3(T,cfg.hot)},uW:{value:V3(T,cfg.warm)},uM:{value:V3(T,cfg.main)},uD:{value:V3(T,cfg.dark)}},
  vertexShader:'attribute vec2 corner;attribute float glow,wide;uniform float uR;varying vec2 vC;varying float vG;void main(){vC=corner;vG=glow;vec4 q=modelViewMatrix*vec4(position,1.);float s=length(modelViewMatrix[1].xyz)*uR*wide;q.xy+=corner*s*(.60+.40*glow);q.z+=s*.40;gl_Position=projectionMatrix*q;}',
  fragmentShader:`uniform vec3 uH,uW,uM,uD;uniform float uA,uT;varying vec2 vC;varying float vG;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){float a=atan(vC.y,vC.x),r=length(vC)*(1.+.10*sin(a*3.+uT*7.)+.07*sin(a*5.-uT*11.));if(r>=1.||vG<.004)discard;
 // 뜨거운 심은 손끝만 하고 둘레는 언주로 번지다 먹으로 마른다
 vec3 c=mix(uH,uW,smoothstep(.02,.14,r));c=mix(c,uM,smoothstep(.10,.34,r));c=mix(c,uD,smoothstep(.40,.80,r));
 float k=1.-r;gl_FragColor=vec4(dec(c),(.72*k*k+.45*smoothstep(.24,.0,r))*vG*uA);
#include <colorspace_fragment>
}`});
 const light=new T.Mesh(g,m);light.name='r1600-hand-light';light.frustumCulled=false;light.renderOrder=4;light.userData.r1055Skip=light.userData.r451=true;if(layers!==undefined)light.layers.mask=layers;const mesh=new T.Object3D();mesh.name='r1600-hand-lights';mesh.visible=false;mesh.add(light);
 const HAND=['L','R'].map((k,i)=>{const ink=makeTrail(T,cfg.stroke,layers);ink.mesh.name='r1600-hand-stroke';mesh.add(ink.mesh);return{k,o:i*4,tip:ix['Index2_'+k],palm:ix['Weapon_Socket_'+k],a:0,lit:0,p:[0,0,0],was:null,side:[0,1,0],ink};});let now=0,key='';
 // 박자의 빛: 손이 얼굴 앞을 지나 뻗는 동안 밝아져 닿는 순간 가장 밝고, 곧 식는다
 const beat=u=>{if(u<0){const x=clamp((u+.11)/.10,0,1);return x*x*(3-2*x);}return u<.03?1:exp((.03-u)/.085);},cue=(h,k)=>h==='B'||h===k,casts=motion.casts||{};
 // 손이 얼굴 앞을 지나는 동안(보는 쪽에서 겹칠 때)은 빛을 손끝만 한 불씨로 줄인다. 안 그러면 얼굴이 빛나는 것처럼 보인다
 const clear=(p,V)=>{rig.at(ix.Head,[0,.08,.05],F);const x=p[0]-F[0],y=p[1]-F[1],z=p[2]-F[2],s=x*V[0]+y*V[1]+z*V[2];if(s<=0)return 1;const k=clamp((hypot(x-s*V[0],y-s*V[1],z-s*V[2])-.10)/.12,0,1);return k*k*(3-2*k);};
 const tip=h=>{rig.at(h.palm,null,b);rig.at(h.tip,null,h.p);for(let i=0;i<3;i++)h.p[i]+=.3*(h.p[i]-b[i]);return h.p;};
 // 붓 자국: 손끝이 지난 길을 따라, 보는 쪽에서 늘 같은 굵기로 보이게 옆으로 폭을 준다
 const draw=(h,dt,w,V,jump)=>{const p=h.p,q=h.was,I=h.ink;if(jump||!q){I.clear();h.was=[...p];return;}if(!(dt>0))return;const d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],l=hypot(d[0],d[1],d[2]),sp=l/dt;
  if(l>1e-4){const x=V[1]*d[2]-V[2]*d[1],y=V[2]*d[0]-V[0]*d[2],z=V[0]*d[1]-V[1]*d[0],n=hypot(x,y,z);if(n>l*.12){const s=(x*h.side[0]+y*h.side[1]+z*h.side[2]<0?-1:1)/n,k=1-exp(-dt*60),S=h.side;S[0]+=(x*s-S[0])*k;S[1]+=(y*s-S[1])*k;S[2]+=(z*s-S[2])*k;const r=hypot(S[0],S[1],S[2])||1;S[0]/=r;S[1]/=r;S[2]/=r;}}
  const W=cfg.stroke.w,S=h.side,e=w*clamp((sp-1.6)/3.2,0,1);I.push([p[0]-S[0]*W,p[1]-S[1]*W,p[2]-S[2]*W],[p[0]+S[0]*W*.45,p[1]+S[1]*W*.45,p[2]+S[2]*W*.45],now,e);I.draw(now,cfg.stroke.life);h.was=[...p];};
 const self={mesh,pts:[],push(){},seed(){},draw(){},clear(){for(const h of HAND){h.a=h.lit=0;h.was=null;h.ink.clear();}G.fill(0);g.attributes.glow.needsUpdate=true;mesh.visible=false;for(const q of U.uPalm.value)q.w=0;},
  // 자리가 정해진 뒤에 부른다: 옅어짐과, 몸에 비치는 빛의 세계 자리
  fade(a){m.uniforms.uA.value=a;for(const [i,h] of HAND.entries()){h.ink.mesh.material.uniforms.uA.value=cfg.stroke.a*a;v3.fromArray(h.p).applyMatrix4(mesh.matrixWorld);U.uPalm.value[i].set(v3.x,v3.y,v3.z,mesh.visible?h.lit:0);}},
  // 그 박자에 긋는 손끝(둘이면 가운데). 세계 자리, 모델 크기 1
  at(k){const L=tip(HAND[0]),R=tip(HAND[1]);return k==='B'?[0,1,2].map(i=>(L[i]+R[i])/2):[...(k==='L'?L:R)];},
  light(dt,s,view){let on=false;now+=dt;m.uniforms.uT.value=now%62.8318530718;const k0=s.kind+s.clip+s.stroke;for(const h of HAND){let w=0,c=0;if(s.kind==='attack'){if(cue(motion.hands?.[s.stroke],h.k)){w=beat(s.t-s.lead);c=s.t-s.lead<.12?1:0;}}else if(s.kind==='skill')for(const [k,t] of casts[s.clip]||[])if(cue(k,h.k)){w=max(w,beat(s.t-t));if(s.t-t>-.22&&s.t-t<.12)c=1;}
    if(k0!==key)h.ink.seed();h.a=w>h.a?min(w,h.a+dt*14):max(w,h.a*exp(-dt*18));if(h.a<.004)h.a=0;else on=true;const p=tip(h);draw(h,dt,c,view,rig.root.jump);if(h.ink.mesh.visible)on=true;const q=clear(p,view);h.lit=h.a*(.30+.70*q);for(let i=0;i<4;i++){const j=(h.o+i)*3;P[j]=p[0];P[j+1]=p[1];P[j+2]=p[2];G[h.o+i]=h.a*(.55+.45*q);Z[h.o+i]=.42+.58*q;}}
   key=k0;g.attributes.position.needsUpdate=g.attributes.glow.needsUpdate=g.attributes.wide.needsUpdate=true;mesh.visible=on;}};
 return self;}
// ── 붓 자국 ── 도트 그림 시트에 그려진 휜 붓 자국을, 칼날이 실제로 지나간 길을 따라 다시 휘어 입힌다(새 그림도 코드로 그린 선도 없음)
//  · 시트의 붓 자국 가운데 줄(line, 칸 안 화소)과 폭(half)이 띠의 그림 자리가 되고, 띠의 가운데 줄은 닿는 순간 앞뒤로 칼날이 지나간 자리다. 찌르기는 칼을 따라 칼끝 앞으로 곧게 뻗는다.
//  · 띠는 보는 쪽을 바라본다: 어느 쪽을 보고 베어도 실처럼 가늘어지지 않는다. 깊이는 칼날의 것이라 몸 뒤로 간 자리는 몸에 가린다.
//  · 불투명도는 모두 합쳐 cap 까지, 몸 앞을 지나는 자리는 body 까지(이펙트 투명도 규칙 R1369·설정 R1475 를 따른다).
const CELL=256,COLS=32,EARLY=.058/* 닿기 조금 전 가는 첫 칸부터 */,REACH_T=.115/* 닿은 뒤 이만큼 지나면 더 자라지 않는다 */,SPAN=Object.freeze({len:3.4,turn:3.6});
// 시트 칸 안의 붓 자국을 COLS 토막으로: 토막마다 [안쪽 x,y, 가운데 x,y, 바깥쪽 x,y] (화소, 제 칸 안에서만)
// 부채꼴로 그린 시트는 가운데 줄을 6도마다 찍어 쓴다
const arcLine=([x,y,r,a,b])=>Array.from({length:27},(_,i)=>{const t=(a+(b-a)*i/26)*PI/180;return[x+r*Math.cos(t),y-r*Math.sin(t)];});
function brushStrip({line,arc,half,out}){line||=arcLine(arc);const at=[0];for(let i=1;i<line.length;i++)at.push(at[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const len=at[at.length-1];let P=[];
 for(let i=0,k=0;i<=COLS;i++){const s=len*i/COLS;while(k<at.length-2&&at[k+1]<s)k++;const u=(s-at[k])/(at[k+1]-at[k]);P.push([0,1].map(c=>line[k][c]+(line[k+1][c]-line[k][c])*u));}
 for(let r=0;r<2;r++)P=P.map((p,i)=>i&&i<COLS?[0,1].map(c=>(P[i-1][c]+2*p[c]+P[i+1][c])/4):p);
 const uv=new Float32Array((COLS+1)*6),fit=v=>clamp(v,2,CELL-2);P.forEach((p,i)=>{const a=P[max(0,i-1)],b=P[min(COLS,i+1)],x=b[0]-a[0],y=b[1]-a[1],k=half*out/(hypot(x,y)||1);uv.set([p[0]+y*k,p[1]-x*k,...p,p[0]-y*k,p[1]+x*k].map(fit),i*6);});return{uv,len};}
// 칼이 보는 쪽으로 다가오거나 멀어지면 휜 칼길도 화면에서는 뾰족하게 꺾인다. 꺾인 곳을 넘어 자국을 이으면 접히고, 그리다 말고 옮기면 자국이 딴 자리로 뛴다
//  → 동작 파일에 적힌 칼길(arc: 몸 기준, 1/hz 초마다 mm)로 앞으로 칼이 갈 자리까지 미리 내다보고, 꺾이는 곳 사이의 토막 가운데 닿는 순간 앞뒤 .1초에서 가장 길게 보이는 하나만 긋는다.
//  P = 화면에 눕힌 칼길 [[닿는 순간부터 초, x, y]…], from = 이미 긋기 시작했으면 그 첫 자리(시작점은 못박아 두어 자국이 끌려가지 않고 제자리에서 자란다). 돌려줌 = [첫 자리, 끝 자리]
function brushSpan(P,from=-1){const n=P.length,at=[0],to=(i,j)=>[P[j][1]-P[i][1],P[j][2]-P[i][2]],ang=(p,q)=>abs(Math.atan2(p[0]*q[1]-p[1]*q[0],p[0]*q[0]+p[1]*q[1])),hook=(a,k,b)=>{/* 걸으며 맞혀 멈칫하는 동안에는 몸만 나아가 칼끝이 화면에서 뒤로 조금 밀린다: 그 짧은 갈고리는 자국 끝에 붙이지 않는다 */if(k<0||at[b]-at[k]>.10)return false;let j=k;while(j>a&&at[k]-at[j]<.05)j--;return ang(to(j,k),to(k,b))>.85;};for(let i=1;i<n;i++)at.push(at[i-1]+hypot(...to(i-1,i)));
 const tight=P.map((_,i)=>{let a=i,b=i;while(a>0&&at[i]-at[a]<.10)a--;while(b<n-1&&at[b]-at[i]<.10)b++;return at[i]-at[a]>.05&&at[b]-at[i]>.05&&ang(to(a,i),to(i,b))>.85;})/* 굽은 반지름이 12cm 보다 작은 자리 */,turn=P.map((_,i)=>i&&i<n-1?ang(to(i-1,i),to(i,i+1)):0);let best=[max(0,from),max(0,from)],most=0;
 for(let a=max(0,from);a<(from<0?n-1:from+1);a++){if(tight[a]&&from<0)continue;let v=0,w=0,k=-1;for(let b=a+1;b<n&&(!tight[b]||from>=0&&at[b]-at[a]<.10)&&at[b]-at[a]<=SPAN.len;b++){w+=b-1>a?turn[b-1]:0;if(w>SPAN.turn)break;if(b-1>a&&turn[b-1]>.6)k=b-1;v+=(at[b]-at[b-1])*clamp((.10-abs(P[b][0]))/.03,0,1);if(v>most+1e-9&&!hook(a,k,b)){most=v;best=[a,b];}}}
 return best;}
// 길을 같은 길이로 COLS 토막 낸다
function trim(R){if(R.length<2)return null;const at=[0];for(let i=1;i<R.length;i++)at.push(at[i-1]+hypot(R[i][1]-R[i-1][1],R[i][2]-R[i-1][2]));const len=at[at.length-1];if(!(len>.12))return null;
 const C=[];for(let i=0,k=0;i<=COLS;i++){const s=len*i/COLS;while(k<at.length-2&&at[k+1]<s)k++;const u=clamp((s-at[k])/max(1e-6,at[k+1]-at[k]),0,1);C.push(R[k].map((v,j)=>v+(R[k+1][j]-v)*u));}
 return{C,len};}
function makeBrush(T,cfg,parent){const N=COLS+1,strips=cfg.sheets.map(brushStrip),img=p=>typeof readyImage==='function'?readyImage(p)?.image:null,idx=[],asked=new Map();for(let i=0;i<COLS;i++)for(const a of [i*3,i*3+1])idx.push(a,a+1,a+3,a+1,a+4,a+3);
 const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;let tex=null;
 // 게임이 이미 받아 둔 그림을 그대로 쓴다. 없으면 부탁만 하고 이번에는 그리지 않는다
 const textures=()=>{if(tex)return tex;const im=cfg.sheets.map(s=>img(s.path));if(im.some(v=>!v)){const t=Date.now();cfg.sheets.forEach((s,i)=>{if(!im[i]&&t-(asked.get(s.path)||0)>1500){asked.set(s.path,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([s.path])).catch(()=>{});}});return null;}
  return tex=im.map(v=>{const t=new T.Texture(v);t.flipY=false;t.premultiplyAlpha=true;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;});};
 const uvOf=i=>{const s=strips[i].uv,o=new Float32Array(s.length);for(let k=0;k<s.length;k+=2){o[k]=s[k]/(CELL*cfg.cells);o[k+1]=s[k+1]/CELL;}return o;},uvs=[uvOf(0),uvOf(strips.length-1)];
 const list=[0,1].map(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*9),3).setUsage(35048));g.setAttribute('aInk',new T.BufferAttribute(uvs[0],2));g.setAttribute('aFlash',new T.BufferAttribute(uvs[1],2));g.setIndex(idx);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,uniforms:{tI:{value:blank},tF:{value:blank},uI:{value:new T.Vector4()},uF:{value:new T.Vector4()},uCap:{value:cfg.cap},uBody:{value:cfg.body},uP0:{value:new T.Vector3()},uP1:{value:new T.Vector3()},uR:{value:cfg.wide}},
   vertexShader:`attribute vec2 aInk,aFlash;uniform vec3 uP0,uP1;uniform float uR;varying vec2 vI,vF;varying vec3 vS;varying vec4 vB;varying float vR;
void main(){vI=aInk;vF=aFlash;vec2 k=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);mat4 m=projectionMatrix*modelViewMatrix;vec4 a=m*vec4(uP0,1.),b=m*vec4(uP1,1.);vB=vec4(a.xy/a.w*k,b.xy/b.w*k);vR=uR*length(modelViewMatrix[1].xyz)*projectionMatrix[1][1]/a.w;gl_Position=m*vec4(position,1.);vS=vec3(gl_Position.xy*k,gl_Position.w);}`,
   fragmentShader:`uniform sampler2D tI,tF;uniform vec4 uI,uF;/* 지금 칸, 다음 칸(그림 폭 단위), 섞는 정도, 불투명도 */uniform float uCap,uBody;varying vec2 vI,vF;varying vec3 vS;varying vec4 vB;varying float vR;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
vec4 cell(sampler2D t,vec2 p,vec4 f){return mix(texture2D(t,vec2(p.x+f.x,p.y)),texture2D(t,vec2(p.x+f.y,p.y)),f.z)*f.w;}
void main(){vec4 a=cell(tI,vI,uI),b=cell(tF,vF,uF),c=b+a*(1.-b.a);if(c.a<.004)discard;
 vec2 d=vB.zw-vB.xy,w=vS.xy/vS.z-vB.xy;float r=length(w-d*clamp(dot(w,d)/max(dot(d,d),1e-8),0.,1.))/vR;
 vec3 q=c.rgb/c.a;q.gb=q.r*pow(clamp(q.gb/max(q.r,.001),0.,1.),vec2(${(cfg.ember??1.9).toFixed(2)}));/* 줄여 그리면 흰 심과 언주 테가 섞여 희부예진다 → 섞인 자리는 언주 쪽으로 */
 gl_FragColor=vec4(dec(q),min(c.a,mix(uBody,uCap,smoothstep(.85,1.35,r))));
#include <colorspace_fragment>
}`});
  const mesh=new T.Mesh(g,m);mesh.name='r2062-brush-stroke';mesh.frustumCulled=false;mesh.renderOrder=2.5;mesh.userData.r1055Skip=mesh.userData.r451=mesh.userData.r1600Trail=true;mesh.visible=false;mesh.layers.mask=parent.layers.mask;parent.add(mesh);return{mesh,id:-1,stroke:-1,t0:-9,show:.34,cut:true};});
 let cur=null,id=0;const X=[1,0,0],Y=[0,1,0],o0=[0,0,0],o1=[0,0,0];
 const frame=(v,age,show,a)=>{if(!(age<show)||a<=0){v.set(0,0,0,0);return;}const f=age/show*cfg.cells,i=min(cfg.cells-1,Math.floor(f)),u=clamp((f-i-.6)/.4,0,1);v.set(i/cfg.cells,min(cfg.cells-1,i+1)/cfg.cells,u*u*(3-2*u),a);};
 const lay=(b,S,V,floor)=>{const p=trim(S);if(!p)return false;const {C,len}=p,half=cfg.sheets[0].half/strips[0].len*len*(b.cut?1:1.3),pos=b.mesh.geometry.attributes.position,A=pos.array,n=C.map((c,i)=>{const a=C[max(0,i-1)],z=C[min(COLS,i+1)],x=z[1]-a[1],y=z[2]-a[2],l=hypot(x,y)||1;return[-y/l,x/l];});let s=0;if(b.cut)C.forEach((c,i)=>{s+=n[i][0]*c[4]+n[i][1]*c[5];});else s=-n[0][1];s=s<0?-1:1;
  /* 급히 굽은 자리에서는 안쪽 폭을 굽은 반지름보다 좁게 해 띠가 접히지 않게 */const wi=[],wo=[],ds=len/COLS;for(let i=0;i<=COLS;i++){const a=n[max(0,i-1)],b1=n[min(COLS,i+1)],k=(a[0]*b1[1]-a[1]*b1[0])/(ds*(min(COLS,i+1)-max(0,i-1)))*s,r=abs(k)>1e-3?.80/abs(k):9;/* k>0: 굽은 가운데가 바깥쪽에 있다 */wi.push(k<0?min(half,r):half);wo.push(k>0?min(half,r):half);}
  const ease=w=>{for(let r=0;r<2;r++){const q=w.map((v,i)=>min(v,w[max(0,i-1)],w[min(COLS,i+1)]));for(let i=0;i<=COLS;i++)w[i]=(q[max(0,i-1)]+2*q[i]+q[min(COLS,i+1)])/4;}};ease(wi);ease(wo);const last=[0,0,0];
  for(let i=0;i<=COLS;i++)for(let e=0;e<3;e++){const w=(e>1?wo[i]:e?0:-wi[i])*s;let x=C[i][1]+n[i][0]*w,y=C[i][2]+n[i][1]*w;if(i&&(x-last[e][0])*(C[i][1]-C[i-1][1])+(y-last[e][1])*(C[i][2]-C[i-1][2])<0)[x,y]=last[e];/* 그래도 거꾸로 가는 가장자리는 앞 자리에 붙인다 */last[e]=[x,y];let z=C[i][3]-.05/* 칼이 자국 위로 또렷하게 */;const h=X[1]*x+Y[1]*y+V[1]*z;if(V[1]>.05&&h<floor+.03)z+=(floor+.03-h)/V[1];/* 바닥에 묻힐 자리는 보는 쪽으로 당긴다(화면 자리는 그대로) */for(let c=0;c<3;c++)A[i*9+e*3+c]=X[c]*x+Y[c]*y+V[c]*z;}
  pos.needsUpdate=true;return true;};
 return{list,get alive(){return list.some(b=>b.mesh.visible);},clear(){cur=null;for(const b of list)b.mesh.visible=false;},
  // now: 쌓인 장면 시간, s: 계산기 상태, a·b: 칼날의 안쪽·끝 자리, V: 보는 쪽(단위 벡터). u = 지금 자세가 닿는 자세에서 몇 초 떨어졌나(맞혀서 멈칫하는 동안에는 그대로다)
  step(now,s,rig,a,b,V){if(!tex&&now>.5)textures();/* 몸이 선 뒤 미리 부탁해 두어 첫 칼부터 자국이 나온다 */const on=host[cfg.gate]?.on?.()!==false,M=rig.motion,R=rig.root,l=hypot(V[0],V[2])||1;X[0]=V[2]/l;X[1]=0;X[2]=-V[0]/l;Y[0]=V[1]*X[2];Y[1]=V[2]*X[0]-V[0]*X[2];Y[2]=-V[1]*X[0];
   if(!on||s.kind!=='attack')cur=null;else{const cut=!M.thrust?.includes(s.stroke),u=rig.strokeAt()-M.hit;if(!cur||cur.id!==s.attackId)cur={id:s.attackId,S:[],b:null,end:false,u:-9,i:0,span:null};
    if(!cur.end&&u>cur.u+1e-6){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],dot=(q,w)=>q[0]*w[0]+q[1]*w[1]+q[2]*w[2],put=c=>[u,dot(c,X),dot(c,Y),dot(c,V),dot(d,X),dot(d,Y)],at=k=>[0,1,2].map(i=>a[i]+d[i]*k);
     if(!cut){if(u>=-EARLY){const w=clamp((u+EARLY)/.10,0,1);if(!cur.at||cur.u<0){const q=cur.at,c=q&&u>0?-cur.u/(u-cur.u):1,mix=(v,w)=>v.map((x,i)=>x+(w[i]-x)*c),o=at(0);cur.at=q?[mix(q[0],o),mix(q[1],d)]:[o,d];}/* 자국은 닿는 순간의 칼 자리에 못박아, 칼을 거두어도 찌른 자리에 남아 앞으로만 뻗는다 */const [o,g]=cur.at,to=k=>put([0,1,2].map(i=>o[i]+g[i]*k));cur.S=[to(.10),to(1.05+1.45*w*(2-w))];}}
     else{/* 장면 사이에 칼이 지난 길은 동작 파일의 칼길로 메운다: 장면마다 잰 칼 자리와의 어긋남(걸을 때 허리가 다르게 움직이는 만큼)을 고르게 나눠 더해, 느린 화면에서도 빠른 칼길이 각지지 않는다 */
      const A=M.arc,G=A.path[s.stroke],n=G.length/3-1,f=min(n,(u-A.from)*A.hz),r=[R.x,R.y,R.z,R.yaw],t=i=>A.from+i/A.hz,where=(i,r,e)=>{const c=Math.cos(r[3]),m=Math.sin(r[3]),x=G[i*3]/1000,z=G[i*3+2]/1000;return[r[0]+x*c+z*m+e[0],r[1]+G[i*3+1]/1000+e[1],r[2]+z*c-x*m+e[2]];};
      if(f>=0){const O=[0,0,0],i0=min(n-1,Math.floor(f)),q=where(i0,r,O),w=where(i0+1,r,O),e=at(cfg.at).map((v,k)=>v-q[k]-(w[k]-q[k])*(f-i0)),e0=cur.e||e,r0=cur.r||r;
       for(;cur.i<=f;cur.i++){const w=cur.e?clamp((t(cur.i)-cur.u)/(u-cur.u),0,1):1;cur.S.push([t(cur.i),...put(where(cur.i,r.map((v,k)=>k<3?r0[k]+(v-r0[k])*w:r0[k]+(v-r0[k]-2*PI*Math.round((v-r0[k])/(2*PI)))*w),e.map((v,k)=>e0[k]+(v-e0[k])*w))).slice(1)]);}
       cur.e=e;cur.r=r;const P=cur.S.slice();for(let i=cur.i;i<=n;i++){const h=(i-f)/A.hz,c=where(i,[r[0]+R.vx*h,r[1],r[2]+R.vz*h,r[3]],e);P.push([t(i),dot(c,X),dot(c,Y)]);}/* 앞으로 갈 자리: 몸이 지금 빠르기로 계속 간다고 보고 */
       cur.span=brushSpan(P,cur.b?cur.span[0]:-1);}}
     cur.u=u;const S=cut?cur.span?cur.S.slice(cur.span[0],cur.span[1]+1):[]:cur.S,far=S.length>1?hypot(S[S.length-1][1]-S[0][1],S[S.length-1][2]-S[0][2]):0;
     if(!cur.b&&u>=-EARLY&&far>.12&&textures()){const q=list.find(b=>!b.mesh.visible)||(list[0].t0<=list[1].t0?list[0]:list[1]);q.id=++id;q.stroke=s.stroke;q.cut=cut;q.t0=now;q.show=clamp(s.cd*.8,.17,cfg.show);q.mesh.visible=false;const U=q.mesh.material.uniforms;U.tI.value=tex[0];U.tF.value=tex[1]||blank;cur.b=q;}
     if(cur.b&&lay(cur.b,S,V,R.y||0))cur.b.mesh.visible=true;if(cut?cur.b&&cur.i>cur.span[1]+1||s.t-s.lag-s.lead>REACH_T:u>.045)cur.end=true;}}
   const lv=+host.__STORYWORLD_HIT_TRANSLUCENT_R1271__?.level?.(),k=lv>=.05&&lv<=1?min(1,lv/.666):1,ix=rig.ix;
   for(const b of list){if(!b.mesh.visible)continue;const age=now-b.t0;if(!on||age>=b.show){b.mesh.visible=false;continue;}const U=b.mesh.material.uniforms;frame(U.uI.value,age,b.show,cfg.sheets[0].a);frame(U.uF.value,b.cut?age:9,b.show*.6,cfg.sheets[1]?.a??0);U.uCap.value=cfg.cap*k;U.uBody.value=cfg.body*k;rig.at(ix.Head,null,o1);rig.at(ix.Pelvis,null,o0);U.uP0.value.set(o0[0],(rig.root.y||0)+.25,o0[2]);U.uP1.value.set(o1[0],o1[1]+.10,o1[2]);b.mesh.layers.mask=parent.layers.mask;}}};}
// ── 바닥 그림자 ── 그림자 한 토막 = 바닥에 누운 알약꼴 [ax,az,bx,bz,굵기,번짐,진하기,0]. 앞의 둘은 두 장화, 나머지는 몸·팔다리·대검
const FACE_UP=17;/* 몸이 카메라를 볼 때 얼굴이 들려 있을 높이(도, R2915): 35도 위에서 내려다보면 반듯한 머리는 정수리만 보인다 */
const ORDER=Object.freeze({ring:-13,shade:-12,body:-9}),CAPS=16,SHADE=Object.freeze({max:.60,cast:.34,foot:.60,gone:.30,lie:.63/* 누운 몸은 바닥에 맞닿아 있다: 장화 밑처럼 진하고, 토막 굵기만큼 둘레로 번진다 */});
// 본편 빛은 왼쪽 위 앞에서 온다: 키 1에 화면 오른쪽 .50, 뒤쪽 .10 으로 눕는 그림자(세계 축. 카메라가 45도 돌아 있다). 뒤로 많이 눕히면 몸에 가려 안 보인다
const LIGHT=Object.freeze([(.50-.10)*Math.SQRT1_2,-(.50+.10)*Math.SQRT1_2]);
const LIMBS=[['Shin_L','Foot_L',.055],['Shin_R','Foot_R',.055],['Thigh_L','Shin_L',.080],['Thigh_R','Shin_R',.080],['Pelvis','Spine_Chest',.150],['Neck','Head',.095],['Arm_L','Forearm_L',.055],['Arm_R','Forearm_R',.055],['Forearm_L','Weapon_Socket_L',.045],['Forearm_R','Weapon_Socket_R',.045]];
function makeShade(T,rig,cfg,light,layers){const list=new Float32Array(CAPS*8),A=[],B=[];for(let i=0;i<CAPS;i++){A.push(new T.Vector4());B.push(new T.Vector4());}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,defines:{CAPS},uniforms:{uP:{value:A},uQ:{value:B},uN:{value:0},uA:{value:1},uBox:{value:new T.Vector4(0,0,1,1)},uMax:{value:SHADE.max},uCast:{value:SHADE.cast}},
  vertexShader:'uniform vec4 uBox;varying vec2 vP;void main(){vP=uBox.xy+position.xz*uBox.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(vP.x,0.,vP.y,1.);}',
  fragmentShader:`uniform vec4 uP[CAPS];uniform vec4 uQ[CAPS];uniform int uN;uniform float uA,uMax,uCast;varying vec2 vP;
void main(){float foot=1.,body=1.;for(int i=0;i<CAPS;i++){if(i>=uN)break;vec4 p=uP[i],q=uQ[i];vec2 d=p.zw-p.xy,w=vP-p.xy;float t=clamp(dot(w,d)/max(dot(d,d),1e-6),0.,1.),r=length(w-d*t)-q.x;float c=(1.-smoothstep(-q.y,q.y,r))*q.z;if(i<2)foot*=1.-c;else body*=1.-c;}
 float a=1.-foot*(1.-uCast*(1.-body));a=min(a,uMax)*uA;if(a<.004)discard;gl_FragColor=vec4(.010,.007,.014,a);
#include <colorspace_fragment>
}`});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));g.setIndex([0,2,1,0,3,2]);
 const mesh=new T.Mesh(g,m);mesh.name='r1600-floor-shade';mesh.frustumCulled=false;mesh.renderOrder=ORDER.shade;mesh.userData.r1055Skip=mesh.userData.r451=true;if(layers!==undefined)mesh.layers.mask=layers;
 const ix=rig.ix,limbs=LIMBS.map(([a,b,r])=>[ix[a],ix[b],r]),o=[0,0,0],q=[0,0,0],e=[0,0,0];let span=0;
 const self={mesh,list,count:0,max:SHADE.max,cast:SHADE.cast,light,
  // floor: 바닥 높이(모델 크기 1). 자리는 영웅 발밑(rig.root)에서 잰 세계 방향 값이다
  fit(floor=0){const R=rig.root,[lx,lz]=self.light,k=rig.state.kind;let n=0,x0=9,x1=-9,z0=9,z1=-9;rig.at(ix.Pelvis,null,o);const lie=self.lie=k==='dead'||k==='rise'?clamp((.62-(o[1]-floor))/.42,0,1):0;m.uniforms.uCast.value=self.cast+(SHADE.lie-self.cast)*lie;
   const put=(ax,az,bx,bz,r,soft,a)=>{const k=n*8;list[k]=ax;list[k+1]=az;list[k+2]=bx;list[k+3]=bz;list[k+4]=r;list[k+5]=soft;list[k+6]=a;list[k+7]=0;A[n].set(ax,az,bx,bz);B[n].set(r,soft,a,0);n++;const g=r+soft;x0=min(x0,ax-g,bx-g);x1=max(x1,ax+g,bx+g);z0=min(z0,az-g,bz-g);z1=max(z1,az+g,bz+g);};
   for(const f of rig.feet){/* 앞꿈치가 닿아 있으면 진하고, 뒤꿈치가 들리면 앞꿈치로 모이고, 발이 뜨면 번지며 사라진다 */rig.at(f.i,f.ball,o);rig.at(f.i,null,q);let dx=o[0]-q[0],dz=o[2]-q[2];const d=hypot(dx,dz)||1;dx/=d;dz/=d;const h=max(0,o[1]-floor),u=clamp(h/SHADE.gone,0,1),heel=clamp(1-(q[1]-floor-h-rig.ankle)/.13,0,1),bx=o[0]-R.x,bz=o[2]-R.z,back=.055+(d+.03)*heel;
    put(bx-dx*back,bz-dz*back,bx+dx*.075,bz+dz*.075,.052*(1+u),.072+.14*u,SHADE.foot*(1-u)*(1-u));}
   {/* 몸 바로 밑 그늘: 외투 자락과 다리에 가려 어두운 자리 */const a=rig.feet[0].out,b=rig.feet[1].out,c=Math.cos(R.yaw),s=Math.sin(R.yaw),ax=c*a[0]+s*a[2],az=-s*a[0]+c*a[2],bx=c*b[0]+s*b[2],bz=-s*b[0]+c*b[2],mx=(ax+bx)/2,mz=(az+bz)/2;put(mx+(ax-mx)*.45,mz+(az-mz)*.45,mx+(bx-mx)*.45,mz+(bz-mz)*.45,.11,.17,.85*(R.dead?0:1));}
   const cast=(a,b,r,w,lim)=>{const ha=max(0,a[1]-floor),hb=max(0,b[1]-floor),c=lie*clamp(1-min(ha,hb)/.40,0,1);const u=1-.82*c;/* 바닥에 닿은 토막의 그늘은 빛 반대쪽으로 밀리지 않고 둘레에 고르게 고인다 */const ax=a[0]-R.x+lx*ha*u,az=a[2]-R.z+lz*ha*u;let bx=b[0]-R.x+lx*hb*u,bz=b[2]-R.z+lz*hb*u;if(lim&&hypot(bx,bz)>lim&&hypot(ax,az)<lim){const dx=bx-ax,dz=bz-az,d=dx*dx+dz*dz,p=ax*dx+az*dz,t=(Math.sqrt(p*p+d*(lim*lim-ax*ax-az*az))-p)/d;bx=ax+dx*t;bz=az+dz*t;}put(ax,az,bx,bz,r*(1+.7*c),.035+.055*(ha+hb)+.78*r*c,w);};
   limbs.forEach(([a,b,r],i)=>{rig.at(a,null,o);rig.at(b,null,q);cast(o,q,i===4?r*(1+.30*lie):r,1);});
   if(ix.Weapon!==undefined){const r=cfg.reach||REACH;rig.blade(o,r[0]);rig.blade(e,r[1]);/* 서 있는 몸의 그늘은 발밑에 모인다: 쉬는 자세의 긴 칼끝은 1.35m 에서 끊고, 휘두르거나 땅에 놓이면 끝까지 깐다 */span+=((k==='attack'||k==='skill'||k==='dead'||k==='rise'?1:0)-span)*.2;cast(o,e,.045,.85,1.30+1.2*span);}/* 외투 자락: 골반에서 무릎 높이까지 넓게 */rig.at(limbs[4][0],null,o);q[0]=(o[0]+R.x)*.5;q[1]=floor+max(.02,(o[1]-floor)*.42);q[2]=(o[2]+R.z)*.5;const st=lie>0&&rig.cloth?.st.length>2?rig.cloth.st:null;
   if(!st)cast(o,q,.15,.9);else{/* 누운 몸: 펼쳐진 옷자락 밑에도 그늘이 고인다. 자락 끝이 가장 넓게 벌어진 양쪽까지 두 갈래로. 가장 먼 값만 쓰므로 자락이 움직여도 튀지 않는다 */let cx=0,cz=0,ax=0,az=0,l=0,r=0;for(const t of st){const p=t.f,e=p.length-3;cx+=p[0]/st.length;cz+=p[2]/st.length;ax+=p[e]/st.length;az+=p[e+2]/st.length;}const d=hypot(ax-cx,az-cz)||1,ux=(ax-cx)/d,uz=(az-cz)/d;for(const t of st){const p=t.f,e=p.length-3,s=(p[e]-ax)*-uz+(p[e+2]-az)*ux;l=max(l,s);r=max(r,-s);}
    const go=(s,w)=>{e[0]=q[0]+(ax-uz*s-q[0])*lie;e[1]=q[1]+(floor+.02-q[1])*lie;e[2]=q[2]+(az+ux*s-q[2])*lie;cast(o,e,.15-.06*lie,w);};go(l,.9);go(-r,.9*lie);}
   self.count=n;m.uniforms.uN.value=n;m.uniforms.uBox.value.set((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2);}};
 return self;}
// 칼의 두 축(날 쪽 x, 면 쪽 z)을 세계 방향으로
const REACH=[.05,1.16];/* 그림자를 드리우는 무기 길이(손잡이부터). 영웅마다 reach 에 진짜 무기 길이를 적는다 */
function swordAxes(rig,ex,ez){const Q=rig.GQ,k=rig.ix.Weapon*4,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],c=Math.cos(rig.root.yaw),s=Math.sin(rig.root.yaw),put=(o,a,b,d)=>{o[0]=c*a+s*d;o[1]=b;o[2]=c*d-s*a;};put(ex,1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y));put(ez,2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y));}
// 이어 베기 획마다 닿는 순간의 칼 축(몸이 앞(+z)을 볼 때). 칼을 드는 동안 미리 그쪽으로 돌려 두어 닿는 순간에 면이 보이게 한다. 동작 파일마다 한 번만 잰다
const contacts=new Map();
function contactAxes(RIG,motion){if(contacts.has(motion.hero))return contacts.get(motion.hero);const out=[],R=RIG.create(motion.def,motion,{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},dt=motion.stroke/30;for(let i=0;i<4;i++)R.step(dt,I);
 for(let k=0;k<=motion.strokes;k++){I.attack={id:k+1,lead:motion.hit,cd:motion.stroke};let a=null;for(let i=0;i<30;i++){R.step(dt,I);if(!a&&R.state.t>=motion.hit+.02){a=[[0,0,0],[0,0,0]];swordAxes(R,a[0],a[1]);}}out[k%motion.strokes]=a;}contacts.set(motion.hero,out);return out;}
// 획마다 칼이 한쪽으로 쓸고 가는 동안(닿는 때를 0 으로 본 동작 시간 [시작, 끝]). 치켜들거나 되돌리는 칼은 도는 쪽이 뒤집히는 데서 갈린다 → 먹 띠는 이 동안에만 깐다
const sweeps=new Map();function sweepOf(RIG,motion,r0,r1,back=1.25){if(sweeps.has(motion.hero))return sweeps.get(motion.hero);const out=[],R=RIG.create(motion.def,motion,{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},n=Math.round(motion.stroke*120),dt=motion.stroke/n,a=[0,0,0],b=[0,0,0];for(let i=0;i<4;i++)R.step(dt,I);
 for(let k=0;k<=motion.strokes;k++){I.attack={id:k+1,lead:motion.hit,cd:motion.stroke};const D=[];for(let i=0;i<n;i++){R.step(dt,I);R.blade(a,r0);R.blade(b,r1);const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;D.push([(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l,...b]);}
  const N=i=>{const p=D[i],q=D[i+1];return[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0],hypot(q[3]-p[3],q[4]-p[4],q[5]-p[5])/dt];},h=clamp(Math.round(motion.hit/dt)-1,8,n-8);let c=h;for(let i=h-7;i<=h+4;i++)if(N(i)[3]>N(c)[3])c=i;/* 닿는 때 앞뒤에서 칼끝이 가장 빠른 자리에서 시작해 앞뒤로 넓힌다 */const walk=d=>{let r=N(c),i=c,lo=c,v=r[3];while(i+d>=0&&i+d<n-1&&abs(i+d-c)*dt<.24){const q=N(i+d);if(q[3]<5||q[0]*r[0]+q[1]*r[1]+q[2]*r[2]<=0||d<0&&q[3]>v*back+1/* 베기 앞에서 한 번 느려졌으면 거기까지는 치켜드는 몸짓이다(라우렌 둘째 타는 한 획 안에서 잠깐 느려질 뿐이라 back 을 넉넉히) */)break;r=q;i+=d;if(d>0||q[3]<v){v=q[3];lo=i;}}return(lo-h)*dt;};out[k%motion.strokes]=[walk(-1),walk(1)];}
 sweeps.set(motion.hero,out);return out;}
// ── 모델에 붙이기 ── model: GLTFLoader 의 scene(또는 그 묶음), motion: ArrayBuffer
// 다리는 늘 외투 속에 있다: 허벅지·정강이 뼈를 보는 쪽에서 d 만큼 뒤로 물려 그린다. 화면의 모양은 그대로이고(정투영) 깊이만 물러나, 몸을 홱 돌려 다리가 자락을 조금 뚫어도 겉천이 이긴다.
//  몸·먹선·바깥 테·깊이 막이 한 뼈대를 함께 쓰므로 같이 물러난다. 계산기의 뼈 자리(손·발·총구)는 건드리지 않는다
function tuckLegs(skins,d,view){for(const sk of new Set(skins.map(m=>m.skeleton))){const at=['Thigh_L','Shin_L','Thigh_R','Shin_R'].map(n=>sk.bones.findIndex(b=>b.name===n)),base=sk.update;if(at.some(i=>i<0))continue;
 sk.update=function(){base.call(this);const M=this.boneMatrices,e=this.bones[at[0]].matrixWorld.elements,k=d*hypot(e[0],e[1],e[2]),v=view();for(const i of at)for(let c=0;c<3;c++)M[i*16+12+c]-=v[c]*k;};}}
function mount(T,model,motionBuf,id,opt={}){const cfg=HEROES[id],RIG=host.__STORYWORLD_HERO_RIG_R1600__;if(!cfg||!RIG)throw Error('R1600 hero '+id);const motion=RIG.readMotion(motionBuf);if(motion.hero!==id)throw Error('R1600 motion hero');
 const meshes=[];model.traverse(o=>{if(o.isMesh&&/-r1600$/.test(o.name))meshes.push(o);});const skins=meshes.filter(m=>m.isSkinnedMesh);if(!skins.length)throw Error('R1600 body');
 // 뼈: 순서와 쉬는 자세는 동작 파일에 적힌 것을 쓴다(그 사이 예전 믹서가 뼈를 움직였어도 상관없다)
 const have=new Map();for(const m of skins)for(const b of m.skeleton.bones)have.set(b.name,b);const def=motion.def,bones=def.names.map(n=>have.get(n));if(bones.some(b=>!b))throw Error('R1600 bones');
 const rig=RIG.create(def,motion,opt.rig||cfg.body||{}),U=uniforms(T,cfg,opt.tune),mats=[],shells=[],sources=[],swords=[],held=rig.ix.Weapon!==undefined,armed=held&&!!cfg.trail,wand=held&&!!cfg.wand,gun=held&&cfg.gun||null,edge=m=>armed&&!m.isSkinnedMesh?m.scale.x:0/* 베는 날이 있는 무기만 날 셰이더 */,touch=armed||wand?contactAxes(RIG,motion):null,line=opt.over?cfg.line:null;
 // 총: 공용 총구 조준(R1350)과 탑은 예전 총 묶음의 이름으로 총을 찾는다 → 무기 뼈 밑에 같은 이름의 묶음을 만들어 소총을 넣고, 총구와 총열 뒤에 점을 둔다
 if(gun)for(const m of meshes)if(!m.isSkinnedMesh&&m.parent?.name==='Weapon'){const g=new T.Group(),dot=(n,p)=>{const o=new T.Object3D();o.name=n;o.position.fromArray(p);g.add(o);};g.name='r1313-'+id+'-weapon';m.parent.add(g);g.add(m);dot('EmissionFX_r1600_muzzle',gun.muzzle);dot('SW_MEMORY_ARC_RIFLE_MESH',gun.back);}
 for(const m of meshes){m.frustumCulled=false;m.userData.r1055Skip=m.userData.r451=true;const src=Array.isArray(m.material)?m.material[0]:m.material;if(m.isSkinnedMesh&&!/-body-r1600$/.test(m.name)){/* 휘는 활: 공용 3D 영웅은 뼈 없는 메시만 무기로 센다 → 받은 재질에 같은 표시와 쇠 값을 단다(그리는 셰이더는 이 값을 쓰지 않아 모습은 그대로) */src.userData.r1305Weapon=true;src.metalness=.65;src.roughness=.25;}if(opt.half)for(const k of ['map','emissiveMap','roughnessMap'])halve(src[k]);const mat=opt.over?src.clone():src;sources.push(src);if(opt.over){/* 받은 재질은 공용 3D 영웅이 장면마다 투명도·줄을 고쳐 적으므로 그대로 두고, 내 복사본을 입힌다 */m.material=mat;m.renderOrder=ORDER.body;}dress(mat,U,edge(m),unitOf(m));if(cfg.slant){mat.polygonOffset=true;mat.polygonOffsetFactor=cfg.slant;}mat.transparent=!!opt.over;mat.depthWrite=true;mat.name=id+(/-body-r1600$/.test(m.name)?'_MatBody':'_MatDark');/* 밖에서 어느 영웅의 모델인지 이름으로 알아본다(무기는 원래 모델의 이름을 이어받음) */mats.push(mat);outNormals(T,m,FACE[id]);shells.push(shell(T,m,U,cfg.ink,line?.px??1.35,-1,m.isSkinnedMesh&&line?.ink||.024,'r1305-ink-shell',1,m.isSkinnedMesh?cfg.inkIn:0),...(opt.pale===false||!m.isSkinnedMesh?[]:[shell(T,m,U,cfg.pale,line?.wide??2.25,-2,line?.pale??.096,'r1600-pale-shell',.75,line?.deep??cfg.paleIn)]));if(!m.isSkinnedMesh)for(const o of [m,...shells.slice(-1)])swords.push([o,o.quaternion.clone()]);}
 const trail=armed?makeTrail(T,cfg.trail,meshes[0].layers.mask,opt.over?rig:null):cfg.palm?makePalms(T,cfg.palm,rig,motion,meshes[0].layers.mask,U):noTrail(T),brush=armed&&opt.over&&cfg.brush&&motion.arc?makeBrush(T,cfg.brush,trail.mesh):null,shade=opt.over||opt.light?makeShade(T,rig,cfg,opt.light||LIGHT,meshes[0].layers.mask):null,b0=[0,0,0],b1=[0,0,0],p1=[0,0,0],i0=[0,0,0],i1=[0,0,0];const sweep=trail.ink?sweepOf(RIG,motion,trail.ink.r0,trail.ink.r1,trail.ink.back):null;let poke=null,cuts=0,hit0=9,lag0=0;const spin=new T.Quaternion(),yAxis=new T.Vector3(0,1,0),TURN=cfg.turn||PI/6,SLEW=PI*2.8,ex=[0,0,0],ez=[0,0,0];let now=0,glow=0,last=null,lastStroke='';const wipe=trail.clear;if(brush)trail.clear=()=>{wipe();brush.clear();};/* 순간이동에는 남기고, 방을 옮기거나 되살아날 때는 함께 지운다 */
 // 칼 면을 보는 쪽으로: 가장 넓게 보이는 각까지, 30도 안에서, 부드럽게
 const face=(dt,s)=>{let a=0;const on=wand&&s.kind!=='dead'||s.kind==='attack'||s.kind==='skill'&&s.clip!=='Dash'||s.kind==='guard'||s.kind==='rec'||s.kind==='idle'&&s.clip!=='calm';if(on){const V=self.view,n=s.kind==='attack'&&s.t<s.lead-.08?touch[s.stroke]:null,X=n?n[0]:ex,Z=n?n[1]:ez,c=n?Math.cos(rig.root.yaw):1,d=n?Math.sin(rig.root.yaw):0,C=[c*V[0]-d*V[2],V[1],d*V[0]+c*V[2]],kx=X[0]*C[0]+X[1]*C[1]+X[2]*C[2],kz=Z[0]*C[0]+Z[1]*C[1]+Z[2]*C[2];a=Math.atan2(kx,kz);if(a>PI/2)a-=PI;else if(a<-PI/2)a+=PI;if(Math.abs(a)>1.40&&a*self.turn<0)a=-a;a=clamp(a,-TURN,TURN);}
  const d=a-self.turn;self.turn+=clamp(d*(1-exp(-dt*24)),-SLEW*dt,SLEW*dt);if(Math.abs(self.turn)<1e-4&&!on)self.turn=0;spin.setFromAxisAngle(yAxis,self.turn);for(const [o,q] of swords)o.quaternion.copy(q).multiply(spin);};
 // 흐려질 때: 몸의 깊이만 먼저 그려, 외투 너머로 다리·안감이 겹쳐 비치지 않고 몸이 한 장으로 옅어진다
 let veils=null;const veil=on=>{if(!on&&!veils)return;veils||=meshes.map((o,i)=>{const m=dress(mats[i].clone(),U,edge(o),unitOf(o));m.colorWrite=false;m.depthWrite=m.transparent=true;m.opacity=1;m.userData={r1600:true,r1305Ink:true};const v=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,m):new T.Mesh(o.geometry,m);v.name='r1600-depth-veil';if(o.isSkinnedMesh){v.bind(o.skeleton,o.bindMatrix);v.bindMode=o.bindMode;}v.frustumCulled=v.castShadow=v.receiveShadow=false;v.position.copy(o.position);v.quaternion.copy(o.quaternion);v.scale.copy(o.scale);v.renderOrder=o.renderOrder-3;v.layers.mask=o.layers.mask;v.userData.r1055Skip=v.userData.r451=true;o.parent.add(v);if(!o.isSkinnedMesh)swords.push([v,(swords.find(s=>s[0]===o)||[0,o.quaternion])[1].clone()]);return v;});for(const v of veils){v.visible=on;/* 탑 카메라가 옅어질 때마다 영웅 안 모든 재질의 깊이 쓰기를 끈다 */if(on)v.material.depthWrite=v.material.transparent=true;}};
 const lit=U.uLit.value.clone();let low=0;const settle=dt=>{shade?.fit(rig.root.y||0);if(!cfg.down||!shade)return;low+=clamp(shade.lie-low,-dt*3,dt*3);/* 무릎 꿇은 채 '일어나기'가 끝나는 순간에도 깜빡이지 않게 천천히 따라간다 */U.uLit.value.copy(lit).multiplyScalar(1-(1-cfg.down)*low);};
 const self={id,rig,meshes,shells,mats,sources,uniforms:U,trail,brush,shade,cfg,bones,turn:0,view:[...ISO],
  // 뼈 값 옮기기. 뿌리(root)는 묶음 안에서 그대로 두고 회전·자리는 묶음(group)이 맡는다
  apply(){const {LQ,LT}=rig;for(let i=0;i<bones.length;i++){const b=bones[i],k=i*4,j=i*3;b.quaternion.set(LQ[k],LQ[k+1],LQ[k+2],LQ[k+3]);b.position.set(LT[j],LT[j+1],LT[j+2]);}if(rig.bow)bones[rig.ix.Arrow].scale.setScalar(rig.bow.arrow?1:1e-4);/* 메긴 화살은 시위를 쥔 동안만 보인다(날아가는 화살은 게임이 그린다) */},
  // 한 장면: I 는 계산기 입력(세계 자리는 모델 크기 1 기준)
  update(dt,I){I.view=self.view;I.face=FACE_UP;/* 활은 보는 쪽에 맞춰 기울고, 얼굴은 보는 쪽으로 들린다 */rig.step(dt,I);self.apply();now+=dt;const s=rig.state,act=s.kind==='attack'||(s.kind==='skill'&&s.clip!=='Dash');
   if(!armed){/* 맨손: 이어 쏘기는 닿는 순간 앞뒤로, 기술은 손이 빠른 동안 밝아진다 */let g=0;if(s.kind==='attack'){const u=s.t-s.lead;g=u<0?clamp(1+u/.10,0,1):exp(-u/.10);if(gun){const e=u-(motion.echo?.[s.stroke]??9);if(e>0)g=max(g,exp(-e/.10));}}
    else if(gun){/* 총: 기술마다 정해진 쏘는 때에. 길게 쏘는 것([부터, 까지])은 모이다가 그동안 내내 */if(act)for(const h of motion.shots?.[s.clip]||[]){const a=h[0]??h,b=h[1]??h,t=s.t;g=max(g,t<a?clamp(1-(a-t)/(b>a?.16:.05),0,1)*(b>a?.8:.5):t<=b?1:exp((b-t)/.07));}}
    else if(act&&dt>0){for(const a of rig.arms){rig.at(a.h,null,b0);const q=a.was||(a.was=[...b0]);g=max(g,clamp((hypot(b0[0]-q[0]-I.x+(a.ox??I.x),b0[1]-q[1],b0[2]-q[2]-I.z+(a.oz??I.z))/dt-2)/7,0,1));a.was=[...b0];a.ox=I.x;a.oz=I.z;}}
    if(!act)for(const a of rig.arms)a.was=null;if(wand){swordAxes(rig,ex,ez);face(dt,s);}glow+=(g-glow)*(1-exp(-dt*(g>glow?gun?60:30:gun?11:5)));U.uGlow.value=(opt.glowBase??.82)+.10*Math.sin(now*2.1)+.85*glow;trail.light?.(dt,s,self.view);settle(dt);return self;}
   rig.blade(b0,cfg.trail.r0);rig.blade(b1,cfg.trail.r1);
   /* 빠르기는 칼 가운데쯤(손잡이에서 1.04)에서 잰 값으로 맞춰 둔 문턱을 쓴다 */const MID=1.04/cfg.trail.r1,fresh=!!last&&!rig.root.jump,d1=[p1[0],p1[1],p1[2]],v=dt>0&&last?hypot(b1[0]-p1[0],b1[1]-p1[1],b1[2]-p1[2])/dt*MID:0;for(let k=0;k<3;k++)p1[k]=b1[k];last=true;swordAxes(rig,ex,ez);{const dx=b1[0]-d1[0],dy=b1[1]-d1[1],dz=b1[2]-d1[2],m=dx*ex[0]+dy*ex[1]+dz*ex[2],sp=act&&dt>0&&fresh?Math.abs(m)/dt*MID:0,e=U.uEdge.value,u=s.kind==='attack'?s.t-s.lead:0,p=clamp((sp-6)/9,0,1)*clamp((u+.12)/.05,0,1)*clamp((.17-u)/.07,0,1);/* 이어 베기는 닿는 순간 앞뒤로만. 다음 칼을 드는 빠른 움직임에는 안 빛난다 */if(Math.abs(m)>1e-4)e.x=m<0?-1:1;e.y+=(p-e.y)*(1-exp(-dt*(p>e.y?45:22)));if(e.y<.004)e.y=0;}face(dt,s);const key=s.kind+s.clip+s.stroke;if(key!==lastStroke){lastStroke=key;trail.seed();}
   const J=trail.inked(),hit=s.kind==='attack'?s.t-s.lead:9,stab=!!J&&hit!==9&&!!J.stab?.includes(s.stroke),W=J&&hit!==9&&!stab?sweep?.[s.stroke]:null,mt=W?rig.shotTime(s.t)-motion.hit:0,near=!J||hit===9?1:!W?0:clamp((mt-W[0])/.02,0,1)*clamp((W[1]+.02-mt)/.04,0,1)/* 먹 띠는 한쪽으로 쓸고 가는 동안에만. 치켜들거나 되돌리는 칼에는 깔지 않는다 */;
   if(hit<hit0-.05)cuts++;hit0=hit;/* 새 칼을 휘두르기 시작했다 */
   if(J){rig.blade(i0,J.r0);rig.blade(i1,J.r1);if(!stab||hit<-.045)poke=null;else if(dt>0&&(!poke||poke.n<1)){const d=[i1[0]-i0[0],i1[1]-i0[1],i1[2]-i0[2]],l=hypot(...d)||1;poke={t:poke?.t??now,n:clamp((hit+.045)/.06,.15,1)};trail.stab(i1,d.map(v=>v/l),self.view,poke.n,poke.t+.06/* 다 뻗은 때부터 마른다 */,J.life);}}
   /* 멈칫하는 동안은 붓도 그 자리에 눌려 있다: 그 시간에 자국이 가늘어지면 박쥐 날개처럼 잘록해진다(R2585) */const still=dt>0&&s.kind==='attack'&&s.lag>lag0?min(1,(s.lag-lag0)/(dt*.94)):0;lag0=s.lag;
   if(rig.root.jump)wipe();if(dt>0)trail.push(J?i0:b0,J?i1:b1,now,act?clamp((v/(1-min(still,.9))/* 멈칫한 몫을 뺀 빠르기 */-(J&&hit===9?13:7/* 기술에서 칼을 거두는 움직임에는 먹 띠를 안 깐다 */))/11,0,1)*near:0,0,abs(hit-.04)<.07?.09:.05/* 맞힌 순간의 멈칫만 이어 준다. 되돌리는 칼에서는 바로 끊는다 */,cuts,still);trail.draw(now,(J||cfg.trail).life);if(brush){brush.step(now,s,rig,b0,b1,self.view);if(brush.alive&&!trail.mesh.visible){/* 붓 자국은 궤적에 매달려 있다: 궤적은 비우고 묶음만 켠다 */trail.mesh.geometry.setDrawRange(0,0);trail.mesh.visible=true;}}
   const g=act?clamp((v-4)/14,0,1):0;glow+=(g-glow)*(1-exp(-dt*(g>glow?26:5)));U.uGlow.value=(opt.glowBase??.82)+.10*Math.sin(now*2.1)+.65*glow;settle(dt);return self;},
  // 먹선 두께(화면 픽셀 → 잘린 좌표). k 는 화면이 작을 때 줄이는 배율
  screen(w,h,k=1){U.uPx.value.set(2*k/w,2*k/h);},
  fade(a){const solid=a>=.98;veil(!solid&&a>.02);if(opt.over)for(const m of mats){m.opacity=a;m.depthWrite=solid;}if(shade)shade.mesh.material.uniforms.uA.value=a;
   for(const s of shells){const m=s.material,t=!!opt.over||!solid;m.uniforms.uA.value=a;m.depthWrite=solid;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true;}s.visible=OUTLINE&&a>.25;}if(armed)trail.mesh.material.uniforms.uA.value=cfg.trail.a*a;trail.fade?.(a);}};
 if(cfg.tuck)tuckLegs(skins,cfg.tuck,()=>self.view);return self;}
// ── 혼불 ── 어깨 옆 빛(R1302)은 흰 동그라미 그림에 고유색을 입힌 것이라, 열 영웅이 모두 납작한 색 점을 달고 다니는 것처럼 보였다(R1614)
//  → 네모의 자리·색·시전 때 커지는 값은 R1302 가 적은 그대로 읽고, 그림만 열여섯 칸짜리 일렁이는 불꽃 시트로 갈아입힌다. 시트를 받기 전에는 예전 점 그대로다.
//  · 꼬리는 달리는 쪽의 반대로 눕고, 멈추면 한 번 넘쳤다가 선다(용수철). 불꽃 머리도 조금 뒤처지되 얼굴 쪽으로는 near 보다 더 밀리지 않는다.
//  · 시트: 빨강 = 뜨거움, 초록 = 먹 테, 파랑 = 덮는 정도. 고유색은 꼭짓점 색에서 온다(영웅마다 시트를 따로 두지 않는다).
const SOUL=Object.freeze({path:'assets/r1600/soul-flame.webp',cols:8,rows:2,aspect:.8,head:.265/* 칸 안에서 불꽃 머리의 높이 */,fps:15,tall:1.34/* 칸 높이 ÷ R1302 네모 폭 */,lean:.21/* 1m/초에 꼬리가 눕는 정도 */,toward:.42/* 몸 쪽으로는 이만큼만 눕는다(얼굴을 쓸고 지나가지 않게) */,lag:.11,far:.16,near:.03,fast:7,w:17,z:.42});
const souls=new WeakMap(),CORNER=[[0,0],[1,0],[1,1],[0,1]];let soulTex=null,soulAsk=-9999;
function soulMap(T){if(soulTex)return soulTex;const im=typeof readyImage==='function'?readyImage(SOUL.path)?.image:null;
 if(!im){const t=Date.now();if(t-soulAsk>1500){soulAsk=t;if(typeof ensureImages==='function')Promise.resolve(ensureImages([SOUL.path])).catch(()=>{});}return null;}
 const t=soulTex=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;}
function dressSoul(T,mesh,tex){const g=mesh.geometry,off=new T.BufferAttribute(new Float32Array(8),2);off.setUsage(35048);g.setAttribute('aCell',new T.BufferAttribute(new Float32Array(CORNER.flat()),2));g.setAttribute('aOff',off);
 const m=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,vertexColors:true,uniforms:{tS:{value:tex},uC:{value:new T.Vector3()},uCell:{value:new T.Vector4()},uMix:{value:0},uBend:{value:0}},
  vertexShader:`attribute vec2 aCell,aOff;uniform vec3 uC;varying vec2 vC;varying vec4 vK;
void main(){vC=aCell;vK=color;vec4 p=modelViewMatrix*vec4(uC,1.);p.xy+=aOff*length(modelViewMatrix[1].xyz);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform sampler2D tS;uniform vec4 uCell;uniform float uMix,uBend;varying vec2 vC;varying vec4 vK;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
vec3 enc(vec3 c){return mix(1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
void main(){float s=max(0.,vC.y-${SOUL.head});vec2 q=vec2(vC.x-uBend*s*s*1.8,vC.y),n=vec2(${SOUL.cols}.,${SOUL.rows}.),p=clamp(vec2(q.x,1.-q.y),.02,.98);
 vec3 m=mix(texture2D(tS,(p+uCell.xy)/n).rgb,texture2D(tS,(p+uCell.zw)/n).rgb,uMix),t=enc(vK.rgb);float h=m.r;
 vec3 c=mix(t*.50+vec3(.02,0.,.03),t,smoothstep(.18,.46,h));c=mix(c,min(vec3(1.),t*.62+.36),smoothstep(.52,.72,h)*.9);c=mix(c,min(vec3(1.),t*.10+.92),smoothstep(.76,1.,h));c=mix(c,t*.08+vec3(.02,.02,.03),m.g*.9);
 float r=length((q-vec2(.5,.35))/vec2(.46,.34)),g=.24*pow(max(0.,1.-r),1.6)*(1.-m.b),a=m.b+g;if(a<.004)discard;
 gl_FragColor=vec4(dec(mix(t*.8+.2,c,m.b/a)),a*vK.a);
#include <colorspace_fragment>
}`});m.map=mesh.material.map/* R1302 는 그림이 없는 재질을 보면 제 그림을 끼운다 */;mesh.material=m;mesh.userData.r1055Skip=mesh.userData.r451=true;return{m,off,q:[0,0],v:[0,0],now:NaN,x:0,z:0,f:0};}
// 한 장면에 한 번(여러 번 불러도 시간이 안 흘렀으면 그대로): now = 게임 시간, cam = 지금 카메라. 그려지는 네 귀(aOff)는 네모 가운데에서 화면 오른쪽·위로 몇 m 인지다
function soul(T,mesh,now,cam){const g=mesh?.geometry,p=g?.attributes?.position?.array,root=mesh?.parent;if(!p||!root||!(g.drawRange.count>0)||!Number.isFinite(now))return null;
 let S=souls.get(mesh);if(!S){const tex=soulMap(T);if(!tex)return null;souls.set(mesh,S=dressSoul(T,mesh,tex));}
 const {q,v}=S,U=S.m.uniforms,k=root.scale.y||1,e=cam?.matrixWorld?.elements,x=root.position.x,z=root.position.z,w=hypot(p[3]-p[0],p[4]-p[1],p[5]-p[2]),crest=clamp((hypot(p[9]-p[0],p[10]-p[1],p[11]-p[2])-.30)/.11,0,1);let dt=now-S.now;
 if(!(dt>=0&&dt<.5)){q[0]=q[1]=v[0]=v[1]=dt=0;S.x=x;S.z=z;S.now=now;}
 if(dt>0){let a=0,b=0;if(e){const X=(x-S.x)/(dt*k),Z=(z-S.z)/(dt*k);a=X*e[0]+Z*e[2];b=X*e[4]+Z*e[6];const c=min(1,SOUL.fast/max(1e-6,hypot(a,b)));a*=c;b*=c;}
  const n=Math.ceil(dt*120),h=dt/n,go=[-a*SOUL.lean,-b*SOUL.lean];for(let i=0;i<n;i++)for(let j=0;j<2;j++){v[j]+=(SOUL.w*SOUL.w*(go[j]-q[j])-2*SOUL.z*SOUL.w*v[j])*h;q[j]+=v[j]*h;}
  S.f+=dt*SOUL.fps*(1+.6*crest);S.x=x;S.z=z;S.now=now;}
 const N=SOUL.cols*SOUL.rows,i=Math.floor(S.f)%N,o=(i+1)%N,u=clamp((S.f%1-.6)/.4,0,1),cell=c=>[c%SOUL.cols,Math.floor(c/SOUL.cols)],side=q[0]*(q[0]>0?SOUL.toward:1),dy=max(.35,1+.6*q[1]),ang=Math.atan2(side,dy)-.05+.10*Math.sin(S.f*.11),long=clamp(hypot(side,dy),.8,1.3),H=w*SOUL.tall*(1+.1*crest),c=Math.cos(ang),s=Math.sin(ang),lx=clamp(q[0]*SOUL.lag,-SOUL.far,SOUL.near),ly=clamp(q[1]*SOUL.lag,-.09,.09);
 CORNER.forEach(([cx,cy],n)=>{const X=(cx-.5)*H*SOUL.aspect,Y=(cy-SOUL.head)*H*long;S.off.array[n*2]=X*c+Y*s+lx;S.off.array[n*2+1]=Y*c-X*s+ly;});S.off.needsUpdate=true;
 U.uC.value.set((p[0]+p[3]+p[6]+p[9])/4,(p[1]+p[4]+p[7]+p[10])/4,(p[2]+p[5]+p[8]+p[11])/4);U.uCell.value.set(...cell(i),...cell(o));U.uMix.value=u*u*(3-2*u);U.uBend.value=.10*clamp(side,-1.2,1.2);return S;}
host.__STORYWORLD_HERO_LOOK_R1600__=Object.freeze({revision:'R1600-look-9',HEROES,ORDER,mount,soul,SOUL,makeTrail,sweepOf,outNormals,FACE});
})();
