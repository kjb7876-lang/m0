'use strict';
/* R4453 맘몬의 금고(ep1b06)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs. 닿는 거리는 새 몸을 받기 전 어림값.
 *  장부감시자 = 거둠: 맞힐 때마다 금화를 거두어 방패에 붙이고(셋까지) 그만큼 얕게 베인다. 빈틈에 베면 하나씩, 받아치면 모두 쏟아진다.
 *  맘몬 = 속임 동전: 왼쪽과 오른쪽에 동전 길을 띄워 고르게 하지만 둘 다 쏟아진다. 안전한 곳은 그의 바로 앞이고, 거기서 버티면 그가 빈다. 정본 "어느 쪽이든 고를 수 있는 듯했지만, 결과는 언제나 그에게 유리하도록"·"수백 개의 동전이 모두 같은 뒷면".
 * 쓰는 법: node r4453-cpu-check.cjs [mb|boss] */
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__',SC='window.__STORYWORLD_BOSS_SCENES_R2951__',N='window.__STORYWORLD_SCENE_ATTACKS_R3050__';
const MB={zone:'ep1b06',id:'mb-ep1b06',keep:'금고 장면 공격',tips:{chop:1.97,sweep:2.25,twin:[2.42,2.05],crush:2.44},extra:async({run,play,T})=>{
 T(/장부감시자/.test(run('window.__e.name')),'장부감시자로 잰 것 '+run('window.__e.name'));const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),coins=()=>run(SC+".kit.things.filter(q=>q.kind==='r4453-toll').length");T(st().trait==='toll','고유 특성 거둠 '+st().trait);
 const cut=(v=40)=>run(`(()=>{const e=window.__e;e.hp=e.maxHp*.9;const h=e.hp;hitEnemy(e,${v},{});return h-e.hp})()`);
 /* 모두 비워 두고 빈 방패의 얕은 정도를 잰다 */run(R+'.live().v.n=0');let base=0;await play(8,()=>{hold();if(st().toll===0&&run('(()=>{const a=window.__e.attack;return !!a?.r4093&&a.elapsed>.2&&a.elapsed<.5})()'))base=cut();return !base;});
 let most=0,tied=true;await play(45,()=>{hold();const s=st();most=Math.max(most,s.toll);return s.toll<3;});await play(.5,()=>{hold();return true;});tied=coins()===st().toll;
 T(most===3,'맞을 때마다 금화를 거두어 셋까지 '+most);T(tied,'거둔 만큼 방패에 금화가 보임 '+coins()+'/'+st().toll);
 let full=0;await play(12,()=>{hold();if(st().toll===3&&run('(()=>{const a=window.__e.attack;return !!a?.r4093&&a.elapsed>.2&&a.elapsed<.5})()'))full=cut();return !full;});T(base>0&&full>0&&full/base>.3&&full/base<.6,'금화 셋을 두르면 빈틈 밖에서 더 얕음 '+(full/base).toFixed(2));
 /* 빈틈에 세게 베면 하나 떨어진다 */let was=st().toll,low=was;await play(12,()=>{hold();if(run(D+'.inspect().open')){cut(run('window.__e.maxHp')*.04);low=st().toll;return false;}return true;});T(low===was-1,'빈틈에 베면 하나가 떨어짐 '+was+'→'+low);
 let par=null;await play(40,()=>{hold();run(`(()=>{const a=window.__e.attack;player.guard=false;if(a?.r4093&&!a.committed){const l=a.castWindup150-a.elapsed;if(l<.1&&l>0){player.guard=true;player.parry=.25;}}})()`);if(run(D+'.inspect().stagger')>.8){par=st().toll;return false;}return true;});run('player.guard=false');T(par===0,'받아치면 모두 쏟아짐 '+par);
 T(st().errors===0,'오류 없음 '+st().lastError);}};
