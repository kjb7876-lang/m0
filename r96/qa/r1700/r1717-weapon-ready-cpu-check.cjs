/* R1717 영웅이 보이는 첫 장면부터 무기를 쥐고 있다 — CPU 검사(진짜 three.js 장면 나무, 화면 검증 아님. GPU·실기기 미검증).
 *  옛것: 무기를 붙일 몸을 20번 그릴 때마다 한 번만 찾았다. 한 장면에 세 번쯤 그리므로 영웅을 바꾸면 최대 7장면 동안 맨손이었다.
 *  CI 의 SW-0027 '같은 장면을 두 번 더 그려 견주기'도 이 때문에 떨어졌다(실제 장면은 맨손, 곧바로 다시 그린 장면은 칼을 쥠).
 *  그대로여야 하는 것: 안 보이는 영웅의 무기는 받지 않는다, 새 몸(R1600)은 건드리지 않는다, 한 번 붙인 것은 다시 만들지 않는다,
 *  못 받으면 5초 뒤에 다시 받는다(R1413), 붙일 뼈가 없는 몸은 장면마다 다시 뒤지지 않는다. */
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{pathToFileURL}=require('url');
const R=path.join(__dirname,'..','..'),rows=[],ok=(n,p,d)=>{rows.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+String(JSON.stringify(d)).slice(0,300)));};
const HERO='hero-weapons-3d-r1313.js',SLAYER='slayer-blade-3d-r1309.js',read=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');

const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
for(const f of [HERO,SLAYER]){const b=fs.readFileSync(path.join(R,'runtime-text',f));ok(f+' 배포 사본·목록 해시가 원본과 같다',b.toString('utf8')===read(f)&&man.get(f)===crypto.createHash('sha256').update(b).digest('hex')&&!b.includes(13));}
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1700/r1717-weapon-ready-cpu-check.cjs'));

