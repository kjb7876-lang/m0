// R4425·R4428 공격 종류를 알리는 조각 고리: 제72문의 인장과 비교잔영의 가면 조각이 게임에서 정말로 벌어져 돈다
//  (비교잔영의 조각은 서 있을 때 한곳에 숨어 있어 서 있는 동작에 자리 표가 없다. 그래서 고리가 펴지지 않고 가슴에 뭉쳐 있었다)
'use strict';
const {stage}=require('../r1590/stage.cjs');let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,JSON.stringify(v));},r2=v=>+v.toFixed(2);
const WHO={gate72:['교만의 잔향 · 제72문','ep1b01',22],crackedEcho:['금이 간 비교잔영','ep1b03',16]},AT={atk2:.6,atk1:.6,sweep:.6,crush:1.5};
(async()=>{for(const kid in WHO){const [name,room,num]=WHO[kid],S=await stage({kid,room:{id:room,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name});S.W.player.x=e.x+1;S.W.player.y=e.y-1;await S.ready(e);S.draw(1/60,e);const A=S.live().A;
  for(const c in AT)for(const d of 'SFB'){const C=A.clips[c+d],P={};for(const t of C.tr)if(!t.q&&/^[qz]\d\d$/.test(t.n)){const i=Math.round(AT[c]/C.dur*(t.k-1))*3;P[t.n]=[t.v[i],t.v[i+1]];}const V=Object.values(P),w=k=>Math.max(...V.map(v=>v[k]))-Math.min(...V.map(v=>v[k]));
   ok(V.length===num,`${name} ${c+d}: 조각마다 길이 있다`,V.length);ok(V.length&&Math.max(w(0),w(1))>.4,`${name} ${c+d}: 당길 때 조각이 벌어져 있다(가로, 세로)`,V.length?[r2(w(0)),r2(w(1))]:null);
   let near=9;for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)near=Math.min(near,Math.hypot(V[i][0]-V[j][0],V[i][1]-V[j][1]));ok(V.length&&near>.01,`${name} ${c+d}: 두 조각이 한자리에 겹치지 않는다`,r2(near));}}
 console.log(`R4428 조각 고리: ${n-bad}/${n} ${bad?'실패 '+bad:'모두 통과'}`);process.exit(bad?1:0);})();
