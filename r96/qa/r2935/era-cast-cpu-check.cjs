// R2935 CPU 검사: 나태에 잠식된 남자를 요즘 한국의 젊은 남자로. 사용자 2026-12-26 "나태보스 현대한국인청년으로 연출하라니까 왜 중세중국버전으로 되어있냐 시대상에 안맞는 것들은 다시생성해".
//  ① 3D 모델이 새 인형이고 제 큰 동작 넷을 갖는다. ② 2D 시트 아홉 장이 새 그림이고 칸 규격이 맞다. ③ 옛 그림(승려풍 좌상·도사풍)을 부르는 길은 어디로 불러도 새 그림을 받는다(같은 크기).
//  ④ 다른 그림의 길은 그대로다(상대·절대 주소, 물음표 꼬리, 자산 서버로 돌리는 R1308 과 함께). ⑤ 등장 선화의 남자도 민소매 청년이다. ⑥ 태그 순서·공개 검증 목록·CI 줄·사본.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8'),F='era-cast-r2935.js';
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));};
/** webp 의 가로·세로·투명 여부(VP8X·VP8L·VP8) */
function size(f){const b=fs.readFileSync(f),t=b.toString('latin1',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3),(b[20]&16)>0];if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+(v>>14&0x3fff),(v>>28&1)>0];}return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff,false];}
const art=p=>path.join(R,'runtime-text',p),has=p=>fs.existsSync(art(p));
const src=fs.existsSync(path.join(R,'client-source',F))?rd('client-source/'+F):'';ok(!!src,'파일이 있다');
/** 브라우저 흉내: <img> 의 src 는 원형의 setter 로 들어온다. cdn 이면 R1308 을 먼저 싣는다 */
function world(o={}){const log=[];class HTMLImageElement{get src(){return this._s||'';}set src(v){this._s=String(v);log.push(this._s);}}
 class Element{setAttribute(k,v){this[k==='src'?'_s':k]=String(v);log.push(k+'='+v);}}Object.setPrototypeOf(HTMLImageElement.prototype,Element.prototype);
 const W={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,RegExp,URL,URLSearchParams,isFinite,Symbol,Promise,performance:{now:()=>0},setTimeout:()=>1,console,HTMLImageElement,Element,Image:HTMLImageElement,localStorage:{getItem:()=>null,setItem(){}},location:{hostname:o.host||'127.0.0.1',href:o.root||'http://127.0.0.1:4396/m0/',search:''},document:{baseURI:o.root||'http://127.0.0.1:4396/m0/',createElement:()=>({getContext:()=>null})}};W.window=W;vm.createContext(W);
 if(o.cdn)vm.runInContext(rd('client-source/asset-route-r1308.js'),W);
 vm.runInContext("var time=0,room={id:'ep1b02',enemies:[]},player={x:3,y:3},ctx={commands:[]};function addImage(){}function readyImage(p){return {ready:true,image:{src:p,naturalWidth:3072,naturalHeight:512}};}function project(x,y){return {x,y};}function drawEnemy(){}",W);
 for(const f of ['mob-dir-art-r1377-data.js','mob-2d-r1395-data.js'])vm.runInContext(rd('client-source/'+f),W);W.before=JSON.stringify(W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies);if(src)vm.runInContext(src,W);
 W.get=p=>{log.length=0;const i=new HTMLImageElement();i.src=p;return log[log.length-1];};return W;}
