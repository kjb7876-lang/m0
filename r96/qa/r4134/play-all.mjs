// 바꾼 63종을 실제 게임 화면에서 하나씩 불러 새 파일이 나는지, 끄면 옛 줄 그대로인지 본다. 빌드한 site 를 4410 번(/m0/)으로 열어 두고 실행
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
for(const off of [0,1]){const cx=await b.newContext({viewport:{width:480,height:270}});await cx.addInitScript(o=>{if(o)localStorage.setItem('storyworld.r4134.sfx','0');},off);
const p=await cx.newPage(),req=new Set(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('response',r=>{if(/r4134\/sfx/.test(r.url()))req.add(r.status()+r.url().split('/').pop());});
await p.goto('http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await p.waitForTimeout(3000);
const before=req.size;
console.log(off?'끔':'켬',JSON.stringify(await p.evaluate(async()=>{const A=window.__STORYWORLD_OGA_SFX_R4134__;await unlockAudio();const T=A.table,mine=k=>soundProfiles[k]?.filter(r=>r.path.includes('r4134')).length,out={swapped:0,wrong:[],started:0,silent:[],dec:0,sec:0};
 for(const k in T){const n=mine(k);if(n===T[k][1])out.swapped++;else out.wrong.push([k,soundProfiles[k]?.length,n]);}
 if(!A.enabled())return out;const t0=performance.now();for(const k in T)for(const r of soundProfiles[k]){const a=await (await fetch(r.path)).arrayBuffer();const u=await audioContext.decodeAudioData(a);out.dec++;out.sec+=u.duration;}out.ms=Math.round(performance.now()-t0);
 const S=AudioBufferSourceNode.prototype.start;let hit=null;AudioBufferSourceNode.prototype.start=function(...a){const v=sfxLive[sfxLive.length-1];if(v?.source===this&&v.kind===hit)out.started++,hit=null;return S.apply(this,a);};
 for(const k in T){hit=k;try{stopEffects();}catch(_){}await sound(k);for(let i=0;i<20&&hit;i++)await new Promise(r=>setTimeout(r,25));if(hit)out.silent.push(k);}
 out.ins=A.inspect();return out;})),'처음에 받은 파일',before,'다 받은 파일',req.size,[...req].filter(x=>!x.startsWith('200')&&!x.startsWith('206')),errs);await cx.close();}
await b.close();
