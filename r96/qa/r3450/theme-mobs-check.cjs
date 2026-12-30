// R3450: 테마서사에는 그 테마의 몹과 그 색 변형만 나온다(사용자 2026-12-28 "그테마서사에는 그테마서사몹만 나와야함"). 게임 전체를 띄워 방을 실제로 지어 본다.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');const {createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}};
// 일부러 다시 나오는 자리(2026-12-28 조사): 결전의 날은 앞 이야기의 몹이 모여 싸우고, 불면귀 마을은 두 지역이 한 마을이다.
const SHARED={'보라검 추격천사':['ep1a09b'],'피냄새 추적자':['ep1a09b'],'기억 운반거미':['ep1a09b'],'잠식된 약방 아낙':['last303'],'잠식된 어부':['last303'],'잠식된 소복 처녀':['last303']};
// 2026-12-28 조사표에서 빌린 몹이 서 있던 자리(지역: 이름)
const BORROWED={dist06:'검은기둥 주문사',ep1a10:'유리 망령',ep1a11:'유리 망령',ep1b01:'유리 망령',ep1b02:'유리 망령',ep1b03:'유리 망령',ep1b04:'유리 망령',ep1b05:'유리 망령',ep1b06:'유리 망령',ep1b08:'유리 망령',
 u201:'태엽 수집자',u202:'태엽 수집자',u203:'태엽 수집자',u204:'태엽 수집자',u205:'태엽 수집자',u206:'태엽 수집자',last302:'유리 망령',kair07:'기계화 감옥 공명기사',kair08:'태엽 수집자',kair02:'태엽 수집자',
 hando01:'이동문 청람잔영',hando02:'이동문 공허잔영',hando03:'최종문 공명기사',murder01:'유리 망령',murder02:'유리 망령',murder03:'유리 망령',murder04:'유리 망령',cult01:'기계화 복종 봉인구',cult02:'기계화 제8단계 자비 교정관',
 cult06:'태엽 수집자',cult03:'이동문 청람잔영|이동문 공허잔영|최종문 공명기사',cult04:'태엽 수집자'};
