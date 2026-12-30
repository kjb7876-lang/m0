'use strict';
// R3605 검수: 이펙트 세기가 한 번만 걸리는가 / 순서가 바뀔 때 툭 꺼지지 않는가 / 연출 공격 소리의 세기·잇단 소리
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../../runtime-text',f),'utf8');
const part=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);assert(i>=0&&j>i,a);return t.slice(i,j);};
let bad=0;const ok=(name,fn)=>{try{fn();console.log('PASS',name);}catch(e){bad++;console.log('FAIL',name,'—',String(e.message).split('\n')[0]);}};
const V=read('vfx-r98.js');

// ── 이펙트: 실제 그리기 길(drawLayer → fn → paint → 그림판 알파)을 그대로 태운다
function rig(){
 const ctx={globalAlpha:1,stack:[],save(){this.stack.push(this.globalAlpha);},restore(){this.globalAlpha=this.stack.pop();},scope(o,f){return f();}};
 const w={time:0,window:{},THEMES:{hero:{}},stats:{dropped:0,sparks:0,air:0},prefs:{effects:true},ctx,lastFrame:0,TAU:Math.PI*2,out:[],
  heldR1682:()=>false,leftR1684:()=>false,lowFx:()=>false,fail:e=>{throw e;},paintStats:{drawn:0,fallback:0},clamp:(x,a,b)=>Math.min(b,Math.max(a,x))};
 w.F42=()=>({render:(id,o)=>{w.out.push({key:o.key,a:ctx.globalAlpha*o.alpha});return true;}});w.F42D=()=>({X:{duration:1}});
 vm.runInNewContext('let serial=0, rootStain=null;'+part(V,'const list=[],MAX=56','const age=e=>')+'const age=e=>time-e.at;'
  +'const scope=(o,f)=>f(),airOwner=e=>e,groundOwner=e=>e,GROUND={};'
  +part(V,'function paint(id,x,y','function preload()')
  +'const fn=e=>paint("X",0,0,{t:.5,key:e,alpha:1});const AIR={gather:fn,charge:fn,cast:fn,impact:fn,spark:fn,burst:fn,release:fn};'
  +part(V,'function progress(e)','// ---- hooks: drawing')+'Object.assign(this,{levels,list,AIR,add,drawLayer});',w);
 w.draw=ms=>{w.lastFrame=ms;w.time=ms/1000;w.out.length=0;w.drawLayer(w.AIR,'air');return Object.fromEntries(w.out.map(o=>[o.key.replace('r99:',''),o.a]));};
 return w;}
const gather=(w,o={})=>w.add({kind:'gather',until:99,seed:0,...o});

ok('전조 그림은 정한 세기 그대로 한 번만 옅어진다',()=>{const w=rig();for(let i=0;i<9;i++)gather(w,{major:i>6});
 const a=w.draw(16);assert.equal(Object.keys(a).length,9,'전조 수');
 for(const e of w.list)assert(Math.abs(a[e.id]-e.accent)<1e-6,`정한 ${e.accent} → 화면 ${a[e.id].toFixed(3)}`);
 assert(Math.min(...Object.values(a))>=.349,'가장 옅은 전조 '+Math.min(...Object.values(a)).toFixed(3));});
ok('혼자 있는 큰 전조는 옅어지지 않는다',()=>{const w=rig();gather(w,{major:true});const a=w.draw(16);assert.equal(Object.values(a)[0],1);});
ok('새 이펙트에 밀려난 것은 0.1초쯤에 걸쳐 .2 까지 옅어진다(한 장면에 .25 넘게 뛰지 않음)',()=>{const w=rig();
 const old=[];for(let i=0;i<4;i++)old.push(w.add({kind:'impact',life:9}));let prev=w.draw(16),t=16;assert.equal(Object.keys(prev).length,4);
 t+=16;for(let i=0;i<8;i++)gather(w);let worst=0,gone=null;
 for(let k=0;k<14;k++){const a=w.draw(t);for(const e of old){const d=(prev[e.id]||0)-(a[e.id]||0);worst=Math.max(worst,d);}if(gone===null&&old.every(e=>Math.abs((a[e.id]||0)-.2)<1e-6))gone=k*16;prev=a;t+=16;}
 assert(worst<=.25,'한 장면에 '+worst.toFixed(2)+' 만큼 뜀');assert(gone!==null&&gone<=160,'다 옅어진 때 '+gone);});
