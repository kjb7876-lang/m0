// R4290 여러 판: 영웅·지역·난이도·조작 갈래를 고루 섞어 돌리고 한 줄에 한 판씩 적는다. 번호 n 이 곧 그 판의 뽑기라 같은 번호는 늘 같은 판이다.
//  node fleet.cjs run 결과.jsonl 첫번호 끝번호 [동시에=4] [초=200]   (이미 적힌 번호는 건너뛴다)
//  node fleet.cjs sum 결과.jsonl [더.jsonl …]                      (같은 문제끼리 묶어 많이 나온 순서로)
'use strict';const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{balance}=require('./watch.js');
const HEROES=['hwando','neon','seoha','slayer','michaela','hunter','lauren','gunner'],TIERS=['easy','normal','hard','hell'],MODES=['manual','semi','manual','guide','semi','monkey','manual'];
/* 싸움이 없는 쉼터와 병원 로비는 뺀다 */function zones(){const G=require('../r1672/real-engine.cjs');return G.openGame({seed:1,journey:false,cheat:false}).then(g=>JSON.parse(JSON.stringify(g.run("__STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x)"))).filter(z=>z!=="hub"&&z!=="village"&&!/rest/i.test(z)));}
// 지역을 한 바퀴 돌 때마다 영웅·난이도·갈래를 서로 다른 걸음으로 밀어 같은 짝이 되풀이되지 않게 한다
function plan(n,Z){const z=n%Z.length,r=Math.floor(n/Z.length);return {n,zone:Z[z],hero:HEROES[(z*3+r*5)%8],tier:TIERS[(z+r+Math.floor(z/4))%4],mode:MODES[(z*2+r*3)%7],seed:1000+n};}
function one(s,sec){return new Promise(done=>{const c=spawn('node',[path.join(__dirname,'play.cjs'),s.hero,s.zone,s.tier,s.mode,s.seed,sec],{stdio:['ignore','pipe','ignore']});let o='';c.stdout.on('data',d=>o+=d);const t=setTimeout(()=>c.kill('SIGKILL'),420000);c.on('close',()=>{clearTimeout(t);let r;try{r=JSON.parse(o.trim().split('\n').at(-1));}catch(_){r={...s,end:'broken',found:[{k:'hang',t:0,who:'',msg:'일곱 분 안에 끝나지 않거나 결과가 없음'}]};}done({n:s.n,limit:+sec,...r});});});}
async function run([out,a,b,jobs=4,sec=200]){const Z=await zones(),have=new Set(fs.existsSync(out)?fs.readFileSync(out,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l).n):[]),Q=[];for(let n=+a;n<+b;n++)if(!have.has(n))Q.push(plan(n,Z));await Promise.all(Array.from({length:+jobs},async()=>{for(;;){const s=Q.shift();if(!s)return;fs.appendFileSync(out,JSON.stringify(await one(s,sec))+'\n');}}));}
function sum(files){const L=files.flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l))),by=new Map(),ends={};for(const r of L)ends[r.end]=(ends[r.end]||0)+1;
 for(const r of L){const seen=new Set();for(const f of r.found||[]){const k=f.k+' | '+(f.k==='error'?String(f.msg).slice(0,90):f.who||r.zone);if(seen.has(k))continue;seen.add(k);let g=by.get(k);if(!g)by.set(k,g={k,n:0,ex:[]});g.n++;if(g.ex.length<3)g.ex.push(`${r.hero} ${r.zone} ${r.tier} ${r.mode} ${r.seed} ${r.limit} @${(+f.t).toFixed(0)}s ${String(f.msg).slice(0,110)}`);}}
 console.log(`판 ${L.length} 끝 ${JSON.stringify(ends)} 놀이 시간 ${(L.reduce((a,r)=>a+(r.time||0),0)/3600).toFixed(1)}시간`);for(const g of [...by.values()].sort((a,b)=>b.n-a.n)){console.log(`${g.n}판  ${g.k}`);for(const e of g.ex)console.log('      '+e);}
 console.log('밸런스');for(const x of balance(L))console.log(`  ${x.k} ${x.who} ${x.msg} [${x.run.hero} ${x.run.tier} ${x.run.mode} ${x.run.seed}]`);}
module.exports={plan,HEROES,TIERS,MODES};
if(require.main===module){const [,,c,...a]=process.argv;(c==='run'?run(a):Promise.resolve(sum(a))).then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});}
