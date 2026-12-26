// R2178 화면 검사(CI 밖): 표식으로 바꾼 규칙이 원래 ':has()' 와 똑같이 보이는지, 다시 계산하는 요소 수가 줄었는지.
//  SW_URL=http://127.0.0.1:포트/m0/ node r2178-browser.mjs
import {open} from '../r1700/lib.mjs';
const W={},mode=async off=>{const S=await open(),{A}=S;await S.p.init(v=>{try{if(v)localStorage.setItem('storyworld.r2178.has','off');else localStorage.removeItem('storyworld.r2178.has');}catch(_){}},off);await S.p.goto(process.env.SW_URL);await S.boot();await S.go('story:dist06');await A(async()=>{await __vt.run(60,null,null,1);});
 const look=await A(async()=>{const out={},$=q=>document.querySelector(q),ids=['#r600Hud','#r331BgmNote','#r1141Narr','#bossbar','footer','#mob3dTipR1780'];
  const temp=[];for(const q of ids)if(!$(q)){const e=document.createElement(q[0]==='#'?'div':q);if(q[0]==='#')e.id=q.slice(1);document.body.append(e);temp.push(e);}
  const st=document.createElement('style');st.textContent='*{transition:none!important;animation:none!important}';document.head.append(st);const B=document.body.className,m=$('#modal'),p=$('#panel'),mc=m.className,pc=p.className;
  const read=async n=>{await 0;await 0;for(const q of ids){const s=getComputedStyle($(q));out[n+' '+q]=[s.opacity,s.visibility,s.display,s.left,s.right,s.pointerEvents].join('|');}};
  const add=(id,cls)=>{const e=document.createElement('div');if(id)e.id=id;if(cls)e.className=cls;e.hidden=true;document.body.append(e);return e;};
  await read('보통');for(const [n,i,c] of [['장막','r1138Curtain',''],['가리개','','r2066fade'],['탑 카드','r1487Card','']]){const e=i&&$('#'+i)?null:add(i,c);await read(n);e?.remove();await read(n+' 뒤');}
  m.classList.remove('hidden');await read('창 열림');m.classList.add('r2066m');await read('창 r2066m');p.classList.add('r2066V');await read('패널 V');p.classList.remove('r2066V');p.classList.add('r2066D');await read('패널 D');p.classList.remove('r2066D');
  m.classList.add('r255');p.classList.add('r255-doc');const t=document.createElement('p');t.className='storyText';p.append(t);await read('문서');t.remove();await read('문서 뒤');
  document.body.classList.add('r1021On','r600Modal');const k=add('r1021Skills','');await read('기술 창');k.remove();document.body.className=B;m.className=mc;p.className=pc;await read('닫힘');temp.forEach(e=>e.remove());st.remove();return out;});
 const ev=[];S.p.on('Tracing.dataCollected',e=>ev.push(...e.value));await S.cdp.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{includedCategories:['devtools.timeline']}});await A(async()=>{await __vt.run(60,null,null,1);});const done=new Promise(r=>S.p.on('Tracing.tracingComplete',r));await S.cdp.send('Tracing.end');await done;
 const n=ev.filter(e=>e.name==='UpdateLayoutTree'&&e.ph==='X').reduce((a,e)=>a+(e.args?.elementCount||0),0)/60,ins=await A(()=>__STORYWORLD_CSS_HAS_R2178__.inspect()),errs=await S.errs();await S.b.close();return {look,n,ins,errs};};
const a=await mode(true),b=await mode(false);let bad=0;const ok=(v,m,d)=>{console.log((v?'PASS ':'FAIL ')+m+(v?'':'  '+JSON.stringify(d)));if(!v)bad++;};
const diff=Object.keys(a.look).filter(k=>a.look[k]!==b.look[k]);ok(!diff.length,'화면 상태 '+Object.keys(a.look).length+'가지가 원래 규칙과 같음',diff.slice(0,6).map(k=>[k,a.look[k],b.look[k]]));
ok(new Set(Object.values(a.look)).size>4,'견준 상태가 실제로 서로 다름',new Set(Object.values(a.look)).size);
ok(a.ins.off&&!a.ins.rules&&b.ins.rules>0&&!b.ins.errors,'끈 판과 켠 판',[a.ins,b.ins]);ok(b.n<a.n*.2,'장면마다 다시 계산하는 요소 '+a.n.toFixed(0)+' → '+b.n.toFixed(0),[a.n,b.n]);ok(!a.errs.length&&!b.errs.length,'오류 없음',[a.errs,b.errs]);
console.log(bad?bad+' FAILED':'R2178 browser ok');process.exit(bad?1:0);
