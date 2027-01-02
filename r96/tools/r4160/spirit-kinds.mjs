// kinds.mjs (R4642): 사념체마다의 몸짓. 집안 다섯(내려찍기·찌르기·휘돌기·끌어안기·맨주먹)에 사람마다의 몫을 얹는다.
//  [기울기, 떠오름, 앞뒤, 팔, 머리] 에 곱하는 몫을 동작마다 적는다. 셋째 칸 pic 은 당긴 자세를 다른 그림으로 바꾼다
const F={
 smash:{chop:[1.15,1.15,1,1.15,1],sweep:[.95,1,1,1,1],twin:[1.15,1,1.1,1,1],crush:[1.1,1.12,1,1.1,1]},
 thrust:{chop:[.85,.95,1.25,.8,1.1],sweep:[1.1,1,1.15,.9,1],twin:[1,1.1,1.25,.9,1],crush:[.95,1,1.1,.9,1]},
 whirl:{chop:[1,1.05,1,1.1,1.2],sweep:[1.3,.95,1.1,1.2,1.1],twin:[1.25,1,1,1.15,1.2],crush:[1.1,1.06,1,1.15,1.1]},
 grab:{chop:[.9,.9,1.1,1.1,1.3],sweep:[.9,1.1,1,1.1,1.2],twin:[1.2,1.25,1.1,1.2,1.35],crush:[1.15,1.04,1,1.2,1.2]},
 fist:{chop:[1.05,1.05,1,1,1],sweep:[1,1.08,1.1,.95,1],twin:[.95,1.1,1.15,.95,1],crush:[1.05,1.08,1,1,1]}};
const W={
 DoctorPastor:['grab'],LastGuardian:['grab',{crush:[1,1.1,1,1.2,1]}],Seoyun:['whirl',{chop:[1.15,1,1,1.1,1.1]}],Arbelia:['smash',{sweep:[1.15,.9,1,1.1,1.2]}],DoctorPastorB:['thrust',{crush:[1,1.1,1,1.1,1]}],RaurenTwin:['thrust',{chop:[1,1.1,1,1,1]}],YunHaram:['thrust',{crush:[1.1,1,1,1,1.1]}],
 JangMinjae:['whirl',{sweep:[1.1,1,1,1,1]}],LeeUsol:['smash',{twin:[.9,1.3,1,.9,1.2]}],HanIkyung:['smash',{sweep:[.85,1,1.2,.9,1.1]}],GoSeojin:['smash',{chop:[1.2,1,1,1.1,1]}],BaekTaegang:['fist',{twin:[1.1,1,1.1,1,1]}],BaekJaein:['whirl',{chop:[1.1,1.2,1,1,1]}],HanSiwoo:['fist',{chop:[.9,1,1.1,1,1.1]}],Dogyeom:['whirl',{sweep:[1.15,1,1,1.1,1]}],Arin:['smash',{twin:[.9,1,1.2,.9,1.1]}],Taegyeong:['thrust',{twin:[1.1,.9,1.1,1.1,1.1]}],
 Gardener:['grab',{sweep:[1.15,1,1.1,1.2,1]}],SeoYeonhwa:['grab',{chop:[1.05,.85,1.2,1,1.4]}],SeoMuncheol:['whirl',{sweep:[1.1,1.05,1,1.1,1]}],RyuChan:['whirl',{chop:[.9,1,1.15,1.1,1]}],Jiyeon:['smash'],Guard:['smash',{chop:[1,1,1,1.1,1],crush:[1,1,1,1,1.1]}],Sua:['grab',{sweep:[1.2,1,1,1.1,1.1]}],Seongho:['fist',{crush:[.9,1,1.1,.9,1],chop:[.85,1,1.2,.9,1]}],Jisu:['smash',{crush:[1,1.2,1,1,1]}],JisuMother:['grab',{chop:[.95,1,1.1,.5,1]}],
 Minjae:['thrust',{chop:[1,1.05,1,1,1]}],Sera:['thrust',{sweep:[1.2,1,1,1,1]}],Eunseo:['grab',{crush:[1.2,1.08,1,1.1,1.4]}],Doyun:['whirl',{twin:[1.1,1.1,1,1.2,1.3]}],Haneul:['grab',{twin:[1.3,1.3,1,1,1.4]}],Officer:['thrust',{chop:[.9,1.05,1,1.1,.9]}],Jihyeon:['grab',{twin:[1.25,1.1,1.2,1,1.2]}],Haeon:['fist',{crush:[1.1,1.05,1,1.1,1.1]}],Naru:['smash',{sweep:[1.05,1,1.1,1,1]}],MemoryShooter:['thrust',{crush:[.95,1.1,1,1,1]}],Michaela:['grab',{chop:[.85,1.1,1,1.1,1.1]}]};
/* 무너지는 모습: 집안마다 팔과 등이 다르고(움켜쥐기·짚기·뒤로 빠지기·머리 감싸기·늘어뜨리기), 사람마다 고개·가라앉는 깊이·튕김이 다르다 */
const FALL={smash:{arms:[22,[70,.72]],sp:-5},thrust:{arms:[-26,-20],sp:7},whirl:{arms:[[150,.72],[140,.72]],sp:-20},grab:{arms:[[72,.66],[66,.66]],sp:-28},fist:{arms:[40,34],sp:-12}};
const N9=Object.keys(W);
export const fall=k=>{const n=k.replace(/^spirit/,''),f=W[n][0],i=N9.filter(q=>W[q][0]===f).indexOf(n);return {...FALL[f],head:[-36,-8,-22,-29,-15][i%5],rec:[.04,.12,.07][i%3],lift:[.03,.07][i%2],sway:[1,1.8,.5,1.4][i%4]};};
export const who=k=>{const [f,x={}]=W[k.replace(/^spirit/,'')];return {...F[f],...x};};
