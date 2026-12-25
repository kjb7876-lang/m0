// R1336 3D 영웅 투명화 고침(사용자 영상 11-26: 기억사수·EGO 가 EGO 각성·보호막·막기 중, 걸을 때도 3D 몸이 투명해짐).
// 원인(헤드리스 실측): 그림 출처 끝에 ':<자르기>:<번호>:hero:<영웅>' 표지가 붙어 EGO 오라·보호막(barrier-sigil) 같은
//  영웅 몫 이펙트도 영웅 이름을 품는다 → R1302 가 그 이펙트를 가장 큰 '몸'으로 뽑아 3D 불투명도를 이펙트 알파(.21~.65)로 낮춘다.
// hwando-3d-r1302.js 는 해시 고정(R1310 검사)이라 손대지 않고, R1302 가 명령을 읽기 바로 앞(CommandScene.render 바깥)에서
//  3D 몸이 보이는 동안 그 이펙트들을 먼저 뺀다. R1302 도 원래 그 이펙트를 '몸'으로 골라 숨기던 것이라 화면에 남는 것은 같고,
//  몸 고르기만 진짜 몸(그림 경로에 영웅 이름이 있거나 캔버스 몸)으로 돌아온다.
//  EGO 는 출처 표지가 원래 영웅(hwando)이라 R1302 가 못 숨기던 보호막·문양도 3D 몸 앞 흰 막이 되므로 같이 뺀다.
// R1363(사용자 11-27 "각성영웅 ego 몸체 깜빡임"): EGO 2D 몸(R1176 ego2d 시트)은 동작·방향이 바뀔 때 앞 시트를 .5 → 0 으로 흐리며
//  새 시트와 겹쳐 그린다. R1302 는 이름으로 고른 몸 후보 중 가장 큰 한 장의 알파를 3D 몸 불투명도로 쓰므로, 사라지는 앞 시트가
//  더 크면 3D 몸이 1 → .5 → 0 → 1 로 깜빡였다(헤드리스 실측, 환도는 시트가 하나라 그대로 1). 몸 후보로 뽑힌 명령은 모두 2D 에서
//  빠지므로(R1302) 그 후보들의 알파를 후보 중 가장 큰 값으로 맞춰 넘긴다 — 2D 그림은 그대로, 3D 몸만 겹쳐 그린 몸 전체의 불투명도를 따른다.
// R1787(사용자 12-23 "모든영웅전수조사"): 렌더러를 감싸는 차례는 켤 때마다 다르다. R409 테두리가 R1113 몸 바꾸기보다 나중에 돌면 페르소나의 몸·보호막 경로가
//  둘 다 'r409:outline:…:hero:lauren' 으로 덮여 여기서도 R1302 에서도 못 가렸다 → R1302 가 '테두리 친 것 중 가장 큰 그림'인 보호막을 몸으로 골라
//  2D 몸이 3D 위에 남고 3D 는 보호막의 투명도(.26)로 옅어졌다. 바꿔 끼운 몸은 r1113, 물들인 이펙트는 r1113tint 표지로 가린다(차례와 상관없음).
// R1787 원인 2: 소환된 영웅(윤서하 평행세계 R949·EGO R R1157·헌터 분대 R952)도 표지 없는 2D 영웅 그림으로 같은 목록에 섞인다. 그 영웅이 엔진 자세를
//  그리는 순간 '진짜 몸이 정해졌다(exact)'로 읽어 조종 영웅의 보호막을 안 걸렀고, 윤서하의 3D 가 .17 까지 옅어졌다 → 몸은 조종 영웅 자리에 있는 그림에서만 찾는다
//  (R949·R952 는 id 까지 같아 자리로만 가릴 수 있다).
// R1603(12-23): 방어막(r1027/barrier.webp)도 몸 표지(spatialRole body·r350Lifted)를 달 때가 있다(가려져 앞으로 끌어올린 영웅이 막는 중에 맞음).
//  그때 R1302 는 더 큰 방어막을 몸으로 뽑아 3D 영웅이 방어막 투명도를 따라 옅어진다. 페르소나는 주소 없는 캔버스 몸보다 테두리 친 방어막이
//  더 커서 같은 일이 난다 → 진짜 몸이 있는 장면에서만, 그림 주소에 영웅 이름이 없는 것의 표지를 떼어 이펙트로 남긴다(settle).
// 끄기: localStorage storyworld.r1336.heroFx3d = off. API __STORYWORLD_HERO_FX3D_R1336__.
(()=>{'use strict';
if(window.__STORYWORLD_HERO_FX3D_R1336__)return;
const REV='r1363-hero-fx-3d-6',KEY='storyworld.r1336.heroFx3d';
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const SIGIL_BEHIND=/(?:barrier-sigil|\/r1027\/barrier|\/r1139\/ego\/shield)\.(?:webp|png)$/i; // R1787: EGO 방패는 R1302 가 '가장 큰 영웅 그림'으로 골라 3D 몸의 기준이 되던 것(어차피 숨겨지던 그림)
const stats={settled:0,frames:0,named:0,steadied:0,lastSteady:0,removed:0,removedSigil:0,lastRemoved:0,lastHero:null,errors:0,lastError:null};
const imagePath=c=>{const s=String(c?.sourcePath||'');const m=s.match(/^.*?\.(?:webp|png|jpe?g|avif|gif)(?=$|[:?#])/i);return m?m[0]:s.replace(/:hero:[^:]*$/,'');};
// R1302 assetKey 와 같은 식.
const assetKey=value=>{try{return decodeURIComponent(new URL(String(value||''),document.baseURI).pathname).replace(/^\//,'');}catch(_){return String(value||'').replace(/^\.\//,'');}};
let look={t:-1,hero:null};const done=new WeakSet(),apart=new WeakSet();
function r1302(){const R=window.__STORYWORLD_HWANDO3D_R1302__;if(!R||!R.on())return null;const now=performance.now();if(now-look.t>250){look.t=now;try{const i=R.inspect();look.hero=i.ready?i.hero:null;}catch(_){look.hero=null;}}return look.hero;}
// 조종 영웅을 그린 자리. R1788: 때릴 때 내딛는 동안(R1553)은 그림만 판정 자리보다 앞에 있다.
function seat(){let p=null,o=null;try{p=player;}catch(_){}const x=Number(p?.x),y=Number(p?.y);try{o=window.__STORYWORLD_HIT_IMPACT_R1553__?.lunged?.();}catch(_){}const dx=Number(o?.[0]),dy=Number(o?.[1]);return Number.isFinite(dx+dy)?[x+dx,y+dy]:[x,y];}
// R1787: 조종 영웅 자리(R1302 actorRows 와 같은 .002칸)의 그림만. 자리를 모르거나 맞는 것이 없으면 모두.
function mine(rows){const [x,y]=seat();if(!Number.isFinite(x+y))return rows;const at=rows.filter(c=>Math.hypot(Number(c.owner.x)-x,Number(c.owner.y)-y)<.002);return at.length?at:rows;}
// R1363: R1302 heroCommands 의 이름 고르기(named)와 같은 후보 — exact·marked 가 있으면 R1302 가 그것만 고르므로 손대지 않는다.
function steady(commands,hero){
 if(!hero||!Array.isArray(commands))return 0;let all=[];for(const c of commands)if(c?.kind==='image'&&c.owner?.kind==='hero'&&!c.owner.r350&&!c.owner.r945Clone&&!c.owner.r720Ally)all.push(c);all=mine(all);if(all.length<2)return 0;
 if(all.some(c=>c.owner.bodyPath&&assetKey(c.sourcePath)===assetKey(c.owner.bodyPath)))return 0;
 if(all.some(c=>(c.spatialRole==='body'||c.r350Lifted)&&(c.mutable||String(c.sourcePath||'').includes(hero))))return 0;
 const named=all.filter(c=>c.mutable||String(c.sourcePath||'').includes(hero));if(named.length<2)return 0;
 const top=Math.max(...named.map(c=>Math.max(0,Math.min(1,c.style?.globalAlpha??1))));let n=0;
 for(const c of named)if((c.style?.globalAlpha??1)<top){c.style={...(c.style||{}),globalAlpha:top};n++;}if(n)stats.steadied++;return n;}
// R1787: 테두리에 덮인 페르소나 몸(R1113 이 바꿔 끼운 그림)에 이름을 되찾아 준다. 그림(image·immutableTint)은 그대로다.
//  페르소나 화면에서는 소환된 라우렌도 페르소나 그림으로 바뀌어 이름이 같다 → 배치 영웅(R1512)과 같은 표지를 붙여 R1302 가 먼저 그린 소환 영웅을 몸으로 고르지 않게 한다.
function nameSwapped(heroImgs,body){for(const c of heroImgs)if(!body.includes(c))c.owner={...c.owner,r720Ally:true,r945Clone:true};
 for(const c of body)if(c.r1113&&!c.r1113tint&&!String(c.sourcePath||'').includes('persona')){c.sourcePath='r1113:persona:'+c.sourcePath;stats.named++;}}
// R1787: 2D 영웅 그림은 깊이 없는 층(3번 패스)에 그려져, 조종 영웅 뒤에 선 소환·배치 영웅이 3D 몸을 덮었다
//  → 뒤에 선 영웅의 그림을 몹과 같은 깊이 층(spatialRole 'body')으로 보낸다. 앞에 선 영웅은 원래대로 3D 앞에 그려진다.
//  R2061: 조종 중인 EGO 자신(r1048own)은 뺀다 — 점멸로 미끄러지는 동안엔 보이는 자리가 판정 자리보다 뒤라 자기를 소환 영웅으로 보고 깊이 표지를 달았고, 2D 그림이 3D 몸 위에 남았다.
const NOT_BODY=/barrier|sigil|\/sig-|aura|glow|shield|trail|\/fx\//i,DOME=/barrier|sigil|shield/i,BEHIND=.05,STUCK=.015,LIFT=.006;
function sink(commands,hero){if(!hero||!Array.isArray(commands))return 0;const [px,py]=seat(),line=px+py;if(!Number.isFinite(line))return 0;
 //  R2062: 제 몸 깊이로 보낸 그림은 카메라를 보고 선 판이라 발 아래로 내려온 만큼 땅속에 들어가 안 보인다. 윤서하의 큰 연기·폭발이 발 높이에서 반듯하게 잘려
 //   화면을 가로지르는 선이 생겼다 → 발(몸 그림의 아래 끝)보다 키의 6% 넘게 내려오는 이펙트는 바닥에 눕힌다.
 const low=c=>{let y=-Infinity;const see=P=>{if(Array.isArray(P))for(const p of P)if(p[1]>y)y=p[1];};if(c.points)see(c.points);else if(Array.isArray(c.paths))for(const p of c.paths)see(p?.points);return y;};
 const back=[],tall=c=>Math.abs(c.points[3][1]-c.points[0][1]),theirs=(c,o)=>c?.kind==='image'&&o?.kind==='hero'&&!o.r350&&!(o.r945Clone&&!o.r720Ally)&&!c.r1048own;
 commands.forEach((c,i)=>{const o=c?.owner;if(!theirs(c,o)||c.r1113tint||!(Number(o.x)+Number(o.y)<line-BEHIND)||NOT_BODY.test(imagePath(c)))return;
  let b=back.find(v=>v.id===o.id&&v.x===o.x&&v.y===o.y);if(!b)back.push(b={id:o.id,x:o.x,y:o.y,top:0,poses:[],n:0,room:Math.min(.045,(line-o.x-o.y-.01)/2)});b.poses.push([i,tall(c)]);b.top=Math.max(b.top,tall(c));});
 if(!back.length)return 0;for(const b of back){b.first=b.poses.find(v=>v[1]>=b.top*.75)[0];b.floor=low(commands[b.first])+b.top*.06;}
 // 그 영웅 자리에 그린 것을 모두 함께 보낸다: 자세가 겹쳐 바뀌면 두 자세 다, 후광·깃털·칼 궤적도. 몸부터는 그린 차례대로 아주 조금씩 앞에 두어 같은 깊이에서 점무늬로 섞이지 않게 한다.
 //  몸보다 먼저 그린 이펙트(발밑 고리·뒤 빛)는 바닥에 눕힌다. 보호막 돔·이름표·글자는 원래대로 둔다.
 commands.forEach((c,i)=>{const o=c?.owner,body=theirs(c,o);if(!body&&(o?.kind!=='effect'||o.r350||o.groundAligned||c.kind!=='image'&&c.kind!=='fill'&&c.kind!=='stroke'||/:tag:/.test(String(o.id))))return;
  const b=back.find(v=>Math.abs(o.x-v.x)<STUCK&&Math.abs(o.y-v.y)<STUCK);if(!b||body&&DOME.test(imagePath(c)))return;
  if(!body&&(i<b.first||low(c)>b.floor)){c.owner={...o,groundAligned:true};return;}
  const s=i<b.first?-LIFT:Math.min(b.room,LIFT*b.n++);if(s)c.owner={...o,x:b.x+s,y:b.y+s};c.spatialRole='body';});
 return back.length;}
// R2062: EGO W '월섬 회천'의 큰 먹 십자가(R1034, 영웅 자리 것)는 0.7초 동안 3D 몸 위에 겹쳐, 온몸을 도는 베기가 뿌옇게 묻혔다
//  → 바닥에 눕힌 그림으로 내보내 몸 뒤에 보이게 한다. 화면 자리·크기·진하기는 그대로고, 분신 일곱의 십자가는 예전 그대로다. R1614: 같은 기술을 쓰는 환도도 3D 몸이면 같게 한다.
function lay(commands,hero){if(hero!=='ego'&&hero!=='hwando'||!Array.isArray(commands))return 0;let n=0;for(const c of commands)if(c?.r1034Main&&c.owner&&c.owner.groundAligned!==true){c.owner={...c.owner,groundAligned:true};n++;}return n;}
// R1603: 방어막처럼 몸 표지만 얻어 단 그림을 이펙트로 돌려놓는다(그림은 그대로 그려진다). 돌려놓은 수를 돌려준다.
function settle(commands,hero){
 if(!hero||!Array.isArray(commands))return 0;let all=[];for(const c of commands)if(c?.kind==='image'&&c.owner?.kind==='hero'&&!c.owner.r350&&!c.owner.r945Clone&&!c.owner.r720Ally)all.push(c);all=mine(all);if(all.length<2)return 0;
 if(all.some(c=>c.owner.bodyPath&&assetKey(c.sourcePath)===assetKey(c.owner.bodyPath)))return 0;
 const real=c=>c.mutable||imagePath(c).includes(hero),fileless=c=>!/\.(?:webp|png|jpe?g|avif|gif)$/i.test(imagePath(c)),body=all.some(real),canvas=!body&&all.some(c=>c.r409Outlined==='hero'&&fileless(c)&&!c.r1113tint);/* R1607: 물들인 이펙트(방어막)만 캔버스면 몸이 아니다(페르소나 그림을 받기 전 바탕 몸) */if(!body&&!canvas)return 0;let n=0;
 for(const c of all){if(real(c)||canvas&&fileless(c))continue;const s=String(c.sourcePath||''),named=s.includes(hero);
  if(body?!(named&&(c.spatialRole==='body'||c.r350Lifted)):!(named||c.r409Outlined==='hero'))continue;
  c.sourcePath=s.replace(/:hero:[^:]*$/,':hero');if(c.r409Outlined==='hero')c.r409Outlined='hero-fx';apart.add(c);n++;}
 if(n)stats.settled+=n;return n;}
// commands 를 제자리에서 고친다(R1302 와 같은 방식). 뺀 수를 돌려준다.
function filter(commands,hero){
 if(!hero||!Array.isArray(commands))return 0;let n=0;
 // R1787: 결계 원의 가림 유령·앞그림(R350·R448)은 원래 그림이 어떻게 됐든 뺀다 — R1139 가 EGO 보호막을 바꾸는 순서가 켤 때마다 달라, 유령만 옛 원으로 남던 것.
 for(let i=commands.length-1;i>=0;i--){const c=commands[i];if(c?.kind==='image'&&c.owner?.r350&&/^r(350|448):(ghost|over):/.test(String(c.key))&&SIGIL_BEHIND.test(imagePath(c))){commands.splice(i,1);n++;}}
 const heroImgs=[];for(const c of commands)if(c?.kind==='image'&&c.owner?.kind==='hero'&&!c.owner.r350&&!c.owner.r945Clone&&!c.owner.r720Ally)heroImgs.push(c);
 if(!heroImgs.length)return n;const body=mine(heroImgs);
 // R1302 heroCommands 고르기 순서를 따른다: bodyPath 와 같은 행(exact)·몸 표지(marked)가 있으면 R1302 가 그것만 몸으로 골라
 //  알파가 맞고 이펙트도 2D 로 남는다 → 아무것도 안 뺀다. 이름(named) 고르기로 갈 때만 이펙트가 몸 후보로 섞인다.
 if(body.some(c=>c.owner.bodyPath&&assetKey(c.sourcePath)===assetKey(c.owner.bodyPath)))return n;
 if(body.some(c=>(c.spatialRole==='body'||c.r350Lifted)&&(c.mutable||String(c.sourcePath||'').includes(hero))))return n;
 const persona=hero==='persona';if(persona)nameSwapped(heroImgs,body);
 // 진짜 몸이 이 프레임에 있어야 R1302 가 3D 를 그린다 — 없으면 2D 그대로(아무것도 빼지 않음).
 if(!body.some(c=>c.mutable||imagePath(c).includes(hero)&&!SIGIL_BEHIND.test(imagePath(c))||persona&&c.r409Outlined==='hero'&&!c.r1113tint))return n;
 const drop=new Set();
 for(const c of heroImgs){if(c.mutable||apart.has(c))continue;const p=imagePath(c),full=String(c.sourcePath||'');
  if(SIGIL_BEHIND.test(p)||persona&&c.r409Outlined==='hero'&&c.r1113tint){drop.add(c);stats.removedSigil++;continue;}
  // 출처 표지로만 영웅 이름을 품은 이펙트(그림 경로에는 영웅 이름 없음) = R1302 가 몸 후보로 뽑아 숨기던 것.
  //  R1787: 소환된 영웅의 몸에도 부른 영웅의 표지가 붙는다 → 조종 영웅 자리의 것만 뺀다(윤서하 평행세계 영웅들이 통째로 안 보이던 것).
  if(!p.includes(hero)&&full.includes(hero)&&body.includes(c))drop.add(c);}
 if(!drop.size)return n;
 // R1785: 뺀 그림을 R350·R448 이 덧그린 유령·앞그림(열쇠 앞에 접두어)도 같이 뺀다 — 결계 원의 유령만 남아 영웅 둘레에 뿌연 덩어리로 보이던 것.
 const ghosts=new Set();for(const c of drop)if(c.key!=null)for(const pre of ['r350:ghost:','r448:ghost:','r448:over:'])ghosts.add(pre+c.key);
 for(let i=commands.length-1;i>=0;i--){const c=commands[i];if(drop.has(c)||c?.owner?.r350&&c.key!=null&&ghosts.has(String(c.key)))commands.splice(i,1);}
 return n+drop.size;}
function wrap(){try{
 const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,scene=r?.commands;
 if(!scene||typeof scene.render!=='function')return;
 const cur=scene.render;if(cur.__r1336fx||done.has(scene))return; // 바깥에 다른 감싸기가 서도 다시 감싸지 않는다(장면마다 한 번).
 if(!cur.__r1304)return; // R1302 가 먼저 감싼 뒤 그 바깥에 선다(R1302 는 __r1304 표지를 보고 다시 감싸지 않는다).
 const w=function(commands){if(on){try{stats.frames++;const hero=r1302();stats.lastHero=hero;settle(commands,hero);const n=filter(commands,hero);stats.lastRemoved=n;stats.removed+=n;stats.lastSteady=steady(commands,hero);stats.lastSunk=sink(commands,hero);stats.lastLaid=lay(commands,hero);}catch(e){stats.errors++;stats.lastError=String(e&&e.message||e);}}return cur.apply(this,arguments);};
 w.__r1304=true;w.__r1336fx=true;scene.render=w;done.add(scene);
}catch(e){stats.errors++;stats.lastError=String(e&&e.message||e);}}
setInterval(wrap,400);wrap();
window.__STORYWORLD_HERO_FX3D_R1336__=Object.freeze({revision:REV,steady,settle,on:()=>on,set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},filter,imagePath,inspect:()=>({revision:REV,on,wrapped:(()=>{const sc=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.commands;return !!sc&&done.has(sc);})(),...stats})});
})();
