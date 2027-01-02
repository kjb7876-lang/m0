/* R4443 질투의 호텔(ep1b03): 금이 간 비교잔영과 레비아탄을 한꺼번에가 아니라 차례로. 약속은 r4433(천사의 가면)과 같다. 진짜 엔진(빌드한 site)으로 보스 구역에 걸어 들어간 뒤를 본다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{
 const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',W='window.__STORYWORLD_WORLD_COMBAT_R78__';run(SC+'.set(true)');
 const enter=async zone=>{await G.go(zone);G.skip();run(`(()=>{auto=false;guide=false;window.__b=room.enemies.filter(e=>e.boss||e.midboss).sort((a,b)=>(a.boss?1:0)-(b.boss?1:0));window.__act=()=>window.__b.filter(e=>e.spawnState==='active'&&e.hp>0).map(e=>e.name);window.__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});})()`);};
 const ph=()=>run(W+'.state(room)?.phase'),mode=()=>run(SC+'.inspect().mode'),act=()=>[...run('window.__act()')],god=()=>run('player.hp=maxHP()'),kill=s=>run(`(()=>{for(const e of [...room.enemies])if(e.hp>0&&(${s})){e.hp=0;killEnemy(e);}})()`);
 const door=async()=>{for(let i=0;i<30&&ph()!=='boss';i++){kill('!e.boss&&!e.midboss');run(`(()=>{const d=room.exploration.worldR74.doors.find(d=>d.id===room.exploration.bossDoorId||d.id==='door-0');player.x=d.x+(d.axis==='y'?.5:1.2);player.y=d.y+(d.axis==='y'?1.2:.5);player.nav=[];route=[];interact();})()`);G.skip();await G.step(.4,god);}};
 const seat=()=>run('(()=>{const b=window.__b[0];player.x=b.x-1.8;player.y=b.y+1.2;player.nav=[];route=[];})()');
 await enter('ep1b03');const names=[...run('window.__b.map(e=>e.name)')];T(names.length===2&&/비교잔영/.test(names[0])&&/레비아탄/.test(names[1]),'보스 구역의 둘 '+names);
 await door();T(ph()==='boss','문 앞 이야기 뒤 보스 구역 '+ph());seat();let both=0,first=null,n=0;
 await G.step(8,()=>{god();const a=act();n+=a.length>0;if(a.length>1)both++;if(a.length&&!first)first=a.join();});
 T(first==='금이 간 비교잔영'&&both===0&&n>30,'먼저 비교잔영 혼자 나옴 '+first+' / 둘이 함께 있던 장면 '+both);
 T(mode()!=='sleep'&&run(SC+'.owns(window.__b[0])')===true,'무대가 잔영을 쥠 '+mode());
 const sv=run(`(()=>{const s=serializeSave(),R=s.rooms['STORY:ep1b03'];return R.enemies.filter(e=>window.__b.some(b=>b.id===e.id)).map(e=>e.hp>0)})()`);T([...sv].join()==='true,true','저장본에 둘 다 살아 있음 '+[...sv]);
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 // 바닥에 똬리 튼 뱀은 레비아탄의 목에서 흘러내린 것이라(R2956) 머리가 없는 잔영 때는 몸통만 잘린 채 놓인다 → 잔영 때는 유리와 거울만
 const snakes=()=>run(SC+".look().strands.filter(s=>s.kind==='snake').length"),panes=()=>run(SC+".look().things.filter(s=>s.kind==='pane').length"),TT='window.__STORYWORLD_SCENE_ATTACKS_R3050__',names2=async(i,sec)=>{const q=new Set();let worm=0;await G.step(sec,()=>{god();run('window.__b['+i+'].hp=window.__b['+i+'].maxHp');const t=run(TT+'.title(window.__b['+i+'])');if(t)q.add(t);worm=Math.max(worm,snakes());return !(i&&q.size>1);/* 둘을 다 보면 그만 */});return[[...q],worm];};
 const pn=panes(),[e1,w1]=await names2(0,40);T(w1===0&&pn===8,'잔영 때는 머리 없는 뱀이 바닥에 없고 유리 여덟 조각은 떠 있음 뱀 '+w1+' 유리 '+pn);T(e1.length===1&&e1[0]==='깨져 나온 거울','잔영의 장면 공격은 거울만(뱀은 레비아탄의 것) '+e1);
 kill('e===window.__b[0]');T(ph()==='boss','잔영이 무너져도 아직 끝나지 않음 '+ph());
 let gap=0,at=null;await G.step(14,()=>{god();if(at===null){gap+=1/30;if(act().some(v=>/레비아탄/.test(v)))at=1;}});
 T(at!==null&&act().length===1&&/레비아탄/.test(act()[0]),'잔영이 무너진 뒤에 레비아탄이 나옴 '+act());T(gap>=2&&gap<=9,'사이는 2~9초 '+gap.toFixed(1));
 T(run(SC+'.owns(window.__b[1])')===true&&['intro','fight'].includes(mode()),'무대가 레비아탄을 쥠 '+mode());T(ph()==='boss','레비아탄이 서 있는 동안 문은 닫힘 '+ph());
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 const [e2,w2]=await names2(1,70);T(w2===7,'레비아탄이 나오면 뱀이 똬리를 틂 '+w2);T(e2.includes('목을 노리는 뱀')&&e2.includes('깨져 나온 거울'),'레비아탄의 장면 공격은 둘 다 그대로 '+e2);
 kill('e===window.__b[1]');for(let i=0;i<16&&ph()==='boss';i++)await G.step(1,god);T(['exit','exitStory','done'].includes(ph()),'둘 다 쓰러지면 다음 구역 문이 열림 '+ph());
 T(run('JSON.stringify(window.__errs||[])')==='[]','오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
