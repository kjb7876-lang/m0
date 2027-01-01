'use strict';
/* R4455 호텔 화재(ep1b07)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs. 닿는 거리는 새 몸을 받기 전 어림값.
 *  호텔 화염기사 = 달아오름: 칠 때마다 칼이 달아 세지고 느려진다. 넷이면 칼을 바닥에 꽂고 식힌다. 그동안 넉넉히 베면 그대로 식고, 모자라면 곁에서 터진다(물러서면 안 맞음). 받아치면 식는다.
 *  분노의 귀 = 변신: 몇 번 치면 국면마다 다른 짐승을 내보낸다(곰 → 늑대 떼 → 용의 숨). 짐승이 빠져나간 뒤에는 사람으로 돌아와 빈다. 정본 "분노의 귀는 불길 속에서 곰과 늑대, 용의 형상으로 변했다"
 * 쓰는 법: node r4455-cpu-check.cjs [mb|boss] */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__',N='window.__STORYWORLD_SCENE_ATTACKS_R3050__';
const cutter=run=>v=>run(`(()=>{const e=window.__e;e.hp=e.maxHp*.9;const h=e.hp;hitEnemy(e,${v},{});return h-e.hp})()`);
const MB={zone:'ep1b07',id:'mb-ep1b07',keep:'호텔 화재 장면 공격',tips:{chop:2.27,sweep:1.87,twin:[2.09,2.22],crush:1.81},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),cut=cutter(run),fire=()=>run(SC+".kit.strands.filter(q=>q.kind==='r4455-heat').length"),dist=()=>run('Math.hypot(window.__e.x-player.x,window.__e.y-player.y)');T(st().trait==='temper','고유 특성 달아오름 '+st().trait);
 const wait=async(sec,f)=>play(sec,()=>{hold();return !f();}),put=d=>run(`(()=>{const e=window.__e;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=e.x+Math.cos(a)*${d},y=e.y+Math.sin(a)*${d};if(!blocked(x,y,.3)){player.x=x;player.y=y;player.nav=[];route=[];return;}}})()`);
 /* 달아오르는 차례와 세기 */const rows={};let seen=[];await wait(40,()=>{const s=st();if(!s.planted&&!s.flaring&&!seen.includes(s.hot)){seen.push(s.hot);}const a=run('window.__e.attack?.r4093?JSON.stringify([window.__e.attack.id,window.__e.attack.r4093.recovery,window.__e.attack.r4093.move]):""');if(a){const q=JSON.parse(a);(rows[q[2]]??={})[s.hot]=q[1];}return s.planted;});
 T(st().planted&&seen.join()==='0,1,2,3','칠 때마다 하나씩 달아오르고 넷이면 칼을 꽂음 '+seen);T(fire()===4,'등 뒤에 달아오른 만큼 불꽃 '+fire());
 /* 꽂은 동안 */let sec=0,strike=0,open=true,flare=0,tooth=0;put(1.3);run('window.__hurts=[]');await G.step(8,()=>{hold();run('player.hp=maxHP();player.invincible=0;player.guard=false');const s=st();if(s.planted){sec+=1/30;if(run('!!window.__e.attack'))strike++;if(!run(D+'.inspect().open'))open=false;return true;}if(s.flaring){flare+=1/30;return true;}return false;});
 const blast=()=>run("window.__hurts.filter(q=>q[2]==='r4455-blast'&&q[1]>0).length");T(sec>=1.6&&sec<=2.6&&open&&strike===0,'식히는 동안 오래 비고 치지 않음 '+sec.toFixed(2)+' '+open+' '+strike);T(flare>=.55&&flare<=1.1,'터지기 전에 달아오르는 때가 보임 '+flare.toFixed(2));T(blast()===1,'안 베고 곁에 서 있으면 터져서 맞음 '+blast());T(st().hot===0&&fire()===0,'터지면 식음 '+st().hot+' '+fire());
 /* 물러서면 안 맞는다 */await wait(40,()=>st().planted);await G.step(8,()=>{hold();put(3);run('player.hp=maxHP();player.invincible=0');const s=st();if(s.planted)run('window.__hurts=[]');return s.planted||s.flaring;});T(blast()===0&&st().hot===0,'물러서면 안 맞음 '+blast());
 /* 넉넉히 베면 안 터진다 */await wait(40,()=>st().planted);const b0=st().blasts||0;let n=0;run('window.__hurts=[]');await G.step(8,()=>{put(1.3);run('player.hp=maxHP();player.invincible=0');const s=st();if(s.planted&&n<3)n++,cut(run('window.__e.maxHp')*.012);return s.planted||s.flaring;});T((st().blasts||0)===b0&&blast()===0&&st().cooled>=1,'식을 만큼 베면 터지지 않음 '+n);
 /* 받아치기 */await wait(20,()=>st().hot>=2);let par=null;await play(40,()=>{hold();run(`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`);if(run(D+'.inspect().stagger')>.8){par=st();return false;}return true;});run('player.guard=false');T(par&&par.hot===0,'받아치면 식음 '+(par&&par.hot));
 T(st().errors===0,'오류 없음 '+st().lastError);}};
