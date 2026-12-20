// R1509 탑 완전 3D 영웅 최신 모델 — CPU/정적 검사
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let n=0,bad=0;const ok=(m,c,x)=>{n++;if(!c){bad++;console.log('FAIL',m,x!==undefined?JSON.stringify(x).slice(0,300):'');}};
const src=rd('client-source/tower-hero-model-r1509.js');const win={localStorage:{getItem:()=>null}};vm.runInNewContext(src,{window:win,fetch:()=>{throw Error('no')},document:{baseURI:'http://x/'},URL,Promise,Number,Map,Set,Array,Object,String,JSON,Math,Error});
const H=win.__STORYWORLD_TOWER_HERO_R1509__;ok('① API',!!H&&typeof H.heroGltf==='function'&&typeof H.dress==='function'&&typeof H.arm==='function');
// ② 본편 hwando-3d-r1302.js 의 HEROES 공격 클립·HELD 표와 같은 값
const s02=rd('client-source/hwando-3d-r1302.js');
for(const [id,clip] of Object.entries(H.pure.ATTACK)){ok('② 공격 클립 '+id,new RegExp(id+":\\{glb:[^}]*attack:'"+clip+"'").test(s02),clip);}
const held=/const HELD=\{([\s\S]*?)\n\};/.exec(s02);ok('② HELD 표 찾음',!!held);
if(held){const t=eval('({'+held[1]+'})');for(const id of Object.keys(t))ok('② HELD '+id,JSON.stringify(t[id])===JSON.stringify(H.pure.HELD[id]),{main:t[id],ours:H.pure.HELD[id]});ok('② HELD 영웅 수',Object.keys(t).length===Object.keys(H.pure.HELD).length);}
// ③ heldVisual: 소켓 아래 이름 맞는 비스킨 메시만
const node=(name,parent,extra)=>({name,parent,isMesh:false,...extra});const sock=node('Weapon_Socket_R',null),w=node('gunner_Weapon',sock),m=node('mesh_1',w,{isMesh:true,isSkinnedMesh:false,material:{}});
ok('③ 소켓 아래 옛 무기 숨김',H.pure.heldVisual(m,'gunner')==='gunner_Weapon');ok('③ 스킨 메시는 안 숨김',H.pure.heldVisual({...m,isSkinnedMesh:true},'gunner')===null);
ok('③ 소켓 밖이면 안 숨김',H.pure.heldVisual({...m,parent:node('gunner_Weapon',null)},'gunner')===null);ok('③ 없는 영웅 표',H.pure.heldVisual(m,'persona')===null);
// ④ 끄기
const w2={localStorage:{getItem:k=>k==='storyworld.r1509.towerHero'?'off':null}};vm.runInNewContext(src,{window:w2,localStorage:w2.localStorage,fetch,document:{baseURI:'http://x/'},URL,Promise,Number,Map,Set,Array,Object,String,JSON,Math,Error});
ok('④ 끄기 = dress false',w2.__STORYWORLD_TOWER_HERO_R1509__.dress({},{traverse(){}},'gunner')===false&&w2.__STORYWORLD_TOWER_HERO_R1509__.off());
// ⑤ 연결
const tw=rd('client-source/tower-full3d-r1487.js');ok('⑤ 탑이 heroGltf 로 읽음',/HM\(\)\.heroGltf\(loader,h,heroGlb\(h\)\)/.test(tw));ok('⑤ 탑이 dress·arm 부름',/hm\.dress\(T,heroG\.scene,hid\)/.test(tw)&&/hm\.arm\(T,heroG\.scene,hid\)/.test(tw));
ok('⑤ dress 가 actor(키 맞춤) 앞, arm 이 뒤',tw.indexOf('hm.dress(T,heroG.scene')<tw.indexOf('const hero=actor(T,heroG')&&tw.indexOf('hm.arm(T,heroG.scene')>tw.indexOf('const hero=actor(T,heroG'));
ok('⑤ runtime-text 사본 같음',rd('runtime-text/tower-full3d-r1487.js')===tw&&rd('runtime-text/tower-hero-model-r1509.js')===src);
ok('⑤ 탑이 자리 잡은 뒤 frame(두 손·시위) 부름',/MO\(\)\.place\(h,\{[^}]*\},R\.t\);if\(HM\(\)\)HM\(\)\.frame\(h,\{attacking:H\.atkT>=0,atkT:H\.atkT\}\);/.test(tw));
ok('⑤ frame API',typeof H.frame==='function');
const html=rd('runtime-text/index.html');ok('⑥ 스크립트 태그(R1503 뒤)',html.indexOf('tower-hero-model-r1509.js')>html.indexOf('tower-motion-r1503.js')&&html.indexOf('tower-motion-r1503.js')>0);
ok('⑥ 공개 확인 목록',/tower-hero-model-r1509\.js/.test(fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8')));
ok('⑥ 실행 목록',/tower-hero-model-r1509\.js/.test(rd('runtime-manifest.json'))&&/tower-hero-model-r1509\.js/.test(rd('runtime-inputs.json')));
console.log(bad?'R1509 CPU FAIL '+bad+'/'+n:'R1509 CPU 통과 '+n);process.exit(bad?1:0);