(async()=>{const h=createHarness({timeoutMs:60000});await h.boot();
 const read=(on,layer,ids)=>JSON.parse(h.run(`(()=>{const T=window.__STORYWORLD_THEME_MOBS_R3450__;T?.set?.({on:${on}});const S=window.__STORYWORLD_MOB_ROSTER_R2291__,M=window.__STORYWORLD_MOBS_R112__,o={};
  for(const id of ${ids?JSON.stringify(ids):'Object.keys(regionById)'}){let r;try{r=makeRoom(id,'${layer}');}catch(e){continue;}o[id]=(r.enemies||[]).map(e=>{try{S.see(e);}catch(_){}const v=M?.view?.(e);const nm=String(v?v.name:e.name);
   return {id:e.id,boss:!!e.boss,mid:!!e.midboss&&/^mb-|-mid/.test(e.nativeId||''),patrol:/:r74-patrol:/.test(e.id),nm,shown:S.label(e),look:v?1:0,as:e.r2291?.as||'',tint:e.r2291?.tint||'',mon:e.r74Monster||'',nat:e.nativeId,s:[e.id,e.nativeId,e.hp,e.maxHp,e.damage,e.speed,e.x,e.y,e.ai,e.type,e.fieldWave,e.spawnState].join()};});}
  T?.set?.({on:true});return JSON.stringify(o);})()`));
 const body=e=>e.as||e.nm.replace(/^(중간보스|출현 둥지|지역 수호자)\s*·\s*/,'').replace(/(\s*·\s*짙은 형상|\s+(증원|후속 증원|추격대|우두머리))+$/,'').replace(/(\s+(증원|후속 증원|추격대|우두머리))+$/,'').trim();
 // 카이로의 수문장은 이름이 모두 '시간수문장'이고 몇 번째인지는 nativeId 가 정한다
 const kin=(z,e)=>/^kair/.test(z)&&/^(시간|상위|대)수문장/.test(body(e))?body(e)+' '+e.nat:body(e).replace(/\s+\d+$/,'');
 const on=read(true,'STORY');ok(Object.keys(on).length>40,'지역 수 '+Object.keys(on).length);
 // ── 1. 조사표의 자리마다 빌린 몹이 없다
 for(const [z,names] of Object.entries(BORROWED)){const L=on[z]||[];ok(L.length>10,z+' 방');for(const nm of names.split('|')){const c=L.filter(e=>!e.boss&&kin(z,e)===nm).length;ok(c===0,`${z}: ${nm} ${c}마리`);}ok(!L.some(e=>!e.boss&&(e.mon==='glass'||e.mon==='clock')),z+' 유리·태엽 그림 표시');
  const own=new Set(L.filter(e=>!e.boss&&!e.patrol).map(e=>kin(z,e)));for(const e of L.filter(e=>e.patrol))ok(own.has(kin(z,e)),`${z} 순찰 ${e.nm} 은 그 지역 몹`);}
 // ── 2. 온 이야기에서 한 몹은 한 지역에만
 const at={};for(const [z,L] of Object.entries(on))for(const e of L)if(!e.boss&&!e.mid&&kin(z,e))(at[kin(z,e)]=at[kin(z,e)]||new Set()).add(z);
 for(const [k,s] of Object.entries(at)){const extra=[...s].filter(z=>!(SHARED[k]||[]).includes(z));ok(extra.length<2,k+' 이 여러 지역에: '+extra.join(', '));}
 // ── 3. 경계: 제 고향의 몹은 그대로, 7부의 빌린 그림은 그 지역 몹의 색 변형
 ok(on.ep1a09.some(e=>kin('',e)==='유리 망령'),'주사실의 유리 망령은 제 고향');ok(on.ep1b09.some(e=>kin('',e)==='태엽 수집자'||e.mon==='clock'),'생체 부트로더의 태엽 수집자는 제 고향');ok(on.dist05.some(e=>kin('',e)==='검은기둥 주문사'),'일곱 기둥의 주문사는 제 고향');
 for(const z of ['murder01','murder02','murder03']){ok(!on[z].some(e=>e.look),z+' 다른 지역 그림을 빌려 그리지 않음');ok(on[z].some(e=>e.tint),z+' 색 변형이 있음');}{/* 열여섯은 분대가 여섯씩일 때의 수다: R3740(사용자 2026-12-30 몹 절반)이 솎기 전으로 센다 */const D=v=>h.run(`window.__STORYWORLD_MOB_DENSITY_R3740__?.set({on:${v}})`);D(false);const L=read(true,'STORY',['dist06']).dist06;D(true);ok(L.filter(e=>e.tint).length>=16,'추락의 색 변형 '+L.filter(e=>e.tint).length);}
 ok(on.dist06.filter(e=>e.tint).every(e=>/타락천사|파수악마/.test(e.as)),'추락 색 변형은 추락 몹');
 const role=JSON.parse(h.run(`(()=>{const T=window.__STORYWORLD_THEME_MOBS_R3450__,X=window.__STORYWORLD_DYS_RANGED_R1210__;const f=on=>{T.set({on});const L=makeRoom('dist06','STORY').enemies.filter(e=>/^dist06-m1/.test(e.nativeId||''));return L.map(e=>{e.spawnState='active';return [e.id,X.effRole(e),X.eligible(e)].join();});};const a=f(true),b=f(false);T.set({on:true});return JSON.stringify([a,b]);})()`));
 // 사용자 규칙(R2680): 공격은 보이는 몸대로. R3450 에서는 검을 든 타락천사가 이 자리에 서서 다가와 쳤고, R3460 부터는 화로를 든 새 몸이 서서 주문사처럼 쏜다. 마릿수는 같다.
 ok(role[0].length===role[1].length&&role[0].length>10&&role[0].filter(x=>!/ward-champion/.test(x)).every(x=>/,ranged,/.test(x)),'추락의 화로지기(R3460 새로 지은 쏘는 몸)는 원래 주문사 자리에서 그대로 쏨 '+role[0].filter(x=>!/ranged/.test(x)));ok(role[1].filter(x=>/ranged,true/.test(x)).length>10,'끄면 원래 주문사 그대로');
 // ── 3-1. 표에 적은 색 변형은 저마다 한 마리 이상 서고, 색 변형 때문에 멀리서 쏘던 몹이 다가와 치는 몹으로 바뀌지 않는다(제 지역에 쏘는 몸이 없는 추락만 예외)
 const VR=JSON.parse(h.run(`(()=>{const T=window.__STORYWORLD_THEME_MOBS_R3450__;return JSON.stringify(T.variants.map(([z,,l])=>[z,l.map(q=>q.label)]));})()`));
 for(const [z,ls] of VR){for(const l of ls)ok(on[z].filter(e=>e.shown.includes(l)).length>=2,`${z} 색 변형 '${l}' ${on[z].filter(e=>e.shown.includes(l)).length}마리`);
  if(ls.length>1){const c=ls.map(l=>on[z].filter(e=>e.shown.includes(l)).length);ok(Math.max(...c)<=Math.min(...c)*4,`${z} 색 변형이 한쪽으로 쏠리지 않음 ${c}`);}}
 const rg=JSON.parse(h.run(`(()=>{const T=window.__STORYWORLD_THEME_MOBS_R3450__,X=window.__STORYWORLD_DYS_RANGED_R1210__,S=window.__STORYWORLD_MOB_ROSTER_R2291__,o={};for(const z of ${JSON.stringify(VR.map(v=>v[0]))})o[z]=[false,true].map(on=>{T.set({on});return makeRoom(z,'STORY').enemies.filter(e=>!e.boss&&!/:r74-patrol:/.test(e.id)).map(e=>{S.see(e);return X.effRole(e)==='ranged'?1:0;}).join('');});T.set({on:true});return JSON.stringify(o);})()`));
 for(const [z,[a,b]] of Object.entries(rg))ok(a===b,`${z} 쏘는 몹의 자리 그대로 ${[a,b].map(x=>x.replace(/0/g,'').length)}`);
 // ── 4. 회귀: 수·자리·체력·피해·속도·물결은 끈 때와 같다. 끄면 옛 이름
 const off=read(false,'STORY');for(const z of Object.keys(off)){const a=off[z].map(e=>e.s).join('\n'),b=(on[z]||[]).map(e=>e.s).join('\n');ok(a===b,z+' 수치 그대로');}
 ok(off.ep1b01.some(e=>/^유리 망령/.test(e.nm)),'끄면 옛 순찰');for(const z of ['dist00','dist01','dist05','ep1a09','ep1b09','last304','ep1a09b']/* dist03·kair03 은 R3460 에서 새 몹이 하나씩 생김 */)if(off[z])ok(off[z].map(e=>e.shown).join()===on[z].map(e=>e.shown).join(),z+' 는 켜도 끈 때와 같음');
 // ── 5. 이야기의 꿈 층도 같은 규칙
 const dream=read(true,'DREAM',['dist06','ep1b01','cult01','murder01','hando02']);for(const [z,L] of Object.entries(dream))for(const nm of (BORROWED[z]||'').split('|'))ok(!L.some(e=>!e.boss&&kin(z,e)===nm),`꿈 층 ${z}: ${nm}`);
 // ── 6. 사몽: 장마다 고르는 규칙(그림을 다 고른 뒤 roster.see 가 묻는다)과 보스 길 호위
 const sam=JSON.parse(h.run(`(()=>{const S=window.__STORYWORLD_MOB_ROSTER_R2291__,keep=room,o=[];for(const [zone,key,name] of [['sz115-P-2','P','부정의 잔영 3'],['sz115-P-4','P','포구 검은 안개'],['sz115-S01-2','S-01','뿌리에서 쏟아진 잔영 · 짙은 형상'],['sz115-P-2','P','뿌리에서 쏟아진 잔영'],['sz115-S02-2','S-02','부정의 잔영']]){
  room={id:'ep1b05',enemies:[],samongR103:{zone,key}};const e={id:'sm103:x:1',name,samongR103:zone,hp:9,maxHp:9};S.see(e);o.push([zone,name,e.name,S.label(e),e.r2291?.tint||'',e.r2291?!!S.artOf(e.r2291.as):null]);}room=keep;return JSON.stringify(o);})()`));
 const s=i=>sam[i];ok(/^뿌리에서 쏟아진 잔영 3$/.test(s(0)[2])&&s(0)[4]&&s(0)[5],'자장가의 부정의 잔영 → '+s(0));ok(/^뿌리에서/.test(s(1)[2])&&s(1)[4]&&s(1)[4]!==s(0)[4],'자장가의 검은 안개 → '+s(1));
 ok(/^기운 누더기 골렘 · 짙은 형상$/.test(s(2)[2])&&s(2)[4]&&s(2)[5],'장미의 집의 뿌리 잔영 → '+s(2));ok(s(3)[2]==='뿌리에서 쏟아진 잔영'&&!s(3)[4],'자장가의 뿌리 잔영은 제 고향 '+s(3));ok(s(4)[2]==='부정의 잔영','표에 없는 장은 그대로 '+s(4));
 const G=JSON.parse(h.run(`(()=>{const A=window.__STORYWORLD_SAMONG_R103__,EP=Array.isArray(A.episodes)?A.episodes:Object.values(A.episodes);return JSON.stringify(EP.filter(e=>e.guard).map(e=>[e.key,e.mobName,A.guardName?.(e)||null]));})()`));
 ok(G.length>10,'호위가 있는 장 '+G.length);for(const [k,m,g] of G)ok(g===m,`${k} 호위 이름 ${g} = 그 장의 몹 ${m}`);
 const sp=fs.readFileSync(path.join(R,'client-source/samong-r103.js'),'utf8');ok(/spawn\(g,\{[^}]*\},\{name:guardName\(ep/.test(sp),'호위를 세울 때 그 이름을 씀');
 // ── 7. 이어 붙임
 for(const f of ['theme-mobs-r3450.js','mobs-r112.js','mob-roster-r2291.js','samong-r103.js'])ok(fs.existsSync(path.join(R,'client-source',f))&&fs.readFileSync(path.join(R,'client-source',f),'utf8')===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'),'사본 '+f);
 ok(fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8').includes("'theme-mobs-r3450.js'"),'공개 확인 목록');
 console.log(`R3450 theme-mobs ${n-bad}/${n}`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
