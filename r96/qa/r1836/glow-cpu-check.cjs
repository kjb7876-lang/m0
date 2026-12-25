// R1836 스스로 빛나는 자리(화로·눈·심장·신호)의 불빛(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  새 3D 보스의 화로와 눈은 그림에 밝게 그려져 있어도 어두운 방의 거르개를 지나면 잿빛이 됐다.
//  → 표에 glow(0~1)를 적은 보스는 뚜렷하게 물들고 밝은 자리가 방의 어둠에 묻히지 않고, 둘레로 옅게 번진다. 안 적은 보스는 전과 똑같다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{stage,ROOT,KINDS:TABLES}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,tick=()=>new Promise(r=>setImmediate(r));
const src=fs.readFileSync(path.join(ROOT,'r96/client-source/boss3d-atelier-r1590.js'),'utf8');
const W={window:{}};W.window.window=W.window;for(const f of TABLES)vm.runInNewContext(fs.readFileSync(f,'utf8'),W);const ROWS=Object.fromEntries(W.window.__STORYWORLD_BOSS3D_KINDS__.flatMap(t=>Object.entries(t)));
const draw=(S,e)=>{S.W.time+=dt;S.pump();const c=S.cmds(e);S.r.render({time:S.W.time,commands:c});S.frame++;};
const uni=(S,k)=>S.api.live(k)?.quad?.material?.uniforms?.uGl?.value;
(async()=>{
 // ① 표: 0 보다 크고 1 이하의 숫자만
 const lit=Object.entries(ROWS).filter(([,r])=>r.glow!==undefined);ok(lit.length>=20,'불빛을 켠 보스',lit.length);ok(lit.every(([,r])=>typeof r.glow==='number'&&r.glow>0&&r.glow<=1),'값은 0 초과 1 이하',lit.filter(([,r])=>!(r.glow>0&&r.glow<=1)).map(q=>q[0]));
 // 금빛 옷이나 붉은 드레스는 불빛이 아니다
 for(const k of ['grandmanager','mammonAdult','mammonBoy','ledgerWatcher','goblinchief','seoyun','rian'])ok(ROWS[k]&&ROWS[k].glow===undefined,'옷감 빛깔인 보스는 켜지 않음: '+k);
 // ② 불빛 가늠: 셰이더의 식을 그대로 옮겨 여러 빛깔로 잰다
 const m=src.match(/float EM\(vec3 c\)\{([^}]*)\}/);ok(!!m,'불빛 가늠 식');
 if(m){const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},f=new Function('c','max','min','smoothstep',m[1].replace(/float /g,'let ').replace(/(^|[^\w.])\.(\d)/g,'$10.$2')),EM=(r,g,b)=>f({r,g,b},Math.max,Math.min,ss);
  for(const [q,v] of Object.entries({용암:[.95,.5,.15],'붉은 눈':[.92,.15,.12],'청록 심장':[.3,.92,.86],'보랏빛 보석':[.62,.3,.92]}))ok(EM(...v)>.75,q+'은 빛남',+EM(...v).toFixed(2));
  for(const [q,v] of Object.entries({'흰 옷':[.95,.93,.88],잿빛:[.5,.5,.52],살빛:[.86,.68,.56],'검은 갑옷':[.16,.12,.11],'어두운 핏빛 천':[.45,.10,.10],'녹슨 쇠':[.48,.30,.20]}))ok(EM(...v)<.06,q+'은 안 빛남',+EM(...v).toFixed(2));
  let bad=0;for(let r=0;r<=1;r+=.1)for(let g=0;g<=1;g+=.1)for(let b=0;b<=1;b+=.1){const e=EM(r,g,b);if(!(e>=0&&e<=1))bad++;}ok(bad===0,'어떤 빛깔이든 0~1',bad);}
 // ③ 안 켠 보스는 셈조차 하지 않는다(그림과 속도가 전과 같다)
 const body=src.slice(src.indexOf('const CFS='),src.indexOf('function stageOf'));ok((body.match(/if\(uGl\.x>0\.\)/g)||[]).length>=2&&/if\(o\.a\+[^;]*<\.004\)discard/.test(body),'켠 보스만 셈하고, 몸 밖으로 번진 빛도 버리지 않음');
 const off='fallenKnight',on='flameKnight';ok(ROWS[off]?.glow===undefined&&ROWS[on]?.glow>0,'견줄 두 보스',[ROWS[off]?.glow,ROWS[on]?.glow]);
 for(const [k,zone] of [[off,'last301'],[on,ROWS[on].zone]]){const S=await stage({kid:k,room:{id:zone,layer:'STORY',enemies:[]},storage:ON}),e=k===off?S.boss():S.boss({name:ROWS[k].name});await S.ready(e);
  const v=[];for(let i=0;i<240;i++){draw(S,e);const u=uni(S,k);if(u)v.push(u.x);if(i%30===0)await tick();}
  if(k===off){ok(v.length>200&&v.every(x=>x===0),'안 켠 보스의 불빛은 늘 0',[v.length,Math.max(...v)]);continue;}
  const lo=Math.min(...v),hi=Math.max(...v),g=ROWS[k].glow;ok(v.length>200&&lo>=g*.8&&hi<=g*1.2&&hi-lo>g*.08,'켠 보스는 숨 쉬듯 옅게 일렁임',[+lo.toFixed(3),+hi.toFixed(3),g]);
  ok(v.every((x,i)=>!i||Math.abs(x-v[i-1])<.03),'한 장면 사이에 번쩍이지 않음');
  // ④ 크게 때리기 직전에 가장 밝고, 끝나면 돌아온다
  e.attack={angle:0,elapsed:0,windup:.8,duration:1.6,castWindup150:.8};let top=0;for(let i=0;i<48;i++){e.attack.elapsed+=dt;draw(S,e);top=Math.max(top,uni(S,k).x);}ok(top>hi*1.12&&top<=1.6,'공격을 모을 때 더 밝음',+top.toFixed(3));
  e.attack=null;let end=0;for(let i=0;i<200;i++){draw(S,e);end=uni(S,k).x;}ok(end<=g*1.2,'끝나면 돌아옴',+end.toFixed(3));
  // ⑤ 쓰러지면 꺼진다
  S.kill(e);let last=9;for(let i=0;i<150;i++){S.W.time+=dt;S.pump();S.r.render({time:S.W.time,commands:[]});S.frame++;const u=uni(S,k);if(u)last=u.x;}ok(last<g*.25,'쓰러지면 불이 꺼짐',+last.toFixed(3));
  ok(!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);}
 console.log(fail?`r1836 불빛: FAIL ${fail}/${n}`:`r1836 불빛: ALL PASS ${n}`);process.exit(fail?1:0);
})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