ok('새로 뜬 전조는 첫 장면부터 제 세기다(늦게 떠오르지 않음)',()=>{const w=rig();gather(w,{major:true});w.draw(16);const e=gather(w,{major:true});const a=w.draw(32);assert(a[e.id]>=.99,String(a[e.id]));});
// 심사 1차(8.30) 지적: 맞은 순간이 .35 로는 안 보이고, 먼 타격은 아예 사라졌다 → 발밑 .68(둘까지, 접촉 그림도 함께), 나머지 .2
ok('영웅 발밑에 떨어진 타격은 다른 타격에 밀려도 또렷하고, 먼 타격도 옅게 남는다',()=>{for(const ms of [16,33]){const w=rig();w.player={x:5,y:5};const near=w.add({kind:'impact',life:9,x:5.6,y:5.2}),far=w.add({kind:'impact',life:9,x:12,y:5});w.draw(ms);
 for(let i=0;i<8;i++)w.add({kind:'impact',life:9,x:12+i,y:9});let a;for(let k=2;k<16;k++)a=w.draw(ms*k);
 assert(Math.abs((a[near.id]||0)-.68)<1e-6,`${ms}ms 발밑 `+a[near.id]);assert(Math.abs((a[far.id]||0)-.2)<1e-6,`${ms}ms 먼 것 `+a[far.id]);assert.equal(near.simple,false,'발밑은 접촉 그림까지');assert(w.levels.medium<=4,'중간 세기 '+w.levels.medium);}});
ok('발밑에 여섯이 겹쳐도 또렷한 것은 둘까지라 영웅을 덮지 않는다',()=>{const w=rig();w.player={x:5,y:5};for(let i=0;i<6;i++)w.add({kind:'impact',life:9,x:5+i*.1,y:5});for(let i=0;i<5;i++)w.add({kind:'impact',life:9,x:12+i,y:9});let a;for(let k=1;k<16;k++)a=w.draw(33*k);
 const near=w.list.slice(0,6).map(e=>a[e.id]||0);assert(near.filter(v=>v>.6).length<=2,near.join());assert(near.every(v=>v>=.199),near.join());});
ok('먼 타격이 아무리 많아도 옅게 남기는 것은 느린 기기에서 여섯까지다',()=>{const w=rig();w.player={x:5,y:5};for(let i=0;i<30;i++)w.add({kind:'impact',life:9,x:12+i,y:9});let a;for(let k=1;k<16;k++)a=w.draw(33*k);assert.equal(Object.values(a).filter(v=>v>0).length,3+6);});
ok('같은 장면을 두 번 그려도 세기가 같다',()=>{const w=rig();for(let i=0;i<6;i++)w.add({kind:'impact',life:9});w.draw(16);for(let i=0;i<4;i++)gather(w);const a=w.draw(32),b=w.draw(32);assert.deepEqual(b,a);});
ok('느린 장면(50ms)에서도 0.2초 안에 정한 세기에 닿는다',()=>{const w=rig();for(let i=0;i<8;i++)w.add({kind:'impact',life:9});w.draw(50);for(let i=0;i<5;i++)gather(w);let a;for(let k=2;k<6;k++)a=w.draw(50*k);
 for(const e of w.list)assert(Math.abs((a[e.id]||0)-e.accent)<1e-6,`${e.kind} ${a[e.id]} ≠ ${e.accent}`);});

// ── 소리
const S=read('boss-scenes-r2951.js'),M=read('sfx-mix-r993.js'),I=read('index.html');
const calls=[];const sw={settings:{sound:true,volume:1},soundProfiles:{},sound:k=>{calls.push(k);return Promise.resolve();}};
vm.runInNewContext(part(S,'const cues713=','// ── 띠와 조각')+'Object.assign(this,{thump,chime,clank,noise,rumble,splash,whoosh});',sw);
const mix={window:{}};vm.runInNewContext(part(M,'const SPEC=[','const targets=')+'this.category=category;',mix);
const gapOf=(()=>{const x=I.match(/minGap=(baseKind==='enemyHit'\?.*?:\.38);/);assert(x,'minGap');return k=>vm.runInNewContext(x[1],{baseKind:k,kind:k,finite:(a,b)=>Number.isFinite(a)?a:b,HEROES:{},player:null});})();
const play=(n,...a)=>{calls.length=0;sw[n](...a);return calls[0];};
ok('작게 부른 연출 소리는 크게 부른 것보다 4dB 넘게 작다',()=>{for(const [n,s,l] of [['thump',[.3],[1.2]],['clank',[.4],[1.4]],['noise',[.06],[.34]],['rumble',[.4],[1.2]],['splash',[.4],[1.5]],['whoosh',[.4],[1.3]],['chime',[0,.3],[0,1]]]){
 const a=mix.category(play(n,...s)),b=mix.category(play(n,...l));assert(a&&b,n+' 종류 없음');assert(a.target<=b.target-4,`${n} 작게 ${a.target} / 크게 ${b.target}`);}});
