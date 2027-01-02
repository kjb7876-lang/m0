// R4532 팔꿈치가 사람처럼 굽는가(사용자 2027-01-01 "폐기주방감독 팔관절이 인체공학적이지가 않아 기괴하게 꺾여서 부자연스러워")
//  서 있는 그림 그대로 팔 뼈만 돌리는 장면(묶음 base)에서 어깨·팔꿈치·손목의 자리를 재어 세 가지를 막는다.
//  ① 접힘: 팔꿈치가 FLEX 도 넘게 접힘 ② 오므림: 앞·등에서 윗팔이 몸 안쪽으로 IN 넘게 돌아 소매가 어깨 위로 솟음 ③ 매달림: 팔꿈치가 어깨 높이인데 아래팔이 아래로 대롱거림
//  LIST=1 이면 어긋난 장면을 모두 적는다. ONLY=이름,이름 으로 고른다. DIR=폴더 면 그 폴더의 <이름>.glb 를 잰다.
'use strict';
const fs=require('node:fs'),path=require('node:path');const {modules,RT}=require('../r1590/stage.cjs'),{K}=require('../r4160/hands-cpu-check.cjs');
/** 보스: 서 있는 그림의 묶음(S·F·B)과 한도 */
const LIM={flex:110,in:.45,hang:.45,fold:45},
/* 회장은 손등으로 몸을 가로질러 털고, 소년은 주먹을 품에 감추거나 머리를 감싸는 것이 제 동작이라 그 몫만 한도를 넓힌다 */
/* 중앙이주 코어의 집게는 사람 팔이 아니라 굳은 쇠 집게라 여기서 재지 않는다 */
WHO={gate01:{},gate02:{},gate04:{},gravekeeper:{},gate06:{},arbelia:{},sirenmor:{},signaldevourer:{},corecarrier:{},phantomreplica:{},nightmareking:{},wrongwaywitness:{},nightAuditor:{},/* 불면귀의 팔은 사람 팔이 아니라 머리 타래다: 들면 끝이 아래로 늘어지고 휘감긴다 */bulmyeongwi:{atk1S:{flex:181,in:9,fold:181},atk1F:{flex:181,in:9,fold:181},atk1B:{flex:181,in:9,fold:181},atk2S:{flex:181,in:9,fold:181},atk2F:{flex:181,in:9,fold:181},atk2B:{flex:181,in:9,fold:181},duelS:{flex:181,in:9,fold:181},duelF:{flex:181,in:9,fold:181},duelB:{flex:181,in:9,fold:181},castS:{flex:181,in:9,fold:181},castF:{flex:181,in:9,fold:181},castB:{flex:181,in:9,fold:181}},/* 꼭두각시 실안개는 실패를 가슴 앞에 든 채 선다: 서 있을 때부터 팔꿈치가 132도 접혀 있다. 새로 지은 네 공격은 여느 한도 그대로 */puppetmist:{walkS:{flex:140},walkF:{flex:140},walkB:{flex:140},kneelS:{flex:140},greetS:{flex:140,fold:75},form1S:{flex:140},form2S:{flex:140},castS:{flex:145},castF:{flex:165},castB:{flex:145}},/* 고블린 추장은 짧은 왼팔로 자루를 가슴에 안고 선다: 서 있을 때부터 팔꿈치가 140도 접혀 있다. 새로 지은 네 공격은 여느 한도 그대로 */goblinchief:{walkS:{flex:160},walkF:{flex:160},walkB:{flex:160},kneelS:{flex:181},greetS:{flex:181},form1S:{flex:181},form2S:{flex:181},castS:{flex:181},castF:{flex:181,in:.75},castB:{flex:181}},/* 컨트롤러의 인사는 새로 짓지 않은 옛 동작이다 */controller:{greetS:{flex:181}},/* 문의 프레임: 인사와 변신은 새로 짓지 않은 옛 동작이다 */gateframe:{greetS:{flex:181},form2S:{flex:181}},/* 관리자의 무릎과 변신은 꽂은 창에 팔을 걸치고 기댄다 */warmanager:{kneelS:{fold:95},form1S:{fold:70}},/* 교정관은 서 있을 때부터 지팡이 든 팔을 소매 속에 140도 접고 있다. 덮치기는 지팡이를 품에 끌어안는 자세로 웅크린다 */mercy:{lim:{flex:145,fold:125},duelS:{flex:155,fold:145},duelF:{flex:155,in:1.01,fold:145},duelB:{flex:155,in:1.01,fold:145},kneelS:{flex:181},form1S:{flex:181},form2S:{flex:181}/* 이 셋은 새로 짓지 않은 옛 동작: 팔이 소매에 덮여 있다 */},/* 새로 짓지 않은 인사와 변신에서만 망치를 가슴에 끌어안는다 */memcensor:{greetS:{flex:181},form1S:{flex:181},form2S:{flex:181}},/* 역전 관리자의 덮치기는 칼을 가슴 앞에 곧추세우는 예로 시작한다. 인사와 부르기는 새로 짓지 않은 옛 동작 */reversal:{atk1S:{fold:70},atk1F:{fold:50},atk2F:{fold:50},duelF:{in:.7,fold:105},duelB:{in:1.01,fold:105},greetS:{flex:181},castS:{flex:181}},kitchenOverseer:{S:1,F:5,B:8},hotelChairman:{lim:{flex:120,in:.95,fold:80}},mammonBoy:{lim:{flex:150,in:.95,fold:95},greetS:{flex:181}/* 사탕을 품에 꼭 안는 인사: 두 손이 어깨 밑에 파묻힌다 */}};
const ids=process.env.ONLY?process.env.ONLY.split(','):Object.keys(WHO),CL=['atk1','atk2','duel'].flatMap(c=>['S','F','B'].map(v=>c+v)).concat('kneelS','walkS','walkF','walkB','greetS','form1S','form2S','castS','castF','castB');
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules();let n=0,bad=0;
for(const id of ids){const p=process.env.DIR&&path.join(process.env.DIR,id+'.glb'),b=fs.readFileSync(p&&fs.existsSync(p)?p:path.join(RT,K[id].glb)),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
 const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),B={};let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.userData?.clips)X=o.userData;});const mx=new T.AnimationMixer(g.scene);
 const base=v=>WHO[id]?.[v]??X.clips['idle'+v]?.vis?.[0]?.[1]?.[0],at=q=>new T.Vector3().setFromMatrixPosition(B[q].matrixWorld);
 const Z={...LIM,...WHO[id]?.lim};for(const c of CL){const z=WHO[id]?.[c]||{},m=X.clips[c],a=g.animations.find(q=>q.name===c);if(!m||!a)continue;const v=c.at(-1),set=base(v);mx.stopAllAction();mx.clipAction(a).play();const hit={flex:[],in:[],hang:[]};
  for(let t=0;t<a.duration-1e-3;t+=1/30){const on=m.vis?.filter(q=>q[0]<=t+1e-6).pop()?.[1];if(!on?.includes(set))continue;mx.setTime(t);g.scene.updateMatrixWorld(true);
   const up=at('head').sub(at('chest')).setZ(0).normalize(),mid=at('chest');
   for(const q of 'RL'){if(!B['arm'+q])continue;/* 한 팔이 몸에 붙은 보스 */const s=at('arm'+q),e=at('fore'+q),w=at('hand'+q),u=e.clone().sub(s).setZ(0),f=w.clone().sub(e).setZ(0);if(u.length()<.05||f.length()<.05)continue;
    const fx=u.angleTo(f)*180/Math.PI,out=Math.sign(s.x-mid.x)||1,sin=-u.x*out/u.length(),tg=`${t.toFixed(2)}${q}`;
    if(fx>(z.flex??Z.flex))hit.flex.push(tg+':'+fx.toFixed(0));
    if(v!=='S'&&sin>(z.in??Z.in))hit.in.push(tg+':'+sin.toFixed(2));
    if(u.dot(up)/u.length()>-.25&&-f.y/f.length()>Z.hang&&fx>(z.fold??Z.fold))hit.hang.push(tg+':'+fx.toFixed(0));}}
  for(const [k,l] of Object.entries(hit)){n++;if(l.length){bad++;console.log('✗',K[id].name,c,{flex:'팔꿈치가 너무 접힘',in:'윗팔이 몸 안쪽으로 돌아 소매가 솟음',hang:'팔꿈치를 든 채 아래팔이 대롱거림'}[k],l.length+'장면',process.env.LIST?l.join(' '):l.slice(0,3).join(' '));}}}}
console.log(`R4532 팔꿈치: ${n-bad}/${n}`+(bad?' 실패 '+bad:' 모두 통과'));process.exit(bad?1:0);})();
