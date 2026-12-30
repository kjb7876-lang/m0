// 원화 세 장에서 깎은 입체 몹(R2793~)의 공용 검사: 판정·표·파일은 lib.cjs 가, 여기서는 '판자가 아닌 진짜 입체인가'와 다섯 동작의 모습을 잰다.
//  줄 하나 = {kind,name,zone,glb,art,sit?:바닥에 앉거나 선 몸(없으면 떠 있는 몸),arm?:팔을 쳐들어 치는 몸(당김을 팔 높이로도 본다),shoot?:쏘는 몸(당겨 치기 대신 반동을 본다),others?}. 네 종씩 나란히 돌린다.
const {spawn}=require('child_process'),lib=require('./lib.cjs'),os=require('os');
const wide=(P,a)=>{const q=P.map(p=>p[0]*Math.cos(a)+p[2]*Math.sin(a)).sort((x,y)=>x-y);return q[Math.floor(q.length*.98)]-q[Math.floor(q.length*.02)];};
const shape=m=>({M,dur,rest,range,mm,span,ok,api})=>{
 ok(!api.isCard(m.kind),'부조 인형이 아님');
 // 어느 쪽에서 봐도 두께가 있다(돌려세우지 않고 잰 값)
 const w=[0,.25,.5,.75].map(f=>wide(rest,f*Math.PI)),W=Math.max(...w);for(const [i,x] of w.entries())ok(x/W>=(m.long?.18:.34)/* long: 앞뒤로 긴 네발짐승(정면 폭이 몸길이의 4분의 1쯤) */,'방향 '+i*45+'도에서 얇지 않음 '+(x/W).toFixed(2));
 // 살아 있는 움직임: 숨 쉬듯, 걷듯. 윗몸이 밑동보다 크게 움직인다
 const H=mm(rest,1),hi=rest.map((p,i)=>i).filter(i=>rest[i][1]>H[0]+(H[1]-H[0])*.75),go=(clip,ix)=>{let d=0;for(let k=0;k<=12;k++){const P=M.pose(clip,dur[clip]*k/12);let s=0;for(const i of ix)s+=Math.hypot(P[i][0]-rest[i][0],P[i][1]-rest[i][1],P[i][2]-rest[i][2]);d=Math.max(d,s/ix.length);}return d;};
 ok(go('Idle',hi)>.015,'쉴 때 움직임 '+go('Idle',hi).toFixed(3));ok(go('Walk',hi)>.05,'걸을 때 움직임 '+go('Walk',hi).toFixed(3));
 // 공격: 뒤로 당겼다가 .50 에 가장 앞, 마지막 .1초에 빠르게, 끝나면 제자리
 if(m.shoot){/* 쏘는 몸(R3451): 겨눈 앞끝이 쏘는 순간 언저리(.30~.65초)에 짧게 튀고, 끝나면 제자리 */const z=range('Attack',P=>{const s=P.map(p=>p[2]).sort((a,b)=>a-b);return s[Math.floor(s.length*.995)];});let d=0;for(let i=6;i<=11;i++)d=Math.max(d,Math.abs(z[i+2]-z[i]));ok(d>=.08,'쏘는 반동 '+d.toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');}
 else{const z=range('Attack',P=>{const s=P.map(p=>p[2]).sort((a,b)=>a-b);return s[Math.floor(s.length*.995)];}),mx=Math.max(...z);{const up=range('Attack',P=>mm(P,1)[1]);ok(z[8]<z[0]-.03||(m.arm&&up[8]>up[0]+.10),'뒤로 당김 '+(z[8]-z[0]).toFixed(2)+(m.arm?' 또는 팔을 쳐듦 '+(up[8]-up[0]).toFixed(2):''));}ok(z[10]>mx-.08,'닿는 순간(.50)에 가장 앞 '+z[10].toFixed(2)+'/'+mx.toFixed(2));ok(z[10]-z[8]>.22,'마지막 .1초에 빠르게 뻗음 '+(z[10]-z[8]).toFixed(2));ok(z[10]>z[0]+.12,'앞으로 뻗음 '+(z[10]-z[0]).toFixed(2));ok(Math.abs(z[20]-z[0])<.06,'제자리로 돌아옴');}
 {const b=range('Hit',P=>P.reduce((s,p)=>s+p[2],0)/P.length);ok(Math.min(...b)<b[0]-.03,'맞으면 밀림 '+(Math.min(...b)-b[0]).toFixed(2));}
 if(!m.sit){ok(mm(rest,1)[0]>.02,'떠 있음 '+mm(rest,1)[0].toFixed(3));const y=range('Idle',P=>mm(P,1)[1]);ok(Math.max(...y)-Math.min(...y)>.035,'둥실둥실');}
 // 쓰러짐: 한 번에 뚝 떨어지지 않고 이어서 무너진다
 {const t=range('Death',P=>mm(P,1)[1]),d=t.slice(1).map((v,i)=>t[i]-v);ok(Math.max(...d)<t[0]*.42,'뚝 끊기지 않는 쓰러짐 '+Math.max(...d).toFixed(2));}
};
module.exports=(round,file,L)=>{const only=process.argv[2];
 if(only){const m=L.find(q=>q.kind===only);if(!m){console.error('모르는 몹 '+only);process.exit(1);}
  return lib({round:round+' '+m.name,eye:[8,16],H:[.8,2.2],tri:[8000,14000],...(m.sit?{}:{float:.02}),...m},shape(m));}
 let bad=0,i=0;const next=()=>{const m=L[i++];if(!m)return;const c=spawn(process.execPath,[file,m.kind],{stdio:['ignore','pipe','pipe']});let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);return new Promise(r=>c.on('close',k=>{process.stdout.write((k?m.kind+' ':'')+o);if(k)bad++;r();})).then(next);};
 Promise.all(Array.from({length:Math.min(4,Math.max(1,os.cpus().length-1))},next)).then(()=>{if(bad){console.error(round+' FAIL '+bad+'종');process.exit(1);}console.log(round+' cpu-check PASS '+L.length+'종');});};
