/* R4447 탐식의 주방(ep1b04): 폐기주방 감독과 베엘제붑을 한꺼번에가 아니라 차례로. 약속은 r4433·r4443 과 같다. 진짜 엔진(빌드한 site)으로 보스 구역에 걸어 들어간 뒤를 본다. 그림 검증은 아니다. */
const {openGame}=require('../r1672/real-engine.cjs');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
(async()=>{try{
 const G=await openGame({seed:7,cheat:true}),run=G.run,SC='window.__STORYWORLD_BOSS_SCENES_R2951__',W='window.__STORYWORLD_WORLD_COMBAT_R78__';run(SC+'.set(true)');
 const enter=async zone=>{await G.go(zone);G.skip();run(`(()=>{auto=false;guide=false;window.__b=room.enemies.filter(e=>e.boss||e.midboss).sort((a,b)=>(a.boss?1:0)-(b.boss?1:0));window.__act=()=>window.__b.filter(e=>e.spawnState==='active'&&e.hp>0).map(e=>e.name);window.__STORYWORLD_QUEST_GATE_R1093__?.set({on:false});})()`);};
 const ph=()=>run(W+'.state(room)?.phase'),mode=()=>run(SC+'.inspect().mode'),act=()=>[...run('window.__act()')],god=()=>run('player.hp=maxHP()'),kill=s=>run(`(()=>{for(const e of [...room.enemies])if(e.hp>0&&(${s})){e.hp=0;killEnemy(e);}})()`);
 const door=async()=>{for(let i=0;i<30&&ph()!=='boss';i++){kill('!e.boss&&!e.midboss');run(`(()=>{const d=room.exploration.worldR74.doors.find(d=>d.id===room.exploration.bossDoorId||d.id==='door-0');player.x=d.x+(d.axis==='y'?.5:1.2);player.y=d.y+(d.axis==='y'?1.2:.5);player.nav=[];route=[];interact();})()`);G.skip();await G.step(.4,god);}};
 const seat=()=>run('(()=>{const b=window.__b[0];player.x=b.x-1.8;player.y=b.y+1.2;player.nav=[];route=[];})()');
 await enter('ep1b04');const names=[...run('window.__b.map(e=>e.name)')];T(names.length===2&&/감독/.test(names[0])&&/베엘제붑|총주방장/.test(names[1]),'보스 구역의 둘 '+names);
 const LAST=/베엘제붑|총주방장/;await door();T(ph()==='boss','문 앞 이야기 뒤 보스 구역 '+ph());seat();let both=0,first=null,n=0;
 await G.step(8,()=>{god();const a=act();n+=a.length>0;if(a.length>1)both++;if(a.length&&!first)first=a.join();});
 T(/감독/.test(first||'')&&!LAST.test(first)&&both===0&&n>30,'먼저 감독 혼자 나옴 '+first+' / 둘이 함께 있던 장면 '+both);
 T(mode()!=='sleep'&&run(SC+'.owns(window.__b[0])')===true,'무대가 감독을 쥠 '+mode());
 const sv=run(`(()=>{const s=serializeSave(),R=s.rooms['STORY:ep1b04'];return R.enemies.filter(e=>window.__b.some(b=>b.id===e.id)).map(e=>e.hp>0)})()`);T([...sv].join()==='true,true','저장본에 둘 다 살아 있음 '+[...sv]);
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 // 정본 [16 · ep1b04]: "주방은 거대한 위장으로 변했다"는 베엘제붑의 일 → 감독 때는 아직 주방(흰 타일, 잔반통, 수레, 도는 칼과 팬), 베엘제붑 때 위장
 const cnt=(L,...k)=>run(SC+".look()."+L+".filter(s=>"+JSON.stringify(k)+".includes(s.kind)).length"),guts=()=>cnt('strands','gut')+cnt('things','meat','root'),TT='window.__STORYWORLD_SCENE_ATTACKS_R3050__',
 watch=async(i,sec)=>{const q=new Set();let g=0;await G.step(sec,()=>{god();run('window.__b['+i+'].hp=window.__b['+i+'].maxHp');const t=run(TT+'.title(window.__b['+i+'])');if(t)q.add(t);g=Math.max(g,guts());return !(i&&q.size>1);});return[[...q],g];};
 const tl=cnt('things','tool'),wr=cnt('things','ware'),[e1,g1]=await watch(0,40);T(g1===0,'감독 때는 창자도 고깃더미도 없음 '+g1);T(tl===6&&wr===2,'감독 때도 칼과 팬 여섯이 돌고 잔반통과 수레가 놓임 '+tl+' '+wr);T(e1.length===1&&e1[0]==='날뛰는 부엌','감독의 장면 공격은 부엌만(위장은 베엘제붑의 것) '+e1);
 // 도는 칼과 팬이 몸 앞쪽을 지날 때 얼굴을 가로지르지 않는가: 화면에서의 높이(내려보는 각 30도)
 let low=9,calm=0;/* 장면 공격이 도구를 빌려 던지는 동안과 제자리로 돌아오는 3초는 뺀다 */await G.step(14,()=>{god();calm=run(TT+'.title(window.__b[0])')?0:calm+1/30;run('window.__b[0].hp=window.__b[0].maxHp');const v=run(`(()=>{const e=window.__b[0];return Math.min(9,...${SC}.kit.things.filter(q=>q.kind==='tool'&&q.age>2).map(q=>q.h*.866-.5*((q.x-e.x)+(q.y-e.y))/Math.SQRT2))})()`);if(mode()==='fight'&&calm>3)low=Math.min(low,v);});T(low>=2.8&&low<9,'도는 칼과 팬이 감독의 머리(모자 끝 2.3) 위로만 지남 '+low.toFixed(2));
 const go1=run(SC+'.kit.S?.go??-1');T(go1>.9,'감독의 바닥은 흰 타일 깔린 주방 '+go1);
 // 고백 쪽지와 졸업 사진은 총주방장의 기억이라 감독이 반으로 꺾이거나 무너질 때 나오지 않는다
 const mem=()=>run(SC+".kit.things.filter(q=>q.cell==="+SC+".pure.SCENES.ep1b04.C.love||q.cell==="+SC+".pure.SCENES.ep1b04.C.photo).length");let m1=0,tn=0;run('window.__b[0].hp=window.__b[0].maxHp*.49');await G.step(4,()=>{run('player.hp=maxHP();window.__b[0].hp=Math.max(window.__b[0].hp,window.__b[0].maxHp*.3)');m1=Math.max(m1,mem());if(mode()==='turn')tn++;});
 kill('e===window.__b[0]');T(ph()==='boss','감독이 무너져도 아직 끝나지 않음 '+ph());
 let gap=0,at=null;await G.step(14,()=>{god();if(at===null)m1=Math.max(m1,mem());if(at===null){gap+=1/30;if(act().some(v=>LAST.test(v)))at=1;}});
 T(tn>10&&m1===0,'감독의 국면과 무너짐에 총주방장의 쪽지·사진이 안 나옴 '+m1+' (국면 장면 '+tn+')');
 T(at!==null&&act().length===1&&LAST.test(act()[0]),'감독이 무너진 뒤에 베엘제붑이 나옴 '+act());T(gap>=2&&gap<=9,'사이는 2~9초 '+gap.toFixed(1));
 T(run(SC+'.owns(window.__b[1])')===true&&['intro','fight'].includes(mode()),'무대가 베엘제붑을 쥠 '+mode());T(ph()==='boss','베엘제붑이 서 있는 동안 문은 닫힘 '+ph());
 for(let i=0;i<10&&mode()!=='fight';i++)await G.step(1,god);
 const go2=run(SC+'.kit.S?.go??-1'),[e2,g2]=await watch(1,70);T(go2===0,'베엘제붑의 바닥은 꿈틀거리는 위장 '+go2);T(g2>=6+3+12,'창자 여섯 줄과 고깃더미 셋 '+g2);T(e2.includes('날뛰는 부엌')&&e2.includes('삼키려는 위장'),'베엘제붑의 장면 공격은 둘 다 그대로 '+e2);
 kill('e===window.__b[1]');for(let i=0;i<16&&ph()==='boss';i++)await G.step(1,god);T(['exit','exitStory','done'].includes(ph()),'둘 다 쓰러지면 다음 구역 문이 열림 '+ph());
 T(run('JSON.stringify(window.__errs||[])')==='[]','오류 없음');
}catch(e){T(false,'오류 '+(e.stack||e).toString().slice(0,600));}console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);})();
