/* R4117 1408호 병원의 두 보스(백의 안정화 감독·병원 심부의 집도의)를 한꺼번에가 아니라 차례로: 감독이 쓰러지고 그 마지막 장면이 끝난 뒤에 집도의가 나온다.
 * 진짜 엔진(빌드한 site)으로 보스방에 걸어 들어간 뒤를 본다. 문·저장·끝맺음은 그대로여야 한다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{
 const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',MZ='window.__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__';run(SC+'.set(true)');await G.go('ep1a08');G.skip();
 run(`(()=>{auto=false;guide=false;window.__b=room.enemies.filter(e=>(e.boss||e.midboss)&&!e.mazeEliteR2);window.__all=[...room.enemies];window.__act=()=>window.__b.filter(e=>e.spawnState==='active'&&e.hp>0).map(e=>e.name);window.__enter=()=>{const g=window.__STORYWORLD_HOSPITAL_ROOM_GEOMETRY__?.()||null,b=window.__b[0];player.x=b.x+1.6;player.y=b.y+1.6;player.nav=[];route=[];};})()`);
 const names=run('window.__b.map(e=>e.name)');T(names.length===2&&/감독/.test(names[0])&&/집도의/.test(names[1]),'보스방의 둘 '+[...names]);
 const ph=()=>run(MZ+'.inspect().state.phase'),mode=()=>run(SC+'.inspect().mode'),act=()=>[...run('window.__act()')];
 /* 미로를 사람이 지나는 차례 그대로: 합류점 → 집결 → 모두 쓰러뜨림 → 문 앞 이야기 → 보스방 */
const M='window.__STORYWORLD_HOSPITAL_MAZE_LAYOUT__',god=()=>run('player.hp=maxHP()'),kill=s=>run(`(()=>{for(const e of [...room.enemies])if(e.hp>0&&(${s})){e.hp=0;killEnemy(e);}})()`);
 run(`player.x=${M}.merge.x;player.y=${M}.merge.y;player.nav=[];route=[]`);await G.step(.2,god);T(ph()==='rally','합류점에서 집결 '+ph());
 kill('!e.boss&&!e.midboss');await G.step(.2,god);T(ph()==='door','집결을 쓰러뜨리면 문 앞 '+ph());
 run(`window.__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});player.x=20;player.y=21.5;player.nav=[];interact()`);for(let i=0;i<20&&ph()!=='boss';i++){G.skip();await G.step(.1,god);}T(ph()==='boss','문 앞 이야기 뒤 보스방 '+ph());
 const seat=()=>run(`(()=>{player.x=20;player.y=15;player.nav=[];route=[];})()`);seat();let both=0,first=null,n=0;
 await G.step(8,()=>{god();const a=act();n+=a.length>0;if(a.length>1)both++;if(a.length&&!first)first=a.join();});
 T(first==='백의 안정화 감독'&&both===0&&n>30,'먼저 감독 혼자 나옴 '+first+' / 둘이 함께 있던 장면 '+both);
 T(run(SC+'.inspect().mode')!=='sleep'&&run(SC+'.owns(window.__b[0])'),'무대가 감독을 쥠 '+mode());
 /* 저장: 싸우는 중에 저장하면 집도의는 살아서 아직 숨은 채로 남는다 */
 const sv=run(`(()=>{const s=serializeSave(),R=s.rooms['STORY:ep1a08'];return R.enemies.filter(e=>window.__b.some(b=>b.id===e.id)).map(e=>[e.id===window.__b[1].id,e.hp>0]).flat()})()`);T([...sv].join()==='false,true,true,true','저장본에 둘 다 살아 있음 '+[...sv]);
 for(let i=0;i<10&&mode()!=='fight';i++){seat();await G.step(1,god);}
 kill('e===window.__b[0]');T(ph()==='boss','감독이 쓰러져도 아직 끝나지 않음 '+ph());
 let gap=0,at=null,early=0;await G.step(14,()=>{god();if(at===null){gap+=1/30;if(act().includes('병원 심부의 집도의')){at=run('time');if(mode()==='dead'&&!run(SC+'.inspect().done'))early=1;}}});
 T(at!==null&&act().join()==='병원 심부의 집도의','감독의 마지막 장면 뒤에 집도의가 나옴 '+act());T(gap>=2&&gap<=9,'사이는 2~9초 '+gap.toFixed(1));
 T(run(SC+'.owns(window.__b[1])')===true&&['intro','fight'].includes(mode()),'무대가 집도의를 쥠 '+mode()+' '+run(SC+'.owns(window.__b[1])'));T(ph()==='boss','집도의가 서 있는 동안 문은 닫힘 '+ph());
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 kill('e===window.__b[1]');for(let i=0;i<14&&ph()==='boss';i++)await G.step(1,god);T(ph()==='exit','둘 다 쓰러지면 주사실 문이 열림 '+ph());
 T(run('JSON.stringify(window.__errs||[])')==='[]','오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
