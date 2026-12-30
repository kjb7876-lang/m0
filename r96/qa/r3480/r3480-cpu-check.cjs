// R3480: 옆에서 막대처럼 얇거나 앞에서 누워 보이던 몹 셋을 둥근 몸으로 다시 지음(방향별 크기 조사 /mnt/project-files/r3670 의 '모델 모양' 세 줄).
//  새 모델은 어느 쪽에서 봐도 폭이 비슷하고, 돌려세우기(turn)에 기대지 않는다. 쓰기: node r3480-cpu-check.cjs [종류]
//  옛 모델의 모양을 적어 둔 검사 셋(R1971 '앞뒤로 얇음', R1973 '치켜든 왼 날개', R2004 '비스듬한 등줄기')의 공용 부분은 이 표로 옮겨 왔다.
//  이 셋만의 모습: 옆 폭이 정면 폭의 절반을 넘고, 정면에서 본 키가 몸길이를 다 쓰고(눕지 않음), 천사는 두 날개를 뒤로 젖혔다가 앞으로 모으고 걸을 때 날갯짓한다.
'use strict';const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..')+'/';
const D={H:[1.1,2.4],tri:[5000,14000],arm:true,turn:12};
const L=[
 {...D,kind:'glassWraith2',name:'유리 망령',zone:'ep1a09',glb:'assets/mob3d/r3480-ep1a09-glass-wraith.glb',art:'assets/r1452/07-glass-wraith/',old:['r1316:glass','r1343:glassWraith'],oldGlb:'assets/r1343/glass-wraith.glb',others:['주사실 감시환각','갈망의 약병핵']},
 {...D,kind:'circleAngel',name:'소환진 타락천사',zone:'dist06',glb:'assets/mob3d/r3480-dist06-summoning-fallen-angel.glb',art:'assets/r1395/206-summoning-fallen-angel/',others:['지옥문 파수악마','소독등 아래의 타락천사','보라검 추격천사']},
 {...D,kind:'envyHusk',name:'질투로 얼룩진 망령',zone:'ep1b03',glb:'assets/mob3d/r3480-ep1b03-envy-wraith.glb',art:'assets/r1395/064-ep1b03-envy-wraith/',old:['r1316:envy','r1343:jealousyWraith'],oldGlb:'assets/r1316/mob-jealousy-wraith-3d.glb',others:['긴 뱀의 그림자','추녀의 한탄','이름 없던 공포']},
];
module.exports=L;if(require.main===module){
 let n=0,bad=0;const ok=(c,t)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+t);}};
 const s=fs.readFileSync(R+'client-source/mob-3d-hf-r1410.js','utf8');
 for(const q of L){const row=(s.match(new RegExp('^ '+q.kind+':\\{.*$','m'))||[''])[0];ok(row.includes("glb:'"+q.glb+"'"),'표 '+q.kind);ok(row.includes("name:'"+q.name+"'"),'이름 '+q.kind);const t=+(row.match(/turn:(\d+)/)||[0,0])[1];ok(t<=20,'돌려세우기에 기대지 않음 '+q.kind+' '+t);ok(fs.existsSync(R+'runtime-text/'+q.glb)&&fs.statSync(R+'runtime-text/'+q.glb).size<760000,'파일 크기 '+q.kind);}
 // 옛 모델은 지우지 않는다(되돌릴 수 있게)
 for(const f of ['assets/mob3d/r2783-ep1a09-glass-wraith.glb','assets/mob3d/r2783-dist06-summoning-fallen-angel.glb','assets/r2004/ep1b03-envy-wraith.glb'])ok(fs.existsSync(R+'runtime-text/'+f),'옛 모델 남음 '+f);
 console.log(bad?'R3480 표 FAIL '+bad:'R3480 표 PASS '+n);
 const only=process.argv[2];if(!bad||only)require('../mob3d/hull.cjs')('R3480',__filename,L);
 if(!bad&&!only)require('../r2801/fold.cjs')(L.map(q=>q.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.map(q=>q.glb));}).then(async b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');
  const {MeshoptDecoder:Z}=await import(require('url').pathToFileURL(R+'runtime-text/vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await Z.ready;let c=0;const ck=(v,t)=>{if(v)c++;else{process.exitCode=1;console.log('FAIL '+t);}};
  const span=(P,a)=>{const z=P.map(p=>p[a]).sort((x,y)=>x-y);return z[Math.floor(z.length*.98)]-z[Math.floor(z.length*.02)];},mean=(P,I,a)=>I.reduce((t,i)=>t+P[i][a],0)/I.length;
  for(const q of L){const M=await require('../r1792/skin.cjs').open(fs.readFileSync(R+'runtime-text/'+q.glb),Z),r=M.pose('Idle',0),w=span(r,0),h=span(r,1),d=span(r,2);ck(d/w>=.5&&w/d>=.5,q.name+' 옆과 앞의 폭이 비슷함 '+w.toFixed(2)+'/'+d.toFixed(2));
   const cy=t=>{const P=M.pose('Idle',0).filter(p=>p[1]>h*t[0]&&p[1]<h*t[1]).map(p=>p[2]).sort((a,b)=>a-b);return P[P.length>>1];};ck(Math.abs(cy([.7,1])-cy([.1,.35]))<h*.28,q.name+' 눕지 않고 서 있음 '+(cy([.7,1])-cy([.1,.35])).toFixed(2));
   if(q.kind==='circleAngel')for(const s of [1,-1]){const I=r.map((p,i)=>i).filter(i=>r[i][0]*s>.5),z=[0,.4,.52].map(t=>mean(M.pose('Attack',t),I,2)),y=Array.from({length:12},(_,k)=>mean(M.pose('Walk',k*.1),I,1));ck(z[2]>z[1]+.3,'날개를 앞으로 모음 '+(z[2]-z[1]).toFixed(2));ck(z[1]<z[0]-.05,'먼저 뒤로 젖힘 '+(z[0]-z[1]).toFixed(2));ck(Math.max(...y)-Math.min(...y)>.06,'날갯짓 '+(Math.max(...y)-Math.min(...y)).toFixed(2));}}
  console.log(process.exitCode?'모습 FAIL':'모습 PASS '+c);});
}
