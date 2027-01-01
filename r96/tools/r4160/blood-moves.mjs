// 핏빛 수호로 추격자(R4172)의 네 공격: atk2 내려베기 · sweep 크게 베기 · atk1 찌르기(두 번 치기의 첫 칼) · crush 무릎 꿇었다 꿰뚫기. poseclip.mjs 로 짓는다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S1=[1],S2=[2],S3=[3],F1=[4],F2=[5],F3=[6],B1=[7],B2=[8],B3=[9],K=[10];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.56};
export const grip={1:['idleS',0],2:['atk1S',.5],3:['atk1S',.8667],4:['idleF',0],5:['atk1F',.5],6:['atk1F',.8667],7:['idleB',0],8:['atk1B',.5],9:['atk1B',.8667],10:['kneelS',2]};
/* 대검이 지나간 자국. 그림마다 날이 뼈에서 기운 각도가 조금씩 달라 v(라디안)로 맞춘다 */
export const extras={blade:{b:'wpn',p:[.42,-.23,.18],q:[1.22,-.665,.18],v:{S:0,SP:.005,SA:0,F:.047,FR:.044,FA:.047,B:.033,BR:-.124,BA:.047,K:0,H:0},window:.09,cap:.55,only:1,soft:{atk1:.7,crush:.7,cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[1.6,1.1,1.05],tail:[.95,.42,.40],strands:[{uv:[.1475,.5776,.1719,.5849],v:[.2,1],w:[.86,1],tp:.72,len:1,a:1}]}};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['atk2S','sweepS','crushS'],duelF:['atk2F','sweepF','crushF'],duelB:['atk2B','sweepB','crushB']};
export default {
/* 내려베기: 대검을 머리 위로 치켜들었다가 앞으로 벤다. 가장 높은 예고 */
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk1S',.2],{hand:[-.66,.18],blade:8,el:-1})]},
 {set:F2,v:'FR',keys:[k(.3,['atk2S',.5],{hand:[-.62,.52],blade:30}),k(.6,['atk2S',.7],{hand:[-.42,.74],blade:82,mv:[-.05,.02]}),k(.7333,['atk2S',.7],{hand:[-.38,.77],blade:100,mv:[-.08,.03]}),k(.7667,['atk2S',.7],{hand:[-.15,.84],blade:86,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk2S',.8667],{hand:[.52,.50],blade:42,e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.66,-.16],blade:-12,e:'lin'}),k(.9667,['atk2S',1],{hand:[.48,-.34],blade:-36,mv:[0,-.03],e:'out'}),k(1.3,['atk2S',1.3],{hand:[.40,-.36],blade:-40})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk2S',1.47]),k(1.8667,[I,0])]}]},
/* 찌르기: 웅크려 칼을 허리 뒤로 당겼다가 온몸을 뻗어 찌른다 */
atk1S:{like:'atk2S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk1S',.2],{hand:[-.60,-.06],blade:-16})]},
 {set:S2,v:'SP',keys:[k(.3,['atk1S',.5],{hand:[-.50,.02],blade:-12}),k(.6,['atk1S',.7],{hand:[-.64,.10],blade:-8,mv:[-.10,-.03]}),k(.7333,['atk1S',.7],{hand:[-.70,.12],blade:-7,mv:[-.14,-.05]}),k(.7667,['atk1S',.7],{hand:[-.42,.06],blade:-6,mv:[-.05,-.02],e:'in'})]},
 {set:S3,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.82,.04],blade:-4,mv:[-.08,-.03],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.95,-.04],blade:-6,mv:[-.10,0],e:'lin'}),k(.9667,['atk1S',1],{hand:[.94,-.06],blade:-8,mv:[-.10,-.02],e:'out'}),k(1.3,['atk1S',1],{hand:[.86,-.12],blade:-16,mv:[-.14,.02]})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk2S',1.47]),k(1.8667,[I,0])]}]},
/* 크게 베기: 대검을 등 뒤로 길게 뻗었다가 앞을 넓게 훑는다. 가장 넓은 예고 */
sweepS:{like:'atk2S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk1S',.2],{hand:[-.78,.00],blade:-88}),k(.6,['atk1S',.2],{hand:[-.90,.14],blade:-156,mv:[-.05,-.05],rot:{chest:4}}),k(.7333,['atk1S',.2],{hand:[-.91,.16],blade:-162,mv:[-.07,-.07],rot:{chest:5}}),k(.7667,['atk1S',.2],{hand:[-.78,-.04],blade:-126,mv:[-.02,-.05],e:'in'})]},
 {set:S3,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.10,-.32],blade:-58,mv:[-.12,-.02],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.88,-.06],blade:0,mv:[-.12,0],e:'lin'}),k(.9333,['atk1S',.8667],{hand:[.86,.34],blade:44,mv:[-.14,.03],e:'lin'}),k(1.1,['atk1S',.8],{hand:[.72,.54],blade:82,mv:[-.14,0],e:'out'}),k(1.3333,['atk1S',1],{hand:[.80,.0],blade:20,mv:[-.16,.02]})]},
 {set:S1,v:'S',keys:[k(1.3667,['atk2S',1.47]),k(1.8667,[I,0])]}]},