ok('작은 연출 소리는 다른 소리를 눌러 낮추지 않는다',()=>{const c=mix.category(play('thump',.3));assert.notEqual(c.cls,'impact');});
ok('모든 연출 소리 종류에 파일이 있고 실제로 있다',()=>{for(const n of ['thump','chime','clank','noise','rumble','splash','whoosh'])for(const v of [.05,1.2]){const k=n==='chime'?play(n,0,v):play(n,v),r=sw.soundProfiles[k];assert(r?.length>=2,k);for(const q of r)assert(fs.existsSync(path.join(__dirname,'../../runtime-text',q.path)),q.path);}});
ok('0 이나 음소거면 소리를 부르지 않는다',()=>{calls.length=0;sw.thump(0);assert.equal(calls.length,0);sw.settings.sound=false;sw.thump(1);assert.equal(calls.length,0);sw.settings.sound=true;});
ok('0.24초 간격으로 잇달아 꽂히는 공격도 매번 소리가 난다',()=>{for(const n of ['thump','clank','whoosh']){const k=play(n,1.2);assert(gapOf(k)<=.2,k+' 최소 간격 '+gapOf(k));assert(gapOf(k)>=.08,'겹침 막기 '+gapOf(k));}});
ok('원래 소리들의 최소 간격은 그대로다',()=>{assert.equal(gapOf('attack'),.2);assert.equal(gapOf('hurt'),.3);assert.equal(gapOf('boss'),.38);assert.equal(gapOf('swHeal'),.85);});
// ── 타격 멈칫: 진짜 맞았을 때만, 그런데 손에서 쏘는 영웅은 놓는 순간의 멈칫을 잃지 않게
const H=read('hit-impact-r1553.js'),R=read('hero-motion-r1600.js');
const hit=(hero,h)=>{const w={installed:true,prefs:{on:true},solo:()=>true,room:{},player:{hero},HEROES:{[hero]:h},G:(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}}};
 vm.runInNewContext(part(H,'const contacts=new WeakMap();','let usual=0;')+'Object.assign(this,{landed,contacts});',w);return w;};
ok('근접 영웅은 맞혔을 때만 멈칫한다',()=>{const w=hit('neon',{melee:true,type:'chain'}),s={hero:'neon',at:1,hitAt:1.16};assert.equal(w.landed(s),false);w.contacts.set(w.room,{...s});assert.equal(w.landed(s),true);assert.equal(w.landed({...s,at:2}),false);
 const b=hit('hwando',{type:'blade'});assert.equal(b.landed(s),false);});
ok('탄을 쏘는 영웅(윤서하·미카엘라)은 놓는 순간에 적중을 알 수 없으므로 예전 규칙에 맡긴다',()=>{for(const [k,t] of [['seoha','precision'],['michaela','light']]){const w=hit(k,{type:t}),v=w.landed({hero:k,at:1,hitAt:1.16});assert(v==null,k+' → '+v);}});
ok('무기 끝을 미리 재는 셈도 몸과 같은 멈칫을 쓴다(헛친 획에는 0)',()=>{const src=R.match(/const landing=.*\n/)[0];for(const [contact,want] of [[false,0],[true,.05],[null,.05]]){
 const sw={at:1,hitAt:1.2,target:{}},w={HOLD:.05,fin:Number.isFinite,clock:()=>1,snapshot:()=>({swing:sw,contact})};vm.runInNewContext(src+'this.landing=landing;',w);
 assert.equal(w.landing({M:{attack:{at:1}},look:{rig:{}}},{}),want,'적중 '+contact);}});
console.log(bad?`FAIL ${bad}`:'PASS SW713 review');process.exitCode=bad?1:0;
