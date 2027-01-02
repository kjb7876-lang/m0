'use strict';
/* R4452 보스전이 너무 빨리 끝나 둘째 국면을 못 보던 것(사용자 1-1 06:24Z "플레이타임시간을 조금더 늘리고 최소 2페이즈화"). 체력은 그대로 두고, 아주 센 영웅이 몇 초 만에 깎아 버릴 때만 얕게 베인다.
 *  하드처럼 원래 오래 걸리는 싸움과 천천히 베는 사람은 한 치도 안 바뀐다. 진짜 엔진, 그림 검증은 아니다. */
const{openGame}=require('../r1672/real-engine.cjs');let pass=0,bad=0;const T=(v,n)=>{v?pass++:bad++;console.log(v?'✓':'✗',n);};
const SC='window.__STORYWORLD_BOSS_SCENES_R2951__',D='window.__STORYWORLD_BOSS_DUEL_R4093__';
const open=async(zone,id,df='normal')=>{const G=await openGame({seed:7,cheat:true}),run=G.run;run(SC+'.set(true)');await G.go(zone);G.skip();run(`(()=>{room.difficultyR63='${df}';auto=false;guide=false;const e=room.enemies.find(e=>e.nativeId==='${id}'||e.id==='${id}');window.__e=e;room.enemies=[e];e.spawnState='active';e.hp=e.maxHp;room.engaged=true;player.x=e.x+1.6;player.y=e.y+1;player.nav=[];route=[];})()`);
 for(let i=0;i<14&&run(SC+'.inspect().mode')!=='fight';i++)await G.step(1,()=>run('player.hp=maxHP();__e.hp=__e.maxHp'));return{G,run};};
/* 초마다 최대 체력의 rate 만큼 세게 벤다(빈틈 밖 배수·난이도 배수는 게임이 건다). 몇 초에 쓰러지나, 국면마다 몇 초 */
const fell=async(zone,id,rate,df,cap=90)=>{const{G,run}=await open(zone,id,df);if(run(SC+'.inspect().mode')!=='fight')throw Error('싸움이 안 열림 '+zone+' '+run(SC+'.inspect().mode'));const t0=run('time'),at=[0,0,0];let n=0;await G.step(cap,()=>{run('player.hp=maxHP();player.guard=false;(()=>{const e=__e,d=Math.hypot(e.x-player.x,e.y-player.y);if(d>2){player.x+=(e.x-player.x)/d*.1;player.y+=(e.y-player.y)/d*.1;}})()');if(++n%9===0)run(`hitEnemy(__e,__e.maxHp*${rate*.3},{})`);at[Math.min(2,run(SC+'.inspect().stage'))]+=1/30;return run('__e.hp>0');});return{t:run('time')-t0,at,hp:run('__e.hp/__e.maxHp'),guard:run(D+'.inspect().stats.paced')||0};};
(async()=>{try{const W=process.argv[2];
 if(!W||W==='boss'){const a=await fell('ep1b05','b05-boss',.5);T(a.hp<=0&&a.t>=18&&a.t<=34,'아주 센 영웅도 이야기 끝 보스를 18초 안에는 못 쓰러뜨림 '+a.t.toFixed(1));T(a.at[0]>=5&&a.at[1]>=5,'첫째와 둘째 국면을 5초 넘게 봄 '+a.at.map(v=>v.toFixed(1)));}
 if(!W||W==='mid'){const a=await fell('ep1b05','mb-ep1b05',.5);T(a.hp<=0&&a.t>=11&&a.t<=24,'앞 보스는 11초 넘게 '+a.t.toFixed(1));T(a.at[1]>=3,'앞 보스도 둘째 국면을 봄 '+a.at.map(v=>v.toFixed(1)));}
 if(!W||W==='easy'){const a=await fell('ep1b05','b05-boss',.5,'easy');T(a.hp<=0&&a.t>=13&&a.t<=26,'쉬움은 조금 짧게 13초 넘게 '+a.t.toFixed(1));}
 if(!W||W==='slow'){const a=await fell('ep1b05','b05-boss',.05,'normal',55);T(a.guard===0,'천천히 베는 사람에게는 아무 일도 없음 '+a.guard+' / '+a.t.toFixed(1)+'초에 남은 '+a.hp.toFixed(2));}
}catch(e){T(false,'오류 '+String(e.stack||e).slice(0,500));}console.log(pass+'/'+(pass+bad));process.exit(bad?1:0);})();
