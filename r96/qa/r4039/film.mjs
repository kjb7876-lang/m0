// 보스가 예고하는 한 순간을 멈춰 놓고 끔·켬을 바꿔 찍는다: ZONE=dist01 node film.mjs 포트 나갈폴더 [장수]. 조종 서버는 ../r4037/dev.mjs, 둘만의 싸움(R4097) 파일은 ALT 폴더로
import {mk} from '../r4037/setup.mjs';const [,,P,OUT,N='4']=process.argv,D=mk(P),Z=process.env.ZONE,Y='__STORYWORLD_GATEKEEPER_FX_R4038__',tiny=()=>fetch(`${D.B}/step?s=.0001&ms=.1&draw=1`).then(r=>r.json());await D.enter('hwando');
let n=0,seen=null;const live=new Set(),t0=Date.now();
for(let i=0;n<+N&&Date.now()-t0<200e3;i++){await D.ev(D.ACT(3.7+i/20,i,1));await D.st(.05,50,2);
 const s=await D.ev(`(()=>{const a=__e.attack,r=a&&a.r4093,Y=${Y}.inspect();return [r?a.id:null,r?r.move:'',r?a.elapsed/r.windup:9,Y.live,Y.over]})()`);live.add(s[3]);
 if(!s[0]||s[0]===seen||s[2]<.6||s[2]>=1)continue;seen=s[0];await tiny();await D.shot(`${OUT}/${Z}-${n}-on.jpg`);await D.ev(`${Y}.set(false)`);await tiny();await D.shot(`${OUT}/${Z}-${n}-off.jpg`);await D.ev(`${Y}.set(true)`);console.log(Z,n++,s[1],s[2].toFixed(2),'덜어냄',s[4]);}
console.log(Z,'켜짐',[...live].join(),JSON.stringify(await D.ev(`(()=>{const i=${Y}.inspect();return [i.revision,i.stats,i.lastError]})()`)));
