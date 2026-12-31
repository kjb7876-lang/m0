/* R4433 천사의 가면(ep1a11): 초천사의 웃는 가면과 루시퍼를 한꺼번에가 아니라 차례로. 가면이 깨지고 그 마지막 장면이 끝난 뒤 가면 벗은 루시퍼가 나온다.
 * 진짜 엔진(빌드한 site)으로 보스 구역에 걸어 들어간 뒤를 본다. 문·저장·끝맺음은 그대로여야 한다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{
 const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',W='window.__STORYWORLD_WORLD_COMBAT_R78__';run(SC+'.set(true)');
 const enter=async zone=>{await G.go(zone);G.skip();run(`(()=>{auto=false;guide=false;window.__b=room.enemies.filter(e=>e.boss||e.midboss).sort((a,b)=>(a.boss?1:0)-(b.boss?1:0));window.__act=()=>window.__b.filter(e=>e.spawnState==='active'&&e.hp>0).map(e=>e.name);window.__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});})()`);};
 const ph=()=>run(W+'.state(room)?.phase'),mode=()=>run(SC+'.inspect().mode'),act=()=>[...run('window.__act()')],god=()=>run('player.hp=maxHP()'),kill=s=>run(`(()=>{for(const e of [...room.enemies])if(e.hp>0&&(${s})){e.hp=0;killEnemy(e);}})()`);
 const door=async()=>{for(let i=0;i<30&&ph()!=='boss';i++){kill('!e.boss&&!e.midboss');run(`(()=>{const d=room.exploration.worldR74.doors.find(d=>d.id===room.exploration.bossDoorId||d.id==='door-0');player.x=d.x+(d.axis==='y'?.5:1.2);player.y=d.y+(d.axis==='y'?1.2:.5);player.nav=[];route=[];interact();})()`);G.skip();await G.step(.4,god);}};
 const seat=()=>run('(()=>{const b=window.__b[0];player.x=b.x-1.8;player.y=b.y+1.2;player.nav=[];route=[];})()');
 await enter('ep1a11');const names=[...run('window.__b.map(e=>e.name)')];T(names.length===2&&/웃는 가면/.test(names[0])&&/루시퍼/.test(names[1]),'보스 구역의 둘 '+names);
 await door();T(ph()==='boss','문 앞 이야기 뒤 보스 구역 '+ph());seat();let both=0,first=null,n=0;
 await G.step(8,()=>{god();const a=act();n+=a.length>0;if(a.length>1)both++;if(a.length&&!first)first=a.join();});
 T(first==='초천사의 웃는 가면'&&both===0&&n>30,'먼저 웃는 가면 혼자 나옴 '+first+' / 둘이 함께 있던 장면 '+both);
 T(mode()!=='sleep'&&run(SC+'.owns(window.__b[0])')===true,'무대가 가면을 쥠 '+mode());
 const sv=run(`(()=>{const s=serializeSave(),R=s.rooms['STORY:ep1a11'];return R.enemies.filter(e=>window.__b.some(b=>b.id===e.id)).map(e=>e.hp>0)})()`);T([...sv].join()==='true,true','저장본에 둘 다 살아 있음 '+[...sv]);
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 kill('e===window.__b[0]');T(ph()==='boss','가면이 깨져도 아직 끝나지 않음 '+ph());
 let gap=0,at=null;await G.step(14,()=>{god();if(at===null){gap+=1/30;if(act().some(v=>/루시퍼/.test(v)))at=1;}});
 T(at!==null&&act().length===1&&/루시퍼/.test(act()[0]),'가면의 마지막 장면 뒤에 루시퍼가 나옴 '+act());T(gap>=2&&gap<=9,'사이는 2~9초 '+gap.toFixed(1));
 T(run(SC+'.owns(window.__b[1])')===true&&['intro','fight'].includes(mode()),'무대가 루시퍼를 쥠 '+mode());T(ph()==='boss','루시퍼가 서 있는 동안 문은 닫힘 '+ph());
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 kill('e===window.__b[1]');for(let i=0;i<16&&ph()==='boss';i++)await G.step(1,god);T(['exit','exitStory','done'].includes(ph()),'둘 다 쓰러지면 다음 구역 문이 열림 '+ph());
 /* 회귀: 차례 표에 없는 지역은 예전처럼 한 번에 */
 await enter('ep1a10');await door();const seat2=()=>run('(()=>{const b=window.__b[0];player.x=b.x-1.8;player.y=b.y+1.2;player.nav=[];route=[];})()');seat2();await G.step(5,god);
 T(act().length===run('window.__b.length'),'다른 지역(ep1a10)은 그대로 한 번에 '+act());
 T(run('JSON.stringify(window.__errs||[])')==='[]','오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