/* 꿰뚫기: 한쪽 무릎을 꿇고 칼을 겨눠 힘을 모았다가 온몸을 뻗어 찌른다. 칼끝이 땅에 박혀 두 번 애써 뽑는다 */
crushS:{like:'atk2S',meta:{...M,hit:1.7,snap:1.52},seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2,['atk1S',.2],{mv:[0,-.12]})]},
 {set:K,v:'K',keys:[k(.2333,['kneelS',2],{mv:[0,.10],hand:[-.50,.02],blade:-34}),k(.5,['kneelS',2],{hand:[-.56,-.02],blade:-18}),k(.6667,['kneelS',2],{hand:[-.58,-.01],blade:-17,mv:[-.01,-.01],rot:{chest:-1}}),k(1.2,['kneelS',2],{hand:[-.64,.02],blade:-13,mv:[-.05,-.03],rot:{chest:7,head:16}}),k(1.5333,['kneelS',2],{hand:[-.68,.04],blade:-12,mv:[-.09,-.04],rot:{chest:5,head:18}})]},
 {set:S2,v:'SP',keys:[k(1.5667,['atk1S',.7],{hand:[-.66,.08],blade:-9,mv:[-.24,-.24],e:'lin'}),k(1.6,['atk1S',.7],{hand:[-.40,.04],blade:-7,mv:[-.10,-.14],e:'lin'})]},
 {set:S3,v:'SA',keys:[k(1.6333,['atk1S',.8],{hand:[.86,.02],blade:-4,mv:[-.05,-.09],e:'lin'}),k(1.7,['atk1S',.8667],{hand:[.97,-.05],blade:-6,mv:[-.05,-.07],e:'lin'}),k(1.8333,['atk1S',1],{hand:[.86,-.28],blade:-34,mv:[-.04,-.14],rot:{chest:-6}}),k(2.15,['atk1S',1],{hand:[.80,-.22],blade:-32,mv:[-.12,-.03],rot:{chest:4}}),k(2.3,['atk1S',1],{hand:[.86,-.28],blade:-34,mv:[-.04,-.13],rot:{chest:-5}}),k(2.6,['atk1S',1],{hand:[.79,-.20],blade:-31,mv:[-.14,-.02],rot:{chest:6}}),k(3.0,['atk1S',1],{hand:[.70,-.20],blade:-28,mv:[-.20,.03]})]},
 {set:S1,v:'S',keys:[k(3.0333,['atk2S',1.47]),k(3.4,[I,0])]}]},

/* 앞모습: 오른손이 화면 왼쪽, 상대는 아래쪽 */
atk2F:{like:'atk2F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['atk1F',.2],{hand:[-.74,.16],blade:4,el:-1})]},
 {set:F2,v:'FR',keys:[k(.3,['atk1F',.5],{hand:[-.60,.54],blade:30}),k(.6,['atk1F',.7],{hand:[-.42,.74],blade:82}),k(.7333,['atk1F',.7],{hand:[-.38,.77],blade:100,mv:[0,.02]}),k(.7667,['atk1F',.7],{hand:[-.18,.82],blade:80,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8667],{hand:[.34,.42],blade:16,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.26,-.16],blade:-52,e:'lin'}),k(.9667,['atk1F',1],{hand:[.12,-.30],blade:-72,mv:[0,-.03],e:'out'}),k(1.3,['atk2F',1.3],{hand:[.10,-.32],blade:-70})]},
 {set:F1,v:'F',keys:[k(1.3333,['atk1F',1.34]),k(1.8333,['idleF',0])]}]},
