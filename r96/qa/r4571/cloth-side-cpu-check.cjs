/* R4571 옷자락이 매달리는 자리: 한 동작에서만 쓰는 그림 묶음(FU·BU 처럼 card.rest 표에 없는 이름)도 같은 쪽에서 본 그림의 자리를 쓴다.
   옆모습(S)의 자리를 쓰면 앞·등모습의 치마와 소매 자락이 허리에서 떨어져 찢겨 보인다(종이 왕의 등 뒤 부채).
   ① 표에 없는 묶음은 그 쪽(F·B)의 자리  ② 표에 있는 묶음은 예전처럼 제 자리  ③ 그 쪽의 자리마저 없으면 옆모습의 자리 */
const {stage}=require('../r1590/stage.cjs'),fs=require('fs'),path=require('path');
const GATE=fs.readFileSync(path.join(__dirname,'../r4160/gatekeeper-moves-cpu-check.cjs'),'utf8'),WHO={};for(const l of GATE.split('\n')){const m=l.match(/^(?:const WHO=\{| )(\w+):\{name:'([^']+)'/),r=l.match(/room:'([^']+)'/);if(m&&r)WHO[m[1]]=[r[1],m[2]];}
const only=process.env.ONLY?.split(',')||['sealedCore','nightAuditor','corpseBodyguard','gateframe','whiteguest','paperking'];let n=0,bad=0,off=0;const ok=(c,m,x)=>{n++;if(!c)bad++;if(!c||process.env.ALL)console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(x));};
const YAW={S:52,F:0,B:180},near=(a,b)=>Math.hypot(a.x-b[0],a.y-b[1]);
(async()=>{const keys=Object.keys(WHO);for(const k0 of only){const kid=keys.find(k=>k.toLowerCase()===k0.toLowerCase());if(!kid){ok(false,k0+': 표에 없음',0);continue;}
 const S=await stage({kid,room:{id:WHO[kid][0],layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name:WHO[kid][1]});S.W.player.x=e.x+1.6;S.W.player.y=e.y-1.6;if(!await S.ready(e))throw Error(kid+' 준비 안 됨');
 const A=S.live().A,X=A.X,R=X.card.rest,done=new Set();
 for(const c in A.clips){if(!/[SFB]$/.test(c)||A.clips[c].m.solo)continue;for(const v of A.clips[c].m.vis||[]){const w=v[2],side=R[w]?w:R[w[0]]?w[0]:'S';if(done.has(w)||w[0]!==c.slice(-1))continue;done.add(w);A.rootYaw=A.aimYaw=A.camYaw+YAW[c.slice(-1)]*Math.PI/180;A.cur=null;A.play('idle',{blend:0,restart:true});for(let i=0;i<40;i++)A.update(1/60);A.play(c.slice(0,-1),{t:v[0]+.02,restart:true,blend:0});A.update(1/240);if(A.set!==w){ok(false,`${kid} ${c}: 묶음 ${w} 이 안 뜸`,A.set);continue;}
  if(!R[w])off++;const far=A.chains.map(h=>{const i=X.chains.indexOf(h.c),r=R[side][i]||R.S[i];return r?[i,Math.round(near(h.seg[0].b.position,r.p)*1e3)/1e3]:[i,0];}).filter(x=>x[1]>.002);ok(!far.length,`${kid} ${w}: 옷자락이 ${side} 그림의 자리에 매달림`,far);}}}
 ok(off>=(process.env.ONLY?0:4),'표에 없는 묶음을 실제로 재어 봄',off);console.log(JSON.stringify({n,bad}));process.exit(bad?1:0);})().catch(x=>{console.log('FAIL',x.stack);process.exit(1);});
