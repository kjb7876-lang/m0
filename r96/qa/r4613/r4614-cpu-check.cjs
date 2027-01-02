'use strict';
/* R4614 심사(2027-01-02)에서 짚은 것: 검은 뿌리의 분노가 몸에 안 보이고 불길이 곧게 잘린 막처럼 섬(8.20), 지휘 기체의 청록 오라가 청록빛 눈밭에 묻힘(8.31).
 * 까닭: 불길의 높이와 결이 그림판에 견준 값이라, 그림판이 보통 보스(4~7칸)의 네 배인 검은 뿌리에서는 불길도 네 배로 늘어났다.
 * 정상: 큰 몸의 불길은 보통 보스와 같은 크기(칸)로, 나무껍질 틈에서 빛이 샘, 지휘 기체는 바닥과 떨어지는 빛깔. 경계: 10칸까지는 지금 그대로, 아주 커도 위끝이 있음. 회귀: 다른 보스의 값과 몸은 그대로, 첫 국면과 끄기에서는 빛이 안 샘.
 * 진짜 모델과 진짜 덧씌우기를 Node 무대에서 돌려 셰이더에 넘기는 값을 읽는다. 눈으로 본 것은 아니다 */
const fs=require('fs'),path=require('path'),vm=require('vm'),{stage}=require('../r1590/stage.cjs'),R=path.join(__dirname,'../../client-source');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
const SRC=fs.readFileSync(path.join(R,'boss-fury-r4480.js'),'utf8');
async function open(kid,zone,name,dream){const S=await stage({kid,tall:true,room:{id:zone,layer:dream?'DREAM':'STORY',enemies:[],...(dream&&{samongR103:{zone:dream,leadId:'b1',leadAlive:1}})},storage:{'storyworld.r1396.mob3d':'on'}}),W=S.W;W.settings={};W.__STORYWORLD_DREAM_BOSS_R2966__={boss:()=>null,key:()=>null};vm.runInContext(SRC,W);const e=S.boss({name,hp:1000,maxHp:1000});W.player.x=2;W.player.y=2;await S.ready(e);const F=W.__STORYWORLD_BOSS_FURY_R4480__;
 const at=hp=>{e.hp=hp;for(let i=0;i<150;i++)S.draw(1/60,e);const L=S.live(),M=F.meshes()[0],u=L.quad.material.uniforms;return{W:L.quad.scale.x,M:M?.visible?{uK:{value:M.material.uniforms.uK.value},uZ:M.material.uniforms.uZ&&{value:M.material.uniforms.uZ.value}}:null,ve:u.uVe?.value.clone(),dye:u.uDye.value.w};};return{S,F,e,at};}
(async()=>{try{
 const A=await open('coreroot','dist05','코어 아래의 검은 뿌리','sz115-P-2'),a0=A.at(1000),a1=A.at(500),a2=A.at(200);
 T(a1.W>15&&!!a1.M,'검은 뿌리의 그림판은 아주 크고 오라가 섬 '+a1.W.toFixed(1)+'칸');
 const tall=(r)=>.52*(.45+.55*r.M.uK.value)*r.W*1/(r.M.uZ?.value||1);
 const B=await open('patroller','ep1a09','순찰자','sz115-S02-8'),b1=B.at(500);const C=await open('cmdcraft','u201','적 지휘 기체','sz115-S06-18'),c0=C.at(1000),c1=C.at(500),c2=C.at(200);
 T(tall(a2)<=5.2&&tall(a2)>=2.5,'불길의 높이는 보통 보스의 두 배 안쪽 '+tall(a2).toFixed(2)+'칸');T(/H=\.52\*\([^;]*\)\/uZ/.test(SRC)&&/q=b\*vec2\(3\.6,1\.05\)\*uZ/.test(SRC)&&/k=b\*vec2\(24\.,15\.\)\*uZ/.test(SRC),'높이와 결과 불티가 모두 같은 몫을 씀');
 T(!!b1.M&&b1.M.uZ?.value===1&&c1.M.uZ?.value===1,'보통 크기의 보스는 지금 그대로 '+b1.W.toFixed(1)+' '+c1.W.toFixed(1));
 const g=A.F.pure.grand;T(!!g&&g(0)===1&&g(10)===1&&g(10.01)<1.01&&g(21.8)>2&&g(500)<=4&&g(NaN)===1,'10칸까지 1, 이어서 자라고 위끝이 있음');
 const lit=v=>v?Math.max(v.x,v.y,v.z)*v.w:0;T(lit(a0.ve)===0&&lit(a1.ve)>=.5&&lit(a2.ve)>=lit(a1.ve),'껍질 틈의 빛: 첫 국면 0, 둘째 국면부터 '+[a0,a1,a2].map(q=>lit(q.ve).toFixed(2)));
 T(a1.ve&&a1.ve.y>a1.ve.x&&a2.ve.x>a2.ve.y,'둘째 국면은 독빛, 셋째는 핏빛');T(a2.dye>=.6&&a0.dye===0,'어두운 껍질은 더 짙게 물듦 '+a2.dye.toFixed(2));
 T(lit(b1.ve)===0&&lit(c2.ve)===0&&c2.dye<=.37,'다른 보스의 몸은 그대로');
 {const fs1=fs.readFileSync(path.join(R,'boss3d-atelier-r1590.js'),'utf8'),i=fs1.indexOf('const CFS='),cf=fs1.slice(i,fs1.indexOf('function stageOf',i));T(/if\(uVe\.a>0\.&&c\.a>\.9\)/.test(cf)&&/for\(const k of \[[^\]]*'uVe'/.test(fs1),'빛이 새는 것은 켠 보스의 몸 안쪽만, 잔상도 같은 값');}
 A.F.set(false);const off=A.at(200);T(lit(off.ve)===0&&off.dye===0&&!off.M,'끄면 빛도 물도 오라도 없음');A.F.set(true);
 const[hot,deep]=C.F.colors[C.F.TONE['sz115-S06-18']];T(hot[0]>hot[2]+.4&&deep[0]>deep[2]*2,'지휘 기체의 오라는 청록 눈밭과 반대쪽인 따뜻한 빛깔 '+hot);T(c0.M===null&&!!c1.M,'지휘 기체도 둘째 국면부터 오라');
 T(A.F.inspect().errors+B.F.inspect().errors+C.F.inspect().errors===0,'오류 없음 '+(A.F.inspect().lastError||''));
}catch(e){bad++;console.log('✗ 멈춤',e.stack);}console.log(`r4614 ${ok} pass / ${bad} fail`);process.exit(bad?1:0);})();