atk1F:{like:'atk2F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['atk1F',.2],{hand:[-.62,.06],blade:-52,mv:[0,-.05],plant:1}),k(.6,['atk1F',.2],{hand:[-.52,.32],blade:-70,mv:[-.02,-.12],plant:1,el:-1}),k(.7333,['atk1F',.2],{hand:[-.51,.36],blade:-72,mv:[-.03,-.14],plant:1,el:-1}),k(.7667,['atk1F',.2],{hand:[-.48,.20],blade:-72,mv:[0,-.10],plant:1,el:-1,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8667],{hand:[-.10,-.12],blade:-74,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.12,-.22],blade:-76,mv:[0,-.04],plant:1,e:'lin'}),k(.9667,['atk1F',1],{hand:[.12,-.25],blade:-77,mv:[0,-.06],plant:1,e:'out'}),k(1.3,['atk2F',1.3],{hand:[.08,-.28],blade:-72})]},
 {set:F1,v:'F',keys:[k(1.3333,['atk1F',1.34]),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk2F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['atk1F',.2],{hand:[-.84,-.05],blade:-90,el:-1}),k(.6,['atk1F',.2],{hand:[-.92,.14],blade:-164,mv:[-.04,-.04],el:-1}),k(.7333,['atk1F',.2],{hand:[-.93,.16],blade:-170,mv:[-.05,-.05],el:-1}),k(.7667,['atk1F',.2],{hand:[-.80,-.02],blade:-140,e:'in',el:-1})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8667],{hand:[-.36,-.20],blade:-112,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.16,-.24],blade:-62,e:'lin'}),k(.9333,['atk1F',.8667],{hand:[.44,-.12],blade:-16,e:'out'}),k(1.1,['atk1F',.8667],{hand:[.48,-.04],blade:0}),k(1.3333,['atk2F',1.3],{hand:[.25,-.28],blade:-24})]},
 {set:F1,v:'F',keys:[k(1.3667,['atk1F',1.34]),k(1.8333,['idleF',0])]}]},
crushF:{like:'atk2F',meta:{...M,hit:1.7,snap:1.52},seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2,['atk1F',.2],{hand:[-.50,-.30],blade:-40,mv:[0,-.10],plant:1,el:-1})]},
 {set:F3,v:'FA',keys:[k(.2333,['atk1F',.8667],{hand:[-.10,-.26],blade:-50,mv:[0,-.12],plant:1}),k(.5,['atk1F',.8667],{hand:[-.44,-.26],blade:-14,mv:[0,-.32],plant:1,rot:{head:-6}}),k(1.2,['atk1F',.8667],{hand:[-.54,-.20],blade:-8,mv:[-.03,-.36],plant:1,rot:{head:-8}}),k(1.5333,['atk1F',.8667],{hand:[-.57,-.18],blade:-6,mv:[-.04,-.38],plant:1,rot:{head:-9}}),k(1.6,['atk1F',.8667],{hand:[-.36,-.18],blade:-34,mv:[0,-.20],plant:1,rot:{head:-4},e:'in'}),k(1.6333,['atk1F',.8667],{hand:[-.04,-.16],blade:-58,mv:[0,-.05],plant:1,e:'lin'}),k(1.7,['atk1F',.8667],{hand:[.18,-.30],blade:-66,mv:[0,-.10],plant:1,e:'lin'}),k(1.8333,['atk1F',1],{hand:[.18,-.36],blade:-69,mv:[0,-.17],plant:1}),k(2.15,['atk1F',1],{hand:[.16,-.30],blade:-66,mv:[.02,-.08],plant:1,rot:{chest:3}}),k(2.3,['atk1F',1],{hand:[.18,-.36],blade:-69,mv:[0,-.16],plant:1}),k(2.6,['atk1F',1],{hand:[.15,-.28],blade:-65,mv:[.03,-.07],plant:1,rot:{chest:4}}),k(3.0,['atk2F',1.3],{hand:[.05,-.30],blade:-60})]},
 {set:F1,v:'F',keys:[k(3.0333,['atk1F',1.34]),k(3.4,['idleF',0])]}]},

/* 뒷모습: 오른손이 화면 오른쪽, 상대는 오른쪽 위 */
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2667,['atk1B',.2],{hand:[.72,.10],blade:20})]},
 {set:B2,v:'BR',keys:[k(.3,['atk1B',.5],{off:[-.42,.10],hand:[.34,.80],blade:176}),k(.6,['atk1B',.7],{off:[-.42,.10],hand:[.30,.87],blade:196}),k(.7333,['atk1B',.7],{off:[-.42,.10],hand:[.28,.88],blade:202,mv:[-.03,.02]}),k(.7667,['atk1B',.7],{off:[-.42,.10],hand:[.45,.84],blade:150,e:'in'})]},
 {set:B3,v:'BA',keys:[k(.8,['atk1B',.8],{off:[-.32,-.28],hand:[.84,.46],blade:80,e:'lin'}),k(.8667,['atk1B',.8667],{off:[-.32,-.28],hand:[.74,.0],blade:22,e:'lin'}),k(.9667,['atk1B',1],{off:[-.32,-.28],hand:[.56,-.26],blade:-6,mv:[0,-.03],e:'out'}),k(1.3,['atk1B',1],{off:[-.32,-.28],hand:[.50,-.32],blade:-14})]},
 {set:B1,v:'B',keys:[k(1.3333,['atk1B',1.34]),k(1.8333,['idleB',0])]}]},
