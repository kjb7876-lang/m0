'use strict';
/* R4449 탐식의 주방(ep1b04)의 두 보스를 둘만의 싸움으로. 약속은 r4097/duel-check.cjs, 닿는 거리는 보스 동작 스레드가 게임 키로 잰 값(#2225·#2226).
 *  감독 = 메트로놈: 정해진 차례(내려치기·휘두르기·두 번 치기)를 같은 박으로 셋 치고, 넷째 박은 늘 비어 있다.
 *  베엘제붑 = 먹을수록 부푼다: 칠 때마다 하나씩 삼켜 커지고 느려지다가, 셋을 삼키면 토하고 홀쭉해져 오래 빈다.
 * 쓰는 법: node r4449-cpu-check.cjs mb|boss (없으면 둘을 차례로) */
const{spawnSync}=require('child_process'),W=process.argv[2];if(!W){let r=0;for(const k of['mb','boss'])r|=spawnSync(process.execPath,[__filename,k],{stdio:'inherit'}).status?1:0;process.exit(r);}
const D='window.__STORYWORLD_BOSS_DUEL_R4093__',R='window.__STORYWORLD_BOSS_TRAIT_R4448__';
/* 공격이 시작될 때마다 적는다 */const tape=(run,play,sec,hp=.97)=>{const L=[];let cur=null;return play(sec,()=>{run(`window.__e.hp=Math.max(window.__e.hp,window.__e.maxHp*${hp})`);const q=run(`(()=>{const a=window.__e.attack;return{t:time,id:a?.r4093?a.id:null,m:a?.r4093?.move,W:a?.castWindup150,rec:a?.r4093?.recovery,s:JSON.parse(JSON.stringify(${R}.inspect()))}})()`);if(q.id&&q.id!==cur)L.push(q);if(!q.id&&cur&&L.length)L.at(-1).end=q.t;/* 보스가 빈틈(R1640)으로 멈춘 것은 박이 끊긴 것: 그 뒤는 처음부터 다시 센다 */if(run('(window.__e.r1640Open||0)>time')&&L.length)L.at(-1).cut=true;cur=q.id;return true;}).then(()=>L);};
if(W==='mb')require('../r4097/duel-check.cjs')({zone:'ep1b04',id:'mb-ep1b04',keep:'부엌 장면 공격',tips:{chop:1.82,sweep:1.91,twin:[2.10,2.00],crush:2.07},extra:async({run,play,T})=>{
 T(/감독/.test(run('window.__e.name')),'감독으로 잰 것 '+run('window.__e.name'));const L=await tape(run,play,60);T(L.length&&L[0].s.trait==='metro','고유 특성 메트로놈 '+(L[0]&&L[0].s.trait));
 const S=L.map(q=>q.m).join(' ');console.log('  차례',S);const near=L.filter(q=>q.m!=='crush');let good=0,all=0;for(let i=0;i+2<L.length;i++)if(L[i].m==='chop'&&!L[i].cut&&!L[i+1].cut){all++;if(L[i+1].m==='sweep'&&L[i+2].m==='twin')good++;}T(all>=3&&good>=all-1,'늘 같은 차례: 내려치기, 휘두르기, 두 번 치기 '+good+'/'+all);
 const rest=L.slice(1).map((q,i)=>[L[i].m,+(q.t-(L[i].end??q.t)).toFixed(2),L[i].rec,L[i].cut]).filter(v=>!v[3]),beat=rest.filter(v=>v[0]==='chop'||v[0]==='sweep'),empty=rest.filter(v=>v[0]==='twin');T(beat.length>=4&&beat.every(v=>v[1]+v[2]<1.25),'첫째와 둘째 뒤는 짧게 이어짐 '+beat.map(v=>(v[1]+v[2]).toFixed(2)));T(empty.length>=2&&empty.every(v=>v[1]+v[2]>=2.3),'넷째 박은 늘 비어 있음 '+empty.map(v=>(v[1]+v[2]).toFixed(2)));
}});
else require('../r4097/duel-check.cjs')({zone:'ep1b04',id:'b04-boss',keep:'위장 장면 공격',tips:{chop:1.83,sweep:1.81,twin:[1.87,2.01],crush:2.38},extra:async({run,play,T})=>{
 T(/베엘제붑/.test(run('window.__e.name')),'베엘제붑으로 잰 것 '+run('window.__e.name'));let full=0,casts=0,sw=0,lazyHit=0,prev=0;const N='window.__STORYWORLD_SCENE_ATTACKS_R3050__';const c0=run(`${N}.inspect().stats.casts`);
 const L=[];let cur=null;await play(70,()=>{run('window.__e.hp=Math.max(window.__e.hp,window.__e.maxHp*.97)');const q=run(`(()=>{const a=window.__e.attack;return{t:time,id:a?.r4093?a.id:null,W:a?.r4093?.recovery,m:a?.r4093?.move,s:JSON.parse(JSON.stringify(${R}.inspect())),k:window.__STORYWORLD_BOSS_TRAIT_R4448__.swell?.(window.__e)||1}})()`);if(q.id&&q.id!==cur)L.push(q);cur=q.id;full=Math.max(full,q.s.fed||0);sw=Math.max(sw,q.k);if(q.s.thin>0&&q.id)lazyHit++;if(q.s.thin>0&&!prev)casts++;prev=q.s.thin>0;return true;});
 T(L.length&&L[0].s.trait==='feast','고유 특성 탐식 '+(L[0]&&L[0].s.trait));T(full===3,'셋까지 삼킴 '+full);T(sw>=1.15&&sw<=1.3,'삼킬수록 몸이 커짐 '+sw.toFixed(2));
 const W0=run(`JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(${D}.pure.BOSSES['b04-boss'].moves).map(([k,m])=>[k,m.recovery]))))`);const slow=f=>L.filter(q=>q.s.fed===f).map(q=>q.W-W0[q.m]);const a=slow(0),b=slow(2);T(a.length&&b.length&&a.every(v=>Math.abs(v)<.02)&&b.every(v=>v>.12),'부풀수록 굼떠져 친 뒤가 더 오래 빔(예고는 늘 같음) '+[a[0],b[0]].map(v=>v?.toFixed(2)));
 T(casts>=2&&run(`${N}.inspect().stats.casts`)-c0>=casts,'셋을 삼키면 토해 낸다(위장 장면 공격) '+casts+'번');T(lazyHit===0,'토한 뒤 홀쭉한 동안에는 치지 않음');
}});