const BOSS={zone:'ep1b07',id:'b07-boss',keep:'호텔 화재 장면 공격',tips:{chop:2.41,sweep:1.87,twin:[2.37,2.38],crush:2.3},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),NAMES=['덮치는 곰','달려드는 늑대','용의 숨'],hpOf=[.97,.55,.2];T(st().trait==='shift','고유 특성 변신 '+st().trait);
 const look=()=>run(SC+".kit.things.filter(q=>q.kind==='beast').length"),stage=()=>run(SC+'.kit.S.stage'),now=()=>{const s=run(`(()=>{const A=${N}.kit.now();return A&&A.e===window.__e?JSON.stringify({name:A.name,t:A.t,at:Math.min(...A.hits.map(h=>h.t)),to:Math.max(...A.hits.map(h=>h.t)),n:A.hits.length}):''})()`);return s?JSON.parse(s):null;};
 /* 짐승 하나를 보는 틀: spot(t) 이 영웅 자리를 정한다 */
 const cast=async(name,hp,spot)=>{let on=null,out={hit:0,tell:0,n:0,strike:0,open:0,dur:0},tail=0;run('window.__hurts=[]');await G.step(80,()=>{run(`window.__e.hp=window.__e.maxHp*${hp};player.hp=maxHP();player.invincible=0;player.guard=false`);const A=now();
   if(A&&A.name===name){if(!on){on=name;out.tell=A.at;out.n=A.n;run('window.__hurts=[]');}spot(A.t,A);if(A.t<A.to){if(run('!!window.__e.attack'))out.strike++;}if(run(D+'.inspect().open'))out.open+=1/30;return true;}
   if(on){out.hit=Math.max(out.hit,run("window.__hurts.filter(q=>q[2]==='r3050-scene'&&q[1]>0).length"));if(run(D+'.inspect().open'))out.open+=1/30;else if(out.open>0||++tail>40)return false;return true;}
   run(`(()=>{const e=window.__e,d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2)window.__toward(d,.08)})()`);return true;});return on?out:null;};
 const at=(a,d)=>run(`(()=>{const e=window.__e;for(const f of [0,.2,-.2,.4,-.4,.7,-.7,1,-1]){const a=${a}+f,x=e.x+Math.cos(a)*${d},y=e.y+Math.sin(a)*${d};if(!blocked(x,y,.3)){player.x=x;player.y=y;player.nav=[];route=[];return;}}})()`),K=Math.PI/4,still=d=>()=>at(K,d);
 /* 앞의 공통 검사가 둘째 국면까지 올려 놓았으므로 여기서는 늑대와 용만. 첫 국면의 곰은 처음부터 걸어 들어가는 r4455-turn 이 본다 */const res=[];for(let i=1;i<3;i++){run(`window.__e.hp=window.__e.maxHp*${hpOf[i]}`);await G.step(9,()=>{run(`window.__e.hp=window.__e.maxHp*${hpOf[i]};player.hp=maxHP()`);return stage()!==i||i>0&&run('!!window.__e.attack');});const beasts=look(),q=await cast(NAMES[i],hpOf[i],still(2.8));res.push(q);T(stage()===i&&q,`국면 ${i+1} 은 ${NAMES[i]} `+JSON.stringify(q)+' 짐승 '+beasts);if(!q)continue;
  T(q.hit>=1,NAMES[i]+': 가만히 서 있으면 맞음 '+q.hit);T(q.tell>=.9&&q.tell<=1.6,NAMES[i]+': 예고가 보임 '+q.tell.toFixed(2));T(q.strike===0,NAMES[i]+': 그동안 그는 치지 않음');T(q.open>=1.4,NAMES[i]+': 짐승이 빠져나간 뒤 오래 빔 '+q.open.toFixed(2));}
 T(res[0]&&res[0].n===4&&res[1]?.n===9,'늑대 넷, 불줄기 아홉 걸음 '+res.map(q=>q&&q.n));
 const close=await cast('용의 숨',.2,still(1.25));T(close&&close.hit===0,'용의 숨은 목 밑으로 파고들면 안 맞음 '+(close&&close.hit));
 T(st().errors===0&&run(N+'.inspect().stats.errors')===0,'오류 없음 '+st().lastError+' '+run(N+'.inspect().lastError'));}};
require('../r4097/duel-check.cjs')(process.argv[2]==='mb'?MB:BOSS);
