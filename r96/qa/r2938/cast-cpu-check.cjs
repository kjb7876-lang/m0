// R2938 CPU 검사: 시대에 맞춰 다시 그린 보스들(R2935 의 CAST 표). 보스 하나가 BOSS 표의 한 줄이다. 레비아탄(누나)은 r2937, 나태는 r2935 검사가 따로 본다.
//  ① 3D 모델이 새 인형이고 동작을 모두 갖는다. ② 2D 시트의 칸 규격과 발 줄. ③ 옛 그림을 부르는 길은 같은 크기의 새 그림을 받는다. ④ 표에 없는 몹과 그림은 그대로. ⑤ 등장 선화의 사람도 같은 차림. ⑥ 연결.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8'),F='era-cast-r2935.js',ONLY=process.env.ONLY;
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));};
const G='assets/generated-v31224/actors-normalized/',six=(d,s=3072)=>({...Object.fromEntries(['walk_side6','atk_side6','atk_up6','atk_down6'].map(f=>[d+f+'.webp',[3072,512]])),...Object.fromEntries(['walk_up4','walk_down4'].map(f=>[d+f+'.webp',[2048,512]]))});
const BOSS={
 // 정본: 호텔 주방에서 음식을 버리는 총주방장. 갈색 누더기의 중세 푸줏간 주인(R1395) → 흰 조리모와 조리복, 검은 앞치마의 요즘 호텔 조리사
 'mb-ep1b04@ep1b04':{name:'폐기주방 감독',dir:'assets/r2935/kitchen-overseer/',files:19,kid:'kitchenOverseer',glb:'assets/r1590/ep1b04-boss-kitchen-overseer.glb',was:'9c46717dc5782ece5609de497fe1081b3e95cafe19b35cab1733a7b4fcc5f5cc',max:1.62e6,vis:[295,345],
  old:{...six('assets/r1395/010-waste-kitchen-overseer/'),...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-ep1b04-p${i}.webp`,[457,450]])),...Object.fromEntries(['side','up','down'].map(v=>[`assets/r974/move/mb-ep1b04-${v}.webp`,[1536,384]])),
   [G+'947dfea12b7e_discarded_kitchen_overseer.webp']:[672,384],'assets/episode1b/generated-v393/discarded_kitchen_overseer.webp':[418,418],'assets/rc140/story-cycle-motions/mb-ep1b04-atlas.png':[1536,1024]},
  keep:['assets/r104/bosses/mb-ep1b05-p1.webp','assets/r974/move/mb-ep1b05-side.webp','assets/r1395/011-ep1b04-meat-tong-cook/walk_side6.webp','assets/rc140/story-cycle-motions/mb-ep1b05-atlas.png'],
  line:{zone:'ep1b04',next:'ep1b05',who:'CHEF',want:[/robeFill:'#e9ece6'/,/hat:TOQUE\b/]}},
 // 정본: 흑마법사가 부리는 시체. 실크해트와 금 자수, 청록 누더기의 유럽 무덤지기(R1395) → 검은 선글라스와 귀 무전기, 검은 정장에 넥타이를 한 요즘 경호원의 시체
 'mb-ep1b08@ep1b08':{name:'흑마법사의 시체경호체',dir:'assets/r2935/corpse-bodyguard/',files:17,kid:'corpseBodyguard',glb:'assets/r1590/ep1b08-boss-corpse-bodyguard.glb',was:'3f1932f27310e08a5d45562fbd3b0d41acb39f584e155ac718f72141a76cfeb5',max:1.6e6,vis:[335,365],
  old:{...six('assets/r1395/020-black-mage-corpse-warden/'),...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-ep1b08-p${i}.webp`,[435,429]])),...Object.fromEntries(['side','up','down'].map(v=>[`assets/r974/move/mb-ep1b08-${v}.webp`,[1536,384]])),'assets/rc140/story-cycle-motions/mb-ep1b08.png':[2172,724]},
  keep:['assets/r104/bosses/mb-ep1b05-p1.webp','assets/r974/move/mb-ep1b05-side.webp','assets/r1358/mb-ep1b08-cathedral-spear.webp','assets/vfx/v31330/mb-ep1b08/tear.webp','assets/r1395/021-cyborg-chairman-bio-bootloader/walk_side6.webp']},
 // 정본: 산장에서 앓는 어머니를 흔들던 가난한 소년. 검은 누더기 망토(R1395) → 누빈 솜 점퍼, 빨간 목도리, 골덴 바지, 털 장화. 황금 깃털과 동전 주머니는 그대로
 'b06b-boss@ep1b06b':{name:'소년이 된 총지배인 · 맘몬',dir:'assets/r2935/mammon-boy/',files:15,kid:'mammonBoy',glb:'assets/r1590/ep1b06b-boss-mammon-boy.glb',was:'b7e396dd0f779f0d1b9ba0f98c14a7ed2653a89b6af2e949e2c937ef078bf684',max:1.6e6,vis:[310,345],
  old:{...six('assets/r1395/015-mammon-boy-general-manager/'),'assets/r1395/015-mammon-boy-general-manager/idle_side4.webp':[2048,512],'assets/r1395/015-mammon-boy-general-manager/hit_side3.webp':[1536,512],...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/b06b-boss-p${i}.webp`,[296,433]])),'assets/sw0014/b06b-boss-gait.webp':[1362,344]},
  keep:['assets/r104/bosses/b05-boss-p1.webp','assets/sw0014/b05-boss-gait.webp','assets/vfx/v31323/boss/b06b-boss/ep1b06b_candy_yoyo_spike_burst.webp','assets/r1590/ep1b06b-boss-thorn-warden.glb'],
  doll:{fn:'kid',want:[/CO='#5d6449'/,/scarf=mk\('#8e2c2a'/,/scarf\.setAttribute\('d'/]}},
 // R2941~R2945. 아래 다섯은 3D 의 뼈와 동작을 그대로 두고 그림판만 다시 칠했다
 // 정본: 1408호 병원의 안정화 감독. 피에 전 갈색 누더기(R1395) → 흰 의사 가운과 수술 모자·장갑, 흰 병원 신발
 'mb-ep1a08@ep1a08':{name:'백의 안정화 감독',dir:'assets/r2935/stabilizer/',files:18,kid:'stabilizer',glb:'assets/r1590/ep1a08-boss-stabilizer.glb',was:'000f502e185717b938ce9c18b752ee94e0b1619679c1d3948ee5864750e00cd4',max:1.1e6,vis:[300,345]/* R2948: 머리 위로 솟던 형광등 막대가 없어져 선 키가 곧 사람 키 */,
  old:{...six('assets/r1395/215-stabilization-supervisor/'),'assets/r1395/215-stabilization-supervisor/idle_side4.webp':[2048,512],'assets/r1395/215-stabilization-supervisor/hit_side3.webp':[1536,512],...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-ep1a08-p${i}.webp`,[359,480]])),
   ...Object.fromEntries(['side','up','down'].map(v=>[`assets/r974/move/mb-ep1a08-${v}.webp`,[1536,384]])),'assets/rc140/story-cycle-motions/mb-ep1a08-atlas.png':[1536,1024]},
  keep:['assets/r1358/mb-ep1a08-fluorescent-tube.webp','assets/vfx/v31330/mb-ep1a08/tear.webp','assets/r104/bosses/mb-ep1b05-p1.webp','assets/rc140/story-cycle-motions/mb-ep1a08s-atlas.png']},
 // 정본: 빈 방의 장부를 지키는 밤 당직 직원. 청동 등짐을 진 갈색 누더기(R1395) → 진홍 제복 외투에 흰 셔츠와 검은 넥타이, 명찰, 흰 장갑
 'mb-murder02@murder02':{name:'공실장부 당직감사',dir:'assets/r2935/night-auditor/',files:16,kid:'nightAuditor',own:0,glb:'assets/r1590/murder02-boss-night-auditor.glb',was:'a33822e50a9b9856b60857fb7c8b0d953fca21dd8fbc72290f5693a93006bd5c',max:1.1e6,vis:[380,400],
  old:{...six('assets/r1395/042-vacancy-ledger-night-auditor/'),...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-murder02-p${i}.webp`,[305,412]])),'assets/r1029/float/mb-murder02-p4.webp':[1696,256],'assets/r1367/mb-murder02-walk8.webp':[1848,344],'assets/rc140/story-cycle-motions/mb-murder02.png':[2172,724]},
  keep:['assets/r1358/mb-murder02-vacancy-ledger.webp','assets/r1367/murder04-mid-walk8.webp','assets/r104/bosses/mb-murder03-p4.webp']},
 // 정본: 비 오는 밤 횡단보도의 목격자. 검은 누더기 망토(R1395) → 흙탕물이 튄 투명 우비, 형광 안전 조끼, 붉은 고무 장갑, 남색 작업 바지
 'mb-murder01@murder01':{name:'파란불 역주행 목격자',dir:'assets/r2935/wrong-way-witness/',files:16,kid:'wrongwaywitness',own:0,glb:'assets/r1590/murder01-boss-wrong-way-witness.glb',was:'b05184aa0456434d2ea12dc2458b203fab909af175d87feb624588e550d77224',max:1.62e6,vis:[295,325],
  old:{...six('assets/r1395/041-blue-signal-wrong-way-witness/'),...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-murder01-p${i}.webp`,[367,418]])),'assets/r1029/float/mb-murder01-p4.webp':[2016,256],'assets/r1367/mb-murder01-walk8.webp':[2256,344],'assets/rc140/story-cycle-motions/mb-murder01.png':[2172,724]},
  keep:['assets/r1358/mb-murder01-blue-light-streak.webp','assets/vfx/v31330/mb-murder01/tear.webp','assets/r104/bosses/mb-murder03-p1.webp']},
 // 정본: 옥상의 파란불 집행체. 검은 누더기와 나무 상자(R1395) → 파란 우비와 고무 장화, 등에 꺾인 가드레일, 손에 보행자 신호등
 'blue-executor@murder03':{name:'파란불',dir:'assets/r2935/blue-executor/',files:21,kid:'blueexecutor',own:0,glb:'assets/r1590/murder03-boss-blue-executor.glb',was:'cffffb63cbdb6d9a4f3b2c0ec396cb69cea41756beb42de81809d1ef35a128ba',max:1.62e6,vis:[375,400],
  old:{...six('assets/r1395/044-blue-executor/'),'assets/episode1b/generated-v394/blue_executor.webp':[418,418],...Object.fromEntries(['attack','charge','idle'].flatMap(k=>[[`assets/generated-story10-cycle-20261005/cyclic-murder/blue_executor_${k}.png`,[1254,1254]],[`assets/r1349/mobs/blueexec-blue_executor_${k}.webp`,[1229,1361]]])),
   'assets/r1029/float/blue-executor-charge.webp':[2000,256],'assets/r1224/float/blue-executor-idle.webp':[1552,256],'assets/r1367/blue-executor-charge-walk8.webp':[2400,344],'assets/r1367/blue-executor-idle-walk8.webp':[1864,344],
   'assets/r1377/blue-executor-murder03/walk_side8.webp':[4096,512],...Object.fromEntries(['atk_up6','atk_down6','idle_side6'].map(f=>[`assets/r1377/blue-executor-murder03/${f}.webp`,[3072,512]])),...Object.fromEntries(['walk_up4','walk_down4'].map(f=>[`assets/r1377/blue-executor-murder03/${f}.webp`,[2048,512]]))},
  keep:['assets/vfx/v31330/blue-executor/beam.webp','assets/r104/bosses/mb-murder03-p1.webp'],
  scene:{file:'lineart-scenes-r885.js',zone:'murder03',want:[/COAT='#1c3a6e'/,/hood=dark\(EXE/,/rail=grp\(EXE/,/signal=grp\(EXE/]}},
 // 정본: 교단의 이단 목사. 파란 갑옷의 기사와 날개(R1377·R1392) → 흰 가운과 검은 목사복, 흰 목깃, 금줄을 두른 진홍 스톨
 'c103-boss@cult03':{name:'이단의목사 백이온',dir:'assets/r2935/heretic-pastor-baekion/',files:12,kid:'baekion',own:0,glb:'assets/r1590/cult03-boss-heretic-pastor-baekion.glb',was:'0e62dd458c79f5ef922164799a40a8f77d0ba8978d9a5957fc525ba622d9c3ea',max:1.1e6,vis:[378,400],
  old:{...six('assets/r1392/24-heretic-pastor-baekion/'),'assets/r1392/24-heretic-pastor-baekion/idle_side4.webp':[2048,512],'assets/r1392/24-heretic-pastor-baekion/hit_side3.webp':[1536,512],...six('assets/r1377/c103-boss-cult03/'),'assets/r1377/c103-boss-cult03/idle_side6.webp':[3072,512],
   'assets/r1349/mobs/baekion-c103-boss-poses.webp':[2400,612],'assets/r1349/mobs/baekion-c103-boss-poses-float.webp':[4800,612]},
  // 옛 자세 한 장(c103-boss-poses)은 사몽의 다른 보스도 함께 쓴다. 그 보스의 모습이 바뀌지 않게 그대로 둔다
  keep:['assets/boss-actions-20261011/c103-boss-poses.png','assets/r1029/float/c103-boss-poses.webp','assets/r1358/c103-boss-amber-reed-wall.webp','assets/r1392/23-heretic-pastor-rian/walk_side6.webp','assets/r1377/c103-mid-cult03/walk_side6.webp'],
  scene:{file:'lineart-scenes-r886.js',zone:'cult03',want:[/robeFill:'#e4e2db'/,/stole=/]}}};
/** webp·png 의 가로·세로·투명 여부 */
function size(f){const b=fs.readFileSync(f);if(b.toString('latin1',1,4)==='PNG')return [b.readUInt32BE(16),b.readUInt32BE(20),b[25]===6];const t=b.toString('latin1',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3),(b[20]&16)>0];if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+(v>>14&0x3fff),(v>>28&1)>0];}return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff,false];}
const art=p=>path.join(R,'runtime-text',p),has=p=>fs.existsSync(art(p));
class HTMLImageElement{get src(){return this._s||'';}set src(v){this._s=String(v);}}
const W={Math,String,Number,Array,Object,JSON,Map,Set,RegExp,URL,HTMLImageElement,console};W.window=W.globalThis=W;vm.createContext(W);
const DATA=['mob-dir-art-r1377-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js'];for(const f of DATA)vm.runInContext(rd('client-source/'+f),W);
const T=W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,before=JSON.parse(JSON.stringify(T.enemies));vm.runInContext(rd('client-source/'+F),W);
const E=T.enemies,API=W.__STORYWORLD_ERA_CAST_R2935__,get=p=>{const i=new HTMLImageElement();i.src=p;return i._s;},src=rd('client-source/boss3d-kinds-b.js')+rd('client-source/boss3d-kinds-a.js')+rd('client-source/boss3d-kinds-c.js')+rd('client-source/boss3d-kinds-d.js'),man=rd('runtime-manifest.json'),L=rd('client-source/lineart-scenes-r882.js');
const NEED={idle_side:6,walk_side:6,atk_side:6,hit_side:3,death_side:6,walk_up:4,atk_up:6,walk_down:4,atk_down:6};
for(const [KEY,B] of Object.entries(BOSS)){if(ONLY&&ONLY!==B.kid)continue;const at=B.name+' ',D=E[KEY];
 ok(D&&D.name===B.name&&D.full===1&&D.anyRef===1&&D.cell===512&&D.vis>=B.vis[0]&&D.vis<=B.vis[1],at+'표 한 줄의 규격',D&&[D.name,D.vis]);ok(API.names.includes(B.name),at+'이름');
 for(const [k,c] of Object.entries(NEED)){const S=D?.sheets?.[k],p=S?.path||'';ok(S?.n===c&&p.startsWith(B.dir)&&has(p),at+k+': 새 그림이 있다',p);if(!p||!has(p))continue;const [w,h,a]=size(art(p));ok(w===512*c&&h===512&&a,`${at}${k}: ${c}칸, 투명 바탕`,[w,h,a]);ok(fs.statSync(art(p)).size<260000,at+k+': 260 KB 안',fs.statSync(art(p)).size);
  ok(S.feet?.length===c&&S.feet.every(v=>v>=430&&v<=495&&v===S.feet[0]),at+k+': 칸마다 같은 발 줄(땅)',S.feet);}
 for(const [o,[w,h]] of Object.entries(B.old))for(const pre of ['','./','https://cdn.example/x/']){const q=get(pre+o+'?v=1'),p=q.slice(pre.length).replace('?v=1','');ok(q.startsWith(pre+B.dir)&&has(p),at+pre+o+': 새 그림을 받는다',q);if(pre===''&&has(p)){const s=size(art(p));ok(s[0]===w&&s[1]===h&&s[2],at+o+': 크기가 같다',s);if(has(o))ok(size(art(o))[0]===w&&size(art(o))[1]===h&&!fs.readFileSync(art(o)).equals(fs.readFileSync(art(p))),at+o+': 옛 파일은 그대로 남아 있다');}}
 for(const p of [...B.keep,B.dir+'walk_side6.webp'])ok(get('./'+p)==='./'+p,at+'그대로 둘 그림: '+p,get('./'+p));
 {const row=src.match(new RegExp(`(?:^|[ ,\\n])${B.kid}:\\{[^\\n]*\\}`))?.[0]||'',re=row.match(/size:\/((?:\\.|[^/])+)\//)?.[1];ok(!!re&&new RegExp(re).test('./'+B.dir+'walk_side6.webp'),at+'3D 가 새 시트에서 키를 잰다',re);ok(!!re&&!new RegExp(re).test('./assets/r2935/sloth-man/walk_side6.webp'),at+'다른 사람의 시트와 헷갈리지 않는다');
  const b=fs.readFileSync(art(B.glb)),J=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),names=(J.animations||[]).map(a=>a.name);ok(b.length<=B.max,at+'모델 용량',b.length);
  ok([...(B.own===0?[]:['greetS','form1S','form2S','kneelS'])/* 6~8부 보스는 제 큰 동작(인사·변신·무릎)이 아직 없다 */,...['idle','walk','atk1','atk2','cast','hit','death'].flatMap(c=>['S','F','B'].map(v=>c+v))].every(c=>names.includes(c)),at+'동작이 빠짐없이 있다',names.length);ok(require('node:crypto').createHash('sha256').update(b).digest('hex')!==B.was,at+'옛 모델이 아니다');}
 if(B.line){const body=L.slice(L.indexOf(`zone:'${B.line.zone}'`),L.indexOf(`zone:'${B.line.next}'`)),who=body.match(new RegExp(B.line.who+'=(\\{[^}]*\\})'))?.[1]||'';for(const w of B.line.want)ok(w.test(who),at+'등장 선화의 차림 '+w,who);}
 if(B.doll){const i=L.indexOf(`\nfunction ${B.doll.fn}(`),body=L.slice(i,L.indexOf('\nconst ',i));for(const w of B.doll.want)ok(i>0&&w.test(body),at+'등장 선화 인형의 차림 '+w);}
 if(B.scene){const t=rd('client-source/'+B.scene.file),i=t.indexOf(`zone:'${B.scene.zone}'`),body=t.slice(i,t.indexOf('// ─────',i)>0?t.indexOf('// ─────',i):undefined);for(const w of B.scene.want)ok(i>0&&w.test(body),at+'등장 선화의 차림 '+w);ok(rd('runtime-text/'+B.scene.file)===t,at+'선화 사본');}
 ok(has(B.dir)&&fs.readdirSync(art(B.dir)).length===B.files&&fs.readdirSync(art(B.dir)).every(f=>man.includes(B.dir+f)),at+`그림 ${B.files}장이 모두 목록에 있다`);}
{const MINE=['b02-boss@ep1b02','b03-boss@ep1b03',...Object.keys(BOSS)];ok(Object.keys(before).length===Object.keys(E).length&&Object.keys(before).every(k=>MINE.includes(k)||JSON.stringify(E[k])===JSON.stringify(before[k])),'표에 없는 몹의 그림 줄은 그대로');
 ok(rd('runtime-text/'+F)===rd('client-source/'+F),'runtime-text 사본');const html=rd('runtime-text/index.html'),tag=x=>html.indexOf('<script src="./'+x+'"></script>');ok(DATA.every(f=>tag(f)>0&&tag(f)<tag(F)),'그림 표가 모두 실린 뒤에 바꾼다(R1392 표가 뒤에 오면 백이온이 옛 그림으로 돌아간다)',DATA.map(f=>[f,tag(f)<tag(F)]));ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r96/qa/r2938/cast-cpu-check.cjs'),'CI 줄');}
console.log(`r2938 시대에 맞춘 보스: ${fail?'FAIL '+fail:'ALL PASS'} ${n}`);process.exit(fail?1:0);