atk1B:{like:'atk2B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2667,['atk1B',.2],{hand:[.60,-.34],blade:0,mv:[0,-.06],plant:1}),k(.6,['atk1B',.2],{hand:[.50,-.42],blade:36,mv:[-.03,-.12],plant:1}),k(.7333,['atk1B',.2],{hand:[.47,-.43],blade:40,mv:[-.04,-.14],plant:1}),k(.7667,['atk1B',.2],{hand:[.62,-.24],blade:42,mv:[0,-.08],plant:1,e:'in'})]},
 {set:B3,v:'BA',keys:[k(.8,['atk1B',.8667],{off:[-.30,-.32],hand:[.66,-.02],blade:40,e:'lin'}),k(.8667,['atk1B',.8667],{off:[-.30,-.32],hand:[.74,.06],blade:40,mv:[.02,.02],plant:1,e:'lin'}),k(.9667,['atk1B',1],{off:[-.30,-.32],hand:[.73,.05],blade:39,mv:[.02,0],plant:1,e:'out'}),k(1.3,['atk1B',1],{off:[-.30,-.32],hand:[.62,-.16],blade:16})]},
 {set:B1,v:'B',keys:[k(1.3333,['atk1B',1.34]),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk2B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2667,['atk1B',.2],{hand:[.82,-.24],blade:-62}),k(.6,['atk1B',.2],{hand:[.94,-.10],blade:-50,mv:[.02,-.04]}),k(.7333,['atk1B',.2],{hand:[.95,-.09],blade:-48,mv:[.03,-.05]}),k(.7667,['atk1B',.2],{hand:[.94,.0],blade:-24,e:'in'})]},
 {set:B3,v:'BA',keys:[k(.8,['atk1B',.8667],{off:[-.40,-.30],hand:[.72,.0],blade:12,e:'lin'}),k(.8667,['atk1B',.8],{off:[-.40,-.30],hand:[.82,.40],blade:62,mv:[0,-.04],e:'lin'}),k(.9333,['atk1B',.8],{off:[-.40,-.30],hand:[.68,.54],blade:104,mv:[0,-.05],e:'out'}),k(1.1,['atk1B',.8],{off:[-.40,-.30],hand:[.60,.56],blade:120,mv:[0,-.05]}),k(1.3333,['atk1B',1],{off:[-.40,-.30],hand:[.70,.0],blade:40})]},
 {set:B1,v:'B',keys:[k(1.3667,['atk1B',1.34]),k(1.8333,['idleB',0])]}]},
crushB:{like:'atk2B',meta:{...M,hit:1.7,snap:1.52},seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2,['atk1B',.2],{mv:[0,-.10],plant:1})]},
 {set:B3,v:'BA',keys:[k(.2333,['atk1B',.8667],{off:[-.28,-.34],hand:[.44,-.42],blade:-26,mv:[0,-.12],plant:1}),k(.5,['atk1B',.8667],{off:[-.28,-.34],hand:[.38,-.46],blade:-8,mv:[0,-.32],plant:1}),k(1.2,['atk1B',.8667],{off:[-.28,-.34],hand:[.32,-.46],blade:0,mv:[-.05,-.36],plant:1}),k(1.5333,['atk1B',.8667],{off:[-.28,-.34],hand:[.30,-.46],blade:2,mv:[-.07,-.38],plant:1}),k(1.6,['atk1B',.8667],{off:[-.28,-.34],hand:[.48,-.28],blade:24,mv:[-.02,-.20],plant:1,e:'in'}),k(1.6333,['atk1B',.8667],{off:[-.28,-.34],hand:[.66,.0],blade:38,mv:[.03,-.04],plant:1,e:'lin'}),k(1.7,['atk1B',.8667],{off:[-.28,-.34],hand:[.74,.06],blade:38,mv:[.05,-.06],plant:1,e:'lin'}),k(1.8333,['atk1B',1],{off:[-.28,-.34],hand:[.64,-.20],blade:6,mv:[.03,-.12],plant:1}),k(2.15,['atk1B',1],{off:[-.28,-.34],hand:[.60,-.16],blade:9,mv:[-.02,-.04],plant:1,rot:{chest:-3}}),k(2.3,['atk1B',1],{off:[-.28,-.34],hand:[.64,-.20],blade:6,mv:[.02,-.11],plant:1}),k(2.6,['atk1B',1],{off:[-.28,-.34],hand:[.59,-.14],blade:10,mv:[-.03,-.03],plant:1,rot:{chest:-4}}),k(3.0,['atk1B',1],{off:[-.28,-.34],hand:[.54,-.30],blade:-8})]},
 {set:B1,v:'B',keys:[k(3.0333,['atk1B',1.34]),k(3.4,['idleB',0])]}]},
};
