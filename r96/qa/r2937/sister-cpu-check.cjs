// R2937 CPU 검사: 호텔 부매니저 · 레비아탄(ep1b03)을 정본의 누나로. 정본 "금 간 안경을 쓴 누나가 나타나고 있었다. 그녀의 목에는 시꺼먼 뱀이 감겨 있었다."
//  ① 3D 모델이 새 인형이고 동작 스물다섯을 갖는다. ② 2D 시트 아홉 장이 새 그림이고 칸 규격이 맞다. ③ 옛 그림을 부르는 길은 같은 크기의 새 그림을 받는다(다듬은 사본 r99·r425·r700 도).
//  ④ 다른 그림과 다른 몹은 그대로. 뱀으로 바뀐 모습(초현실)도 그대로. ⑤ 등장 선화의 누나도 올린 머리에 검은 정장. ⑥ CI 줄과 목록.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8'),F='era-cast-r2935.js';
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));};
/** webp 의 가로·세로·투명 여부(VP8X·VP8L·VP8) */
function size(f){const b=fs.readFileSync(f),t=b.toString('latin1',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3),(b[20]&16)>0];if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+(v>>14&0x3fff),(v>>28&1)>0];}return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff,false];}
const art=p=>path.join(R,'runtime-text',p),has=p=>fs.existsSync(art(p)),NEW='assets/r2935/leviathan/',KEY='b03-boss@ep1b03',MINE=['b02-boss@ep1b02',KEY];
const log=[];class HTMLImageElement{get src(){return this._s||'';}set src(v){this._s=String(v);log.push(this._s);}}
const W={Math,String,Number,Array,Object,JSON,Map,Set,RegExp,URL,HTMLImageElement,console};W.window=W.globalThis=W;vm.createContext(W);
for(const f of ['mob-dir-art-r1377-data.js','mob-2d-r1395-data.js'])vm.runInContext(rd('client-source/'+f),W);
const T=W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,before=JSON.parse(JSON.stringify(T.enemies));vm.runInContext(rd('client-source/'+F),W);
const E=T.enemies,D=E[KEY],API=W.__STORYWORLD_ERA_CAST_R2935__,get=p=>{const i=new HTMLImageElement();i.src=p;return i._s;};
// ② 시트
{const NEED={idle_side:6,walk_side:6,atk_side:6,hit_side:3,death_side:6,walk_up:4,atk_up:6,walk_down:4,atk_down:6};ok(D&&D.name==='호텔 부매니저 · 레비아탄'&&D.full===1&&D.anyRef===1&&D.cell===512&&D.vis>=360&&D.vis<=420,'표 한 줄의 규격',D&&[D.name,D.vis]);
 for(const [k,c] of Object.entries(NEED)){const S=D?.sheets?.[k],p=S?.path||'';ok(S?.n===c&&p.startsWith(NEW)&&has(p),k+': 새 그림이 있다',p);if(!p||!has(p))continue;const [w,h,a]=size(art(p));ok(w===512*c&&h===512&&a,`${k}: ${c}칸, 투명 바탕`,[w,h,a]);ok(fs.statSync(art(p)).size<260000,k+': 260 KB 안',fs.statSync(art(p)).size);
  ok(S.feet?.length===c&&S.feet.every(v=>v>=470&&v<=495&&v===S.feet[0]),k+': 칸마다 같은 발 줄',S.feet);}
 ok(D&&D.vis>=before[KEY].vis*.93&&D.vis<=before[KEY].vis*1.07,'키는 옛 그림과 7% 안',[before[KEY].vis,D&&D.vis]);
 ok(Object.keys(before).length===Object.keys(E).length&&Object.keys(before).every(k=>MINE.includes(k)||/assets\/r2935\//.test(JSON.stringify(E[k]))/* 뒤에 다시 그린 보스(r2938) */||JSON.stringify(E[k])===JSON.stringify(before[k])),'다른 몹의 그림 줄은 그대로');}
// ③ 옛 그림 길
const g='assets/generated-v31224/actors-normalized/',d7='assets/r1395/007-leviathan-hotel-assistant-manager/',OLD={...Object.fromEntries(['walk_side6','atk_side6','atk_up6','atk_down6'].map(f=>[d7+f+'.webp',[3072,512]])),...Object.fromEntries(['walk_up4','walk_down4'].map(f=>[d7+f+'.webp',[2048,512]])),
 'assets/r620/bosses/b03-idle6.webp':[4032,384],'assets/r620/bosses/b03-hit4.webp':[2688,384],'assets/r1029/float/1a8ca2c5759b-ep1b03-envy-sister-phase0.webp':[4016,256],[g+'1a8ca2c5759b_ep1b03_envy_sister_phase0.webp']:[672,384],[g+'9f845f4d58bf_envy-human-attack.webp']:[672,384],
 ...Object.fromEntries(['r99','r425','r700'].map(r=>[`assets/${r}/clean/${g}9f845f4d58bf_envy-human-attack.webp`,[672,384]]))};
for(const [o,[w,h]] of Object.entries(OLD))for(const pre of ['','./','http://127.0.0.1:4396/m0/','https://cdn.example/x/']){const q=get(pre+o+'?v=1'),p=q.slice(pre.length).replace('?v=1','');ok(q.startsWith(pre+NEW)&&has(p),pre+o+': 새 그림을 받는다',q);if(pre===''&&has(p)){const s=size(art(p));ok(s[0]===w&&s[1]===h&&s[2],o+': 크기가 같다',s);if(has(o))ok(!fs.readFileSync(art(o)).equals(fs.readFileSync(art(p))),o+': 옛 파일은 남아 있고 그림이 다르다');}}
// ④ 그대로 둘 것
for(const p of [g+'4a74058f0b58_envy-attack.webp',g+'d86588f05438_envy-idle.webp',g+'e40217032c7a_boss_envy_human.webp',g+'9101cdeb2394_boss_envy_demon.webp','assets/r1395/008-cracked-comparison-afterimage/walk_side6.webp','assets/r1395/063-ep1b03-long-snake-shadow/walk_side6.webp','assets/r99/clean/'+g+'756dc911bd4f_sloth-human-attack.webp',NEW+'walk_side6.webp','assets/r99/clean/'+g+'adbd7642c323_sloth-attack.webp'])ok(get('./'+p)==='./'+p,'그대로 둔다: '+p.slice(-60),get('./'+p));
ok(API.names.includes('나태에 잠식된 남자')&&API.names.includes('호텔 부매니저 · 레비아탄'),'이름',API.names);ok(/\/sloth-man\/walk_side6/.test(get('./assets/r1395/005-man-consumed-by-sloth/walk_side6.webp')),'나태의 길도 그대로 산다');
// ① 3D
{const row=rd('client-source/boss3d-kinds-b.js').match(/ leviathan:\{[^\n]*\}/)?.[0]||'',re=row.match(/size:\/((?:\\.|[^/])+)\//)?.[1];ok(!!re&&new RegExp(re).test('./'+NEW+'walk_side6.webp'),'3D 가 새 시트에서 키를 잰다',re);ok(!!re&&!new RegExp(re).test('./assets/r2935/sloth-man/walk_side6.webp'),'나태의 시트와 헷갈리지 않는다');
 const b=fs.readFileSync(art('assets/r1590/ep1b03-boss-leviathan.glb')),J=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),names=(J.animations||[]).map(a=>a.name);ok(b.length<=1.15e6,'모델 1.15 MB 안',b.length);
 ok(['greetS','form1S','form2S','kneelS',...['idle','walk','atk1','atk2','cast','hit','death'].flatMap(c=>['S','F','B'].map(v=>c+v))].every(c=>names.includes(c)),'동작 스물다섯',names.length);ok(require('node:crypto').createHash('sha256').update(b).digest('hex')!=='d1175d084bd5838db1836f3c0f2fa80be2c972469b26a202e5e0bcf67adfedbb','초록 뱀을 두른 남자의 모델이 아니다');}
// ⑤ 등장 선화
{const L=rd('client-source/lineart-scenes-r882.js'),body=L.slice(L.indexOf("zone:'ep1b03'"),L.indexOf("zone:'ep1b04'")),sis=body.match(/SIS=(\{[^}]*\})/)?.[1]||'';ok(/hat:BUN\b/.test(sis)&&/robe:'uniform'/.test(sis)&&/legs:'#/.test(sis)&&!/dress|HAIRL/.test(sis),'올린 머리에 검은 정장 바지',sis);
 ok(/금 간 안경을 쓴 누나가 나타나고 있었다/.test(body)&&/그녀의 목에는 시꺼먼 뱀이 감겨 있었다/.test(body),'글은 그대로');ok(/hat:HAIRL/.test(L.slice(L.indexOf("zone:'ep1b05'"))),'서윤의 긴 머리는 그대로');}
// ⑥ 연결
{ok(rd('runtime-text/'+F)===rd('client-source/'+F)&&rd('runtime-text/lineart-scenes-r882.js')===rd('client-source/lineart-scenes-r882.js'),'runtime-text 사본');ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r96/qa/r2937/sister-cpu-check.cjs'),'CI 줄');
 const man=rd('runtime-manifest.json');ok(has(NEW)&&fs.readdirSync(art(NEW)).length===14&&fs.readdirSync(art(NEW)).every(f=>man.includes(NEW+f)),'그림 열넷이 모두 목록에 있다');}
console.log(`r2937 정본의 누나: ${fail?'FAIL '+fail:'ALL PASS'} ${n}`);process.exit(fail?1:0);