const W=world(),API=W.__STORYWORLD_ERA_CAST_R2935__,E=W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,KEY='b02-boss@ep1b02',D=E[KEY];
// ② 시트
{const NEED={idle_side:6,walk_side:6,atk_side:6,hit_side:3,death_side:6,walk_up:4,atk_up:6,walk_down:4,atk_down:6};ok(D&&D.name==='나태에 잠식된 남자'&&D.full===1&&D.anyRef===1&&D.cell===512&&D.vis>=300&&D.vis<=420,'표 한 줄의 규격',D&&D.vis);
 for(const [k,c] of Object.entries(NEED)){const S=D?.sheets?.[k],p=S?.path||'';ok(S?.n===c&&p.startsWith('assets/r2935/sloth-man/')&&has(p),k+': 새 그림이 있다',p);if(!has(p)||!p)continue;const [w,h,a]=size(art(p));ok(w===512*c&&h===512&&a,`${k}: ${c}칸, 투명 바탕`,[w,h,a]);ok(fs.statSync(art(p)).size<260000,k+': 260 KB 안',fs.statSync(art(p)).size);
  ok(S.feet?.length===c&&S.feet.every(v=>v>=(k==='death_side'?420:460)/* 짐이 바닥으로 무너지는 그림은 발 아래로도 내려가므로 칸 아래쪽을 비워 둔다 */&&v<=500&&v===S.feet[0]),k+': 칸마다 같은 발 줄',S.feet);}
 const old=JSON.parse(W.before);ok(Object.keys(old).length===Object.keys(E).length&&Object.keys(old).every(k=>k===KEY||/assets\/r2935\//.test(JSON.stringify(E[k]))/* 뒤에 다시 그린 보스는 제 검사가 본다(r2937, 바뀐 줄 전체 목록은 r2938) */||JSON.stringify(E[k])===JSON.stringify(old[k])),'다른 몹의 그림 줄은 그대로');}
// ③ 옛 그림 길
const g='assets/generated-v31224/actors-normalized/',OLD={...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/b02-boss-p${i}.webp`,[388,443]])),'assets/r1163/bosses/b02-idle6.webp':[1536,256],'assets/r1163/bosses/b02-hit4.webp':[1024,256],'assets/r380/mobs/sloth-burden-man-v1.webp':[2048,256],'assets/sw0014/b02-boss-gait.webp':[1884,344],
 ...Object.fromEntries(['walk_side6','atk_side6','idle_side6','atk_up6','atk_down6'].map(f=>[`assets/r1377/b02-boss-ep1b02/${f}.webp`,[3072,512]])),...Object.fromEntries(['walk_up4','walk_down4'].map(f=>[`assets/r1377/b02-boss-ep1b02/${f}.webp`,[2048,512]])),
 ...Object.fromEntries(['walk_side6','atk_side6','atk_up6','atk_down6'].map(f=>[`assets/r1395/005-man-consumed-by-sloth/${f}.webp`,[3072,512]])),...Object.fromEntries(['walk_up4','walk_down4'].map(f=>[`assets/r1395/005-man-consumed-by-sloth/${f}.webp`,[2048,512]])),
 ...Object.fromEntries(['3aeb0a8a10c3_boss_sloth_human','62f51ebe2d08_boss_sloth_demon','6718d030af34_sloth-rain','8aaae586168d_sloth-idle','adbd7642c323_sloth-attack','f1962e5893b4_sloth-hit'].map(f=>[g+f+'.webp',[672,384]]))};
const GOOD=/^(assets\/r2935\/sloth-man\/|assets\/generated-v31224\/actors-normalized\/(4d4341de35e5_ep1b02_sloth_man_phase0|756dc911bd4f_sloth-human-attack)\.webp$)/;
ok(Object.keys(OLD).length===27,'옛 그림 스물일곱 장',Object.keys(OLD).length);
for(const [o,[w,h]] of Object.entries(OLD)){const q=W.get('./'+o),p=q.replace(/^\.\//,'');ok(GOOD.test(p),o+': 새 그림을 받는다',q);if(p.startsWith('assets/r2935/')&&has(p)){const s=size(art(p));ok(s[0]===w&&s[1]===h&&s[2],o+': 크기가 같다',s);if(has(o))ok(crypto.createHash('sha256').update(fs.readFileSync(art(o))).digest('hex')!==crypto.createHash('sha256').update(fs.readFileSync(art(p))).digest('hex'),o+': 다른 그림이다');}else if(p.startsWith('assets/generated'))ok(w===672&&h===384,o+': 크기가 같다');else ok(false,o+': 그림 파일이 있다',p);}
// ④ 주소의 생김새와 다른 그림
{const o='assets/r1395/005-man-consumed-by-sloth/walk_side6.webp',N='assets/r2935/sloth-man/walk_side6.webp',root='http://127.0.0.1:4396/m0/';
 ok(W.get(o)===N,'상대 주소');ok(W.get('./'+o)==='./'+N,'점 붙은 상대 주소');ok(W.get(root+o)===root+N,'절대 주소');ok(W.get('./'+o+'?v=3')==='./'+N+'?v=3','물음표 꼬리',W.get('./'+o+'?v=3'));
 for(const p of ['./assets/r1395/063-ep1b03-long-snake-shadow/walk_side6.webp','./assets/r104/bosses/b03-boss-p1.webp','./assets/r2935/sloth-man/walk_side6.webp','data:image/png;base64,AAAA','blob:http://x/1','','./assets/r1163/bosses/b02-idle6.webp.bak'])ok(W.get(p)===p,'그대로 둔다: '+p.slice(0,50),W.get(p));
 {const i=new W.HTMLImageElement();let e=null;try{i.src=undefined;i.src=null;i.src=new URL(root+o);}catch(x){e=x;}ok(!e&&i._s===root+N,'이상한 값에도 멈추지 않고, 주소 객체도 알아본다',[String(e),i._s]);}
 {const i=new W.HTMLImageElement();i.setAttribute('src','./'+o);ok(i._s==='./'+N,'setAttribute 로 넣어도 새 그림',i._s);i.setAttribute('alt',o);ok(i.alt===o,'다른 속성은 그대로');}
 const pub='https://kjb7876-lang.github.io/m0/',C=world({cdn:1,host:'kjb7876-lang.github.io',root:pub});ok(C.get('./'+o)==='https://storyworld-m0-assets.pages.dev/'+N,'공개 주소: 새 그림은 자산 서버에서 받는다',C.get('./'+o));ok(C.get('./assets/r1462/sn08/walk_side6.webp')==='https://storyworld-m0-assets.pages.dev/assets/r2935/sn08/walk_side6.webp','공개 주소: 사념체의 새 그림도 자산 서버에서 받는다',C.get('./assets/r1462/sn08/walk_side6.webp'));
 {const i=new C.HTMLImageElement();i.src='./'+o;ok(i.crossOrigin==='anonymous','자산 서버 그림은 캔버스를 더럽히지 않게 받는다',i.crossOrigin);}
 // R1308 방식: 새 그림 폴더가 39 MB 라 Pages 남은 자리(R1446 ③, 50 MB 이상)를 넘긴다. 주소를 바꾸는 표, 자산 서버 목록, Pages 에서 빼는 목록 셋이 함께 맞아야 공개판에서 그림이 사라지지 않는다
 {const DIR='assets/r2935/',RT=JSON.parse(rd('client-source/asset-route-r1308.js').match(/const ROUTED=(\[[^\]]*\])/)[1].replace(/'/g,'"')),EX=JSON.parse(rd('pages-exclude.json')),CDN=JSON.parse(rd('asset-cdn.json')),e=EX.exclude.find(x=>x.prefix===DIR),M=JSON.parse(rd('runtime-manifest.json')).files.filter(f=>f.path.startsWith(DIR));
  ok(RT.includes(DIR),'주소를 바꾸는 표에 있다');ok(CDN.prefixes.includes(DIR),'자산 서버 목록에 있다');ok(!!e&&/R1308/.test(e.reason)&&/Cloudflare/.test(e.reason),'Pages 에서 빼는 목록에 까닭과 함께 있다');ok(M.length>=17&&M.every(f=>f.bytes<=CDN.limits.maxFileBytes),'한 파일 크기 한도 안',M.length);
  ok(rd('runtime-text/asset-route-r1308.js')===rd('client-source/asset-route-r1308.js'),'자산 주소 표의 사본');}
 ok(/pages\.dev\/assets\/r1395\/063/.test(C.get('./assets/r1395/063-ep1b03-long-snake-shadow/walk_side6.webp')),'공개 주소: 다른 그림은 하던 대로');
 ok(/pages\.dev\/assets\/generated-v31224\/actors-normalized\/4d4341de35e5/.test(C.get('./'+g+'3aeb0a8a10c3_boss_sloth_human.webp')),'공개 주소: 남는 옛 그림은 자산 서버에서',C.get('./'+g+'3aeb0a8a10c3_boss_sloth_human.webp'));
 ok(API&&Object.isFrozen(API)&&API.swap('./'+o)==='./'+N,'창구');}
// ① 3D
{const row=rd('client-source/boss3d-kinds-b.js').match(/ slothMan:\{[^\n]*\}/)?.[0]||'',re=row.match(/size:\/((?:\\.|[^/])+)\//)?.[1];ok(!!re&&new RegExp(re).test('./assets/r2935/sloth-man/walk_side6.webp'),'3D 가 새 시트에서 키를 잰다',re);
 const f=art('assets/r1590/ep1b02-boss-sloth-man.glb'),b=fs.readFileSync(f),J=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),names=(J.animations||[]).map(a=>a.name);ok(b.length<=1.62e6,'모델 1.62 MB 안',b.length);
 ok(['greetS','form1S','form2S','kneelS',...['idle','walk','atk1','atk2','cast','hit','death'].flatMap(c=>['S','F','B'].map(v=>c+v))].every(c=>names.includes(c)),'동작 스물다섯',names.length);
 ok((J.nodes||[]).some(q=>q.name==='load')&&(J.nodes||[]).some(q=>q.name==='bag'),'등짐과 봉투가 따로 움직이는 새 인형');}
// ⑤ 등장 선화
{const L=rd('client-source/lineart-scenes-r882.js'),man=L.match(/zone:'ep1b02'[\s\S]*?MAN=(\{[^}]*\})/)?.[1]||'';ok(/robe:'uniform'/.test(man)&&/sleeve:'#[0-9a-f]{6}'/.test(man)&&!/HATS\.patient/.test(man)&&!/robe:'(coat|long)'/.test(man),'긴 겉옷이 아니라 민소매와 바지',man);
 const body=L.slice(L.indexOf("zone:'ep1b02'"),L.indexOf("zone:'ep1b03'"));ok((body.match(/figure\(\w+,MAN\)/g)||[]).length===2,'일어선 뒤에도 같은 청년');ok(!/ell\(-60,-128,17,20\)/.test(body),'뿔 난 검은 머리는 없다');
 ok(/거대한 반인반요가 그 안에 존재하고 있었다/.test(body)&&/녹슨 냉장고를 내 쪽으로 던지고 있었다/.test(body),'글은 그대로');}
// ⑥ 연결
{const html=rd('runtime-text/index.html'),at=x=>html.indexOf('<script src="./'+x+'"></script>');ok(at(F)>at('mob-2d-r1395-data.js')&&at('mob-2d-r1395-data.js')>0&&html.split(F).length===2,'태그는 한 번, 그림 표 뒤',[at('mob-2d-r1395-data.js'),at(F)]);
 ok(fs.existsSync(path.join(R,'runtime-text',F))&&rd('runtime-text/'+F)===src,'runtime-text 사본');ok(fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8').includes("'"+F+"'"),'공개 검증 목록');ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r96/qa/r2935/era-cast-cpu-check.cjs'),'CI 줄');
 const man=rd('runtime-manifest.json');ok(fs.existsSync(art('assets/r2935/sloth-man'))&&fs.readdirSync(art('assets/r2935/sloth-man')).every(f=>man.includes('assets/r2935/sloth-man/'+f)),'그림이 모두 목록에 있다');}
console.log(`r2935 시대에 맞춘 인물: ${fail?'FAIL '+fail:'ALL PASS'} ${n}`);process.exit(fail?1:0);