(async()=>{
const T=await import(pathToFileURL(path.join(R,'..','docs','vendor','three','build','three.module.js')).href);
// 무기 GLB 대신: 칼끝 표시가 있는 상자 하나. 파일마다 이름을 달리해 누구 무기인지 본다.
const weapon=url=>{const g=new T.Group();g.name='glb:'+url;const m=new T.Mesh(new T.BoxGeometry(.1,1,.1),new T.MeshStandardMaterial());const tip=new T.Object3D();tip.name='BladeTip';tip.position.set(0,1,0);g.add(m,tip);return g;};
const loader={GLTFLoader:class{async parseAsync(d){return{scene:weapon(d.url)};}}},IMPORT="import('./vendor/three/examples/jsm/loaders/GLTFLoader.js')";
for(const f of [HERO,SLAYER])ok(f+' 는 GLB 읽는 도구를 한 곳에서 부른다(검사가 갈아 끼우는 자리)',read(f).split(IMPORT).length===2);
const rest=async()=>{for(let i=0;i<12;i++)await new Promise(k=>setImmediate(k));};

function game(file){
 const g={console,Math,JSON,Promise,Error,URL,Number,Object,now:0,fetched:[],down:false,document:{baseURI:'https://game/m0/'}};
 g.performance={now:()=>g.now};g.window=g;g.timers=[];g.setInterval=f=>{g.timers.push(f);return 0;};
 g.fetch=async url=>{g.fetched.push(url);if(g.down)return{ok:false,status:503};return{ok:true,arrayBuffer:async()=>({url,byteLength:9})};};
 const scene=new T.Scene();g.__STORYWORLD_PHASE1__={controller:{state:{three:{scene,T}}}};
 vm.createContext(g);g.__loader=async()=>loader;new vm.Script(read(file).replace(IMPORT,'__loader()'),{filename:file}).runInContext(g);g.timers.forEach(f=>f());
 // 렌더러가 그릴 때마다 부르는 자리. 그 직후 모습이 그 번에 찍히는 그림이다.
 const pass=(n=1)=>{for(let i=0;i<n;i++)scene.onBeforeRender();};
 return{g,scene,pass};}
function body(id,{socket=true}={}){
 const group=new T.Group();group.name='r1305-'+id+'-3d-shared';const model=new T.Group();model.name='r1305-'+id+'-3d-model';group.add(model);
 if(socket)for(const n of ['Weapon_Socket','Weapon_Socket_L','Weapon_Socket_R']){const b=new T.Bone();b.name=n;model.add(b);}
 const held=new T.Mesh(new T.BoxGeometry(.05,1,.05),new T.MeshStandardMaterial());held.position.y=.5;model.getObjectByName('Weapon_Socket_R')?.add(held);
 return group;}
const armed=group=>{const all=[];group.traverse(o=>{if(/^r1313-.*-weapon$|^r1309-slayer-greatsword$/.test(o.name))all.push(o);});return all.length;};

const RT=vm.runInNewContext('('+read(HERO).match(/const RETRY=(\[[^\]]*\])/)[1]+')');
const heroes=(()=>{const{g}=game(HERO);return g.__STORYWORLD_HERO_WEAPONS_R1313__.heroes();})();
ok('무기 표의 영웅 일곱을 모두 본다',heroes.length===7,heroes);

// ── 무기를 이미 받아 둔 뒤 ──
for(const id of heroes){const{g,scene,pass}=game(HERO);
 const first=body(id);scene.add(first);pass();await rest();pass();const loaded=g.fetched.length;scene.remove(first);
 // 몇 번째 그리기에서 새 몸이 나타나든(0~20) 그 번부터 쥐고 있다
 const late=[];for(let k=0;k<=20;k++){pass(k);const b=body(id);scene.add(b);pass();if(armed(b)!==1)late.push(k);scene.remove(b);pass();}
 ok(id+' 는 나타난 첫 번 그리기부터 무기를 쥔다',!late.length,{맨손이던_시점:late});
 ok(id+' 무기는 한 번만 받는다',loaded===1&&g.fetched.length===1,g.fetched);}

// ── 처음 보는 영웅: 다 받은 바로 다음 그리기 ──
{const{g,scene,pass}=game(HERO),b=body('hunter');pass(3);scene.add(b);pass();
 ok('처음 보인 그 번에 무기를 받으러 간다',g.fetched.length===1,g.fetched);await rest();pass();ok('다 받으면 바로 다음 번에 쥔다',armed(b)===1);
 const n=g.__STORYWORLD_HERO_WEAPONS_R1313__.inspect().builds;pass(200);ok('쥔 뒤에는 200번 더 그려도 다시 만들지 않는다',g.__STORYWORLD_HERO_WEAPONS_R1313__.inspect().builds===n&&n===1&&armed(b)===1);}

// ── 영웅 바꾸기: 앞 영웅은 숨고 다음 영웅이 나타난다 ──
{const{scene,pass}=game(HERO),a=body('michaela'),b=body('hwando');scene.add(a,b);b.visible=false;pass();await rest();pass();a.visible=false;b.visible=true;pass();await rest();pass();
 const c=body('hwando');scene.remove(b);b.visible=false;c.visible=false;scene.add(c);pass(5);
 ok('안 보이는 몸에는 붙이지 않는다',armed(c)===0);c.visible=true;pass();ok('다시 지은 몸도 보이는 첫 번에 쥔다',armed(c)===1);
 c.visible=false;a.visible=true;pass();ok('앞 영웅으로 돌아가도 무기는 하나다',armed(a)===1);}

// ── 그대로여야 하는 것 ──
{const{g,scene,pass}=game(HERO),b=body('neon');b.visible=false;scene.add(b);pass(60);await rest();ok('안 보이는 영웅의 무기는 받지 않는다',g.fetched.length===0,g.fetched);}
{const{g,scene,pass}=game(HERO),b=body('lauren');g.__STORYWORLD_HERO_R1600__={own:x=>x===b};scene.add(b);pass(60);await rest();pass(60);ok('제 무기가 있는 새 몸(R1600)은 건드리지 않는다',armed(b)===0&&g.fetched.length===0);}
{const{g,scene,pass}=game(HERO);scene.add(body('persona'),body('seoha'),new T.Group());pass(60);await rest();ok('무기 표에 없는 영웅은 지나친다',g.fetched.length===0&&g.__STORYWORLD_HERO_WEAPONS_R1313__.inspect().errors===0);}
{const{g,scene,pass}=game(HERO),b=body('gunner');g.down=true;scene.add(b);pass();await rest();pass(300);await rest();
 ok('못 받으면 기다리는 동안 다시 부르지 않는다',g.fetched.length===1,g.fetched.length);g.now=RT[0]-1;pass(3);await rest();const early=g.fetched.length;g.now=RT[0];g.down=false;pass();await rest();pass();
 ok('5초가 되면 다시 받아 바로 쥔다',early===1&&g.fetched.length===2&&armed(b)===1,{early,n:g.fetched.length,쥠:armed(b)});}
{const{g,scene,pass}=game(HERO),b=body('ego',{socket:false});scene.add(b);pass();await rest();let looked=0;const model=b.children[0],get=model.getObjectByName;model.getObjectByName=function(n){if(n==='Weapon_Socket_R')looked++;return get.call(this,n);};
 pass(210);ok('붙일 뼈가 없는 몸은 장면마다 다시 뒤지지 않는다(210번에 12번 이하)',looked>=1&&looked<=12,looked);
 const s=new T.Bone();s.name='Weapon_Socket_R';model.add(s);pass(21);ok('뼈가 생기면 스물한 번 안에 쥔다',armed(b)===1);}

// ── 슬레이어 대검(예전 몸으로 돌아갔을 때): 같은 기다림이 있었다 ──
{const{g,scene,pass}=game(SLAYER),b=body('slayer');scene.add(b);pass();ok('슬레이어: 처음 그릴 때 대검을 받으러 간다',g.fetched.length===1,g.fetched);await rest();pass();ok('슬레이어: 다 받으면 바로 다음 번에 쥔다',armed(b)===1);
 const late=[];let prev=b;for(let k=0;k<=20;k++){pass(k);const n=body('slayer');scene.remove(prev);scene.add(n);pass();if(armed(n)!==1)late.push(k);prev=n;}
 ok('슬레이어: 다시 지은 몸도 첫 번 그리기부터 쥔다',!late.length,{맨손이던_시점:late});ok('슬레이어: 대검은 한 번만 받는다',g.fetched.length===1);}
{const{g,scene,pass}=game(SLAYER),b=body('slayer');g.__STORYWORLD_HERO_R1600__={own:x=>x===b};scene.add(b);pass(60);await rest();ok('슬레이어: 새 몸(R1600)은 건드리지 않는다',armed(b)===0&&g.fetched.length===0);}
{const{g,scene,pass}=game(SLAYER),b=body('slayer');g.down=true;scene.add(b);pass();await rest();pass(100);ok('슬레이어: 못 받으면 되풀이해 부르지 않는다',g.fetched.length===1&&armed(b)===0,g.fetched.length);}

const bad=rows.filter(v=>!v).length;console.log(bad?`R1717 FAIL ${bad}/${rows.length}`:`R1717 ALL OK ${rows.length}`);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL '+(e.stack||e));process.exit(1);});
