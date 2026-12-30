// R3953 영웅 밑 체력 숫자: 밝은 풀밭에서도 읽히게(심사 권고). visual-r90 의 숫자 그리기 줄을 그대로 돌린다. 실제 GPU·자연 플레이는 미검증.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.resolve(__dirname,'../..');let n=0,bad=0;const ok=(c,m,x='')=>{n++;if(!c){bad++;console.log('FAIL',m,x);}};
const s=fs.readFileSync(R+'/client-source/visual-r90.js','utf8'),line=(s.match(/^\s*if\(observation\.numbers\)\{.*\}$/m)||[''])[0];ok(!!line,'숫자 그리는 줄');
ok(fs.readFileSync(R+'/runtime-text/visual-r90.js','utf8')===s,'사본 같음');
const run=(numbers,textY)=>{const log=[],st={};const c=new Proxy({strokeText:(...a)=>log.push(['stroke',...a,{...st}]),fillText:(...a)=>log.push(['fill',...a,{...st}])},{get:(o,k)=>o[k]??st[k],set:(o,k,v)=>(st[k]=v,true)});vm.runInNewContext(line,{c,observation:{numbers},number:'640 / 777',b:{x:100,textY},y:50});return log;};
const g=run(true,70),lum=k=>{const v=parseInt(k.slice(1),16);return .299*(v>>16)+.587*(v>>8&255)+.114*(v&255);};
ok(g.length===2&&g[0][0]==='stroke'&&g[1][0]==='fill','먹 테두리를 먼저, 글씨를 위에',g.map(v=>v[0]));
ok(g.every(v=>v[1]==='640 / 777'&&v[2]===100&&v[3]===70),'값과 자리는 그대로');ok(run(true)[0]?.[3]===45,'자리가 없으면 막대 위');
const q=g[0]?.[4]||{},f=g.at(-1)?.[4]||{};ok(q.lineWidth>=2.5&&q.lineWidth<=3.5&&q.lineJoin==='round','상태 줄과 같은 굵기, 모서리는 둥글게',q);ok(/^rgba\(10,7,6,/.test(q.strokeStyle||''),'상태 줄과 같은 먹빛',q.strokeStyle);
ok(lum(f.fillStyle||'#000000')>=205,'글씨가 밝다',f.fillStyle);ok(/800 11px/.test(f.font||''),'크기는 그대로');ok(!run(false,70).length,'숫자를 끄면 그리지 않는다');
console.log(bad?`FAIL ${bad} / ${n}`:`PASS ${n}`);process.exit(bad?1:0);
