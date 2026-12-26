// R2053 숲 고블린(last305) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs.
//  이 몹만의 모습: 등이 굽고 머리를 앞으로 내민 자세, 뾰족한 잎 망토, 등에 솟은 뿌리, 옆으로 긴 귀, 오른손의 돌칼. 몸을 비틀어 칼을 뒤로 당겼다가 닿는 순간 곧게 찌른다.
require('../mob3d/lib.cjs')({round:'R2053',kind:'forestGoblinNew',name:'숲 고블린',zone:'last305',glb:'assets/mob3d/r2788-last305-forest-goblin.glb',art:'assets/r1395/102-last305-forest-goblin/',artFile:'walk_side6.webp',others:['피리 고블린','중립초원 늑대'],eye:[8,18],rim:true,line:0x35261c,turn:34,H:[1.35,1.6],flat:.55},
 ({M,dur,rest,range,mm,span,ok})=>{
  const top=mm(rest,1)[1];ok(rest.some(p=>p[2]>.62&&p[1]>.8&&p[1]<1.0&&Math.abs(p[0])<.1),'앞으로 내민 긴 코');ok(rest.some(p=>p[1]>1.35&&p[2]<.1),'등에 솟은 뿌리');for(const s of [-1,1])ok(rest.some(p=>p[0]*s>.27&&p[1]>1.0&&p[2]>0&&p[2]<.55),'옆으로 긴 귀');
  ok(rest.some(p=>p[0]<-.25&&p[2]>.24&&p[1]>.3&&p[1]<.6),'오른손의 돌칼');ok(mm(rest,2)[0]<-.42,'뒤로 벌어진 잎 망토');
  const R=P=>mm(P,2,p=>p[1]>.35&&p[1]<1.3)[1],z=range('Attack',R),b=range('Attack',P=>mm(P,2,p=>p[1]<1.1&&p[0]<-.2)[0]);ok(z[10]>=1.05&&z[10]<1.5,'칼끝이 영웅에게 닿음 '+z[10].toFixed(2));ok(z[10]>z[8]+.35,'당겼다가 찌름 '+z[8].toFixed(2)+'→'+z[10].toFixed(2));ok(z[10]>=Math.max(...z)-.08,'닿는 순간이 가장 앞 '+z.map(v=>v.toFixed(2)).join());
  const w=range('Walk',P=>mm(P,2,p=>p[1]<.05&&p[0]>0)[1]);ok(Math.max(...w)-Math.min(...w)>.22,'걸음 폭 '+(Math.max(...w)-Math.min(...w)).toFixed(2));
 });
