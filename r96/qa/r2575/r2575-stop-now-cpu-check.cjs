// R2575 멈추면 다리도 바로 선다: 남은 길을 '아직 걷는 중'으로 잘못 읽어, 선 영웅이 제자리에서 0.12초(일곱 장면) 더 달리던 버그.
// 게임과 똑같이 전역 let player·route·command 를 둔 곳에서 hero-motion-r1600.js 를 돌리고, 그 파일이 정말로 읽은 값(snapshot)과 그 값으로 정한 걸음(sense)을 본다.
const fs=require('fs'),vm=require('vm'),path=require('path'),SRC=process.env.SRC||path.join(__dirname,'../../client-source');let n=0,bad=0;
const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+t+(v===undefined?'':' '+JSON.stringify(v)));};
const code=fs.readFileSync(SRC+'/hero-motion-r1600.js','utf8'),open=code.replace('pure:Object.freeze({','pure:Object.freeze({__snap:snapshot,');if(open===code)throw Error('pure 를 못 찾음');
const w={console,performance:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},location:{search:'',href:'http://x/',hostname:'x'},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},getContext:()=>null})},addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame:()=>0,setTimeout,clearTimeout,setInterval:()=>0,fetch:async()=>{throw Error('no net');},URL,URLSearchParams,Promise};w.window=w.globalThis=w.self=w;vm.createContext(w);
vm.runInContext('let player=null,route=[],command=null,time=0,settings={},room={enemies:[]};function put(p,r,c,t){player=p;route=r;command=c;time=t;}',w);for(const f of ['hero-rig-r1600.js','hero-look-r1600.js'])vm.runInContext(fs.readFileSync(SRC+'/'+f,'utf8'),w);vm.runInContext(open,w);
const X=w.__STORYWORLD_HERO_R1600__.pure,DT=1/60;
// steps = 장면마다 [움직이나, 남은 길 칸 수, 쫓는 적] → 장면마다 다리가 달리나
const run=(steps,{hero='slayer',dt=DT}={})=>{const M=X.memory(),p={hero,x:0,y:0,hp:100,moving:false,attackCD:0,attackAnim:0,skillAnim:0,specialCD:0,blinkCD:0,dashAnim:0,hurtAnim:0,combo:0};let t=10;return steps.map(([m,r=0,c=null])=>{t+=dt;p.moving=!!m;if(m)p.x+=6*dt;w.put(p,Array.from({length:r},()=>({x:9,y:9})),c,t);return !!X.sense(M,X.__snap(p,hero,t)).moving;});};
const WALK=Array(20).fill([true,1]),STOP=Array(12).fill([false]);
for(const h of ['slayer','seoha','neon','michaela','lauren','hunter','gunner']){const r=run([...WALK,...STOP],{hero:h}).slice(20);ok(!r[0]&&r.every(x=>!x),h+': 멈춘 그 장면부터 다리도 선다',r.filter(Boolean).length);}
for(const fps of [24,30,144]){const k=Math.ceil(.2*fps),r=run([...WALK,...Array(k).fill([false])],{dt:1/fps}).slice(20);ok(r.every(x=>!x),'초당 '+fps+'장에서도 바로 선다',r.filter(Boolean).length);}
{const r=run([...WALK,[true,1],...STOP]).slice(20);ok(r[0]&&!r[1],'길 끝에 닿아 서도 바로 선다',r.slice(0,3));}
{const r=run([...WALK,[false,2],[true,2],[false,1],[true,1]]).slice(20);ok(r.every(Boolean),'길이 꺾이는 점에서 한 장면 끊겨도 이어 달린다(R1818 그대로)',r);}
{const r=run([...WALK,...Array(12).fill([false,2])]).slice(20);ok(r[0]&&!r.at(-1),'길이 남았는데 막혀 못 가면 0.12초 뒤에는 선다(R1818 그대로)',r.filter(Boolean).length);}
{const r=run([...WALK.map(()=>[true,1,'e1']),[false,0,'e1'],[true,1,'e1'],[true,1,'e1']]).slice(20);ok(r.every(Boolean),'적을 쫓다 길을 다시 찾는 한 장면은 이어 달린다',r);}
{const r=run([...WALK.map(()=>[true,1,'e1']),...Array(8).fill([false,0,'e1'])]).slice(20);ok(r.filter(Boolean).length<=2,'적 앞에 닿아 서면 두 장면 안에 선다',r.filter(Boolean).length);}
{const r=run([...Array(8).fill([false]),[true,0],[true,0],[false]]);ok(!r[7]&&r[8]&&r[9]&&!r[10],'키로 걸을 때도 누른 장면에 뛰고 뗀 장면에 선다',r.slice(7));}
ok(typeof X.route==='function'&&/r1600/.test(JSON.stringify(X.route('assets/r1305/hero-slayer-r1305.glb')||'r1600')),'밖에서 쓰던 이름(pure.route)은 그대로');
console.log(`통과 ${n-bad}/${n}`);process.exit(bad?1:0);