const BOSS={zone:'ep1b06',id:'b06-boss',keep:'금고 장면 공격',tips:{chop:2.21,sweep:2.42,twin:[2.25,2.44],crush:2.18},extra:async({run,play,T,G})=>{
 const st=()=>JSON.parse(run(`JSON.stringify(${R}.inspect())`)),hold=()=>run('window.__e.hp=window.__e.maxHp*.97'),NAME='어느 쪽이든 그의 것',kit=f=>run(`(()=>{const A=${N}.kit.now();return A?.name==='${NAME}'?(${f})(A):null})()`);T(st().trait==='bait','고유 특성 속임 동전 '+st().trait);
 /* 한 번의 속임수를 보는 틀: 영웅을 보스에서 [a 각, d 칸]에 세워 두고 시작부터 끝까지 */
 const cast=async(off,d)=>{let on=false,hurt0=0,base=null,out={t:0,hit:0,left:0,right:0,back:true,move:0,strike:0,open:0,tell:0};run('window.__hurts=[]');
  await G.step(60,()=>{hold();run('player.hp=maxHP();player.invincible=0');const A=kit('A=>({t:A.t,at:Math.min(...A.hits.map(h=>h.t)),x:A.e.x,y:A.e.y})');
   if(!on&&!A){run(`(()=>{const e=window.__e,d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2)window.__toward(d,.08)})()`);return true;}
   if(A){if(!on){on=true;base=[A.x,A.y];out.tell=A.at;run('window.__hurts=[]');}out.t=A.t;const p=run(`(()=>{const e=window.__e;for(const f of [0,.25,-.25,.5,-.5,.8,-.8]){const a=${off}+f,x=e.x+Math.cos(a)*${d},y=e.y+Math.sin(a)*${d};if(!blocked(x,y,.3)){player.x=x;player.y=y;player.nav=[];route=[];return true;}}return false})()`);if(!p)out.noroom=true;
    if(A.t<=A.at+.08){/* 동전이 바닥에 닿을 때까지 */out.move=Math.max(out.move,Math.hypot(A.x-base[0],A.y-base[1]));if(run('!!window.__e.attack'))out.strike++;}if(run(D+'.inspect().open'))out.open+=1/30;if(A.t>.6&&A.t<A.at-.3){const S=JSON.parse(run(`(()=>{const e=window.__e,C=${SC}.kit.S.D.C,L=${SC}.kit.things.filter(q=>q.kind==='r4453-bait');const s=q=>(q.x-e.x)-(q.y-e.y);return JSON.stringify([L.filter(q=>s(q)<-1).length,L.filter(q=>s(q)>1).length])})()`));out.left=Math.max(out.left,S[0]);out.right=Math.max(out.right,S[1]);}return true;}
   if(out.hit===0)out.hit=run('window.__hurts.filter(q=>q[2]==="r3050-scene"&&q[1]>0).length');/* 끝난 뒤 얼마나 비나 */if(run(D+'.inspect().open'))out.open+=1/30;else if(out.open>0||++hurt0>30)return false;return true;});
  out.hit=Math.max(out.hit,run('window.__hurts.filter(q=>q[2]==="r3050-scene"&&q[1]>0).length'));return on?out:null;};
 const L=await cast(Math.PI*.75,4.2),Rr=await cast(-Math.PI*.25,4.2),M=await cast(Math.PI*.25,1.5);console.log('  왼쪽',JSON.stringify(L),'\n  오른쪽',JSON.stringify(Rr),'\n  바로 앞',JSON.stringify(M));
 T(L&&Rr&&M,'몇 번 치면 동전을 띄움');T(L.tell>=1.3&&L.tell<=2.2,'예고가 1.3초 넘게 '+L.tell.toFixed(2));T([L,Rr,M].every(q=>q.left>=5&&q.right>=5),'왼쪽과 오른쪽에 동전 길이 뜸 '+L.left+' '+L.right);
 T(L.hit>=1,'왼쪽을 골라도 맞음 '+L.hit);T(Rr.hit>=1,'오른쪽을 골라도 맞음 '+Rr.hit);T(M.hit===0,'그의 바로 앞은 안 맞음 '+M.hit);T([L,Rr,M].every(q=>q.move<.3&&q.strike===0),'동전이 떨어지는 동안 제자리에서 치지 않음 '+[L,Rr,M].map(q=>q.move.toFixed(2)+'/'+q.strike));
 T(M.open>=1.2&&L.open<.3,'속지 않고 앞에서 버티면 그가 오래 빔 '+M.open.toFixed(2)+' / 속으면 '+L.open.toFixed(2));T(st().errors===0&&run(N+'.inspect().stats.errors')===0,'오류 없음 '+st().lastError+' '+run(N+'.inspect().lastError'));}};
require('../r4097/duel-check.cjs')(process.argv[2]==='mb'?MB:BOSS);
