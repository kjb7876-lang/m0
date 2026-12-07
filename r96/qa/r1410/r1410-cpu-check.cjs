// R1410·R1411·R1412 HF 보스·중간보스 3D 3종 CPU 검사(제72문은 7분야 미달로 뺌, R1411 대수문장 02·R1412 한리안·R1414 합창체·R1425 백이온·R1426 교주 추가)(SW-R1354G 변경15 공격 v2, QA 3D 심사 9.0 통과 11-30).
//  ① 새 오버레이 mob-3d-hf-r1410.js: runtime-text 사본 같음, index.html 태그 1개(R1382 바로 뒤), verify 목록, 표 2종·보스 표시, 따로 설정 줄 없음, 기본 꺼짐.
//  ② R1396 키 하나: 끄면(기본) 3종 2D·오버레이 비활성, 켜면 3종 3D·오버레이 활성, 불면귀 마을 잠금 2D, webdriver(키 없음)는 예전 값(비활성).
//  ③ 새 GLB 2종: SHA-256 고정, 스킨 1개 이상, 오버레이가 고르는 클립(idle·walk|float·attack·hit·death), 3MB 이하.
//  ④ 동작 중 늘어남: R1339 stretch-check 통과.
const fs=require('fs'),path=require('path'),assert=require('assert'),cp=require('child_process'),crypto=require('crypto'),vm=require('vm');
const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..'),RT=path.join(R,'runtime-text'),CS=path.join(R,'client-source');let n=0;const ok=(c,m)=>{assert(c,m);n++;console.log('ok',m);};
const F='mob-3d-hf-r1410.js',src=fs.readFileSync(path.join(CS,F),'utf8');
ok(fs.existsSync(path.join(RT,F))&&fs.readFileSync(path.join(RT,F),'utf8')===src,'runtime-text 사본 같음');
const html=fs.readFileSync(path.join(RT,'index.html'),'utf8');
ok((html.match(/<script src="\.\/mob-3d-hf-r1410\.js"><\/script>/g)||[]).length===1&&/<script src="\.\/mob-3d-r1382\.js"><\/script>\n<script src="\.\/mob-3d-hf-r1410\.js"><\/script>/.test(html),'index.html 태그 1개, R1382 바로 뒤');
ok(html.indexOf('"./mob-3d-hf-r1410.js"')<html.indexOf('"./mob3d-master-r1396.js"'),'R1396 앞');
ok(fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8').includes("'mob-3d-hf-r1410.js'"),'verify 목록');
for(const [k,name] of [['computeCore','생체부트로더 연산핵'],['fallenKnight','타락천사 기사'],['greatGatekeeper02','대수문장 02'],['hanLian','이단의목사 한리안'],['networkChorus','네트워크 합창체'],['baekion','이단의목사 백이온'],['cultLeader','교만의 사이보그 교주'],['execCore','기계재판 집행핵']])ok((src.includes(k+":['assets/r1410/")||src.includes(k+":['assets/r1411/")||src.includes(k+":['assets/r1412/")||src.includes(k+":['assets/r1414/")||src.includes(k+":['assets/r1425/")||src.includes(k+":['assets/r1426/")||src.includes(k+":['assets/r1427/"))&&src.includes("'"+name+"',true]"),'표 '+k+' '+name+' 보스 표시');
// R1428: 변경20 3차 7종(사용자 12-07 7점대 적용, 파란불은 murder03 보스)
for(const [k,name,boss] of [['violetAngel', '보라검천사', true], ['restHarvester', '휴식 수확관 · 과로의 수문장', true], ['greatGatekeeper04', '대수문장 04', true], ['greatGatekeeper05', '대수문장 05', true], ['oblivionGravekeeper', '망각 묘지기 · 삭제된 선택', true], ['ledgerAuditor', '공실장부 당직감사', true], ['blueExecutor', '파란불', true], ['flameKnight', '호텔 화염기사', true]])ok(src.includes(k+":['assets/r1428/")&&src.includes("'"+name+"',"+boss+"]"),'표 '+k+' '+name);
ok(/^let on=false;/m.test(src)&&/storyworld\.r1410\.boss3d/.test(src),'기본 꺼짐');
ok(!/showSettings=function/.test(src),'따로 설정 줄 없음(R1396 키 하나)');
ok(/__STORYWORLD_MOB_DIM_R1385__\?\.active\?\.\('r1410',false\)/.test(src)&&/__STORYWORLD_MOB_DIM_R1385__\?\.use\?\.\('r1410',kid,/.test(src),'R1385/R1396 판정에 r1410 태그로 물음');
// ② R1396 판정
function load({webdriver=false,zone='ep1b01',ls={}}={}){const win={};const store=Object.assign({},ls);const room={id:zone,layer:'STORY'};
 const ctx={window:win,navigator:{webdriver},location:{search:''},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}},room,console};win.window=win;
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(fs.readFileSync(path.join(CS,f),'utf8'),ctx);return win.__STORYWORLD_MOB_DIM_R1385__;}
const K=['computeCore','fallenKnight','greatGatekeeper02','hanLian','networkChorus','baekion','cultLeader','execCore','violetAngel','restHarvester','greatGatekeeper04','greatGatekeeper05','oblivionGravekeeper','ledgerAuditor','blueExecutor','gate72','flameKnight'];
ok(src.includes("gate72:['assets/r1410/mb-ep1b01-gate72.glb'")&&src.includes("'교만의 잔향 · 제72문',true]")&&fs.readFileSync(path.join(CS,'mob3d-master-r1396.js'),'utf8').includes("'r1410:gate72':'3d'"),'제72문 다시 넣음(R1428 사용자 7점대 적용)');
{const D=load();ok(K.every(k=>D.use('r1410',k,true)===false)&&D.active('r1410',false)===false,'기본(끔) 3종 2D·비활성');}
for(const z of ['ep1b09','last301','kair06','cult03','cult02','cult04','cult06','ep1b01','ep1b07','dist01','kair04','kair07','kair08','kair09','murder02','murder03']){const D=load({zone:z,ls:{'storyworld.r1396.mob3d':'on'}});ok(K.every(k=>D.use('r1410',k,false)===true)&&D.active('r1410',false)===true,'켬 '+z+' 3종 3D·활성');}
{const D=load({zone:'last302',ls:{'storyworld.r1396.mob3d':'on'}});ok(D.use('r1410','fallenKnight',false)===false&&D.active('r1410',false)===false,'불면귀 마을 잠금 2D');}
{const D=load({webdriver:true});ok(D.active('r1410',false)===false&&D.use('r1410','computeCore',false)===false,'webdriver 예전 값(비활성)');}
// ③ GLB
const SHA={'assets/r1428/mb-ep1b07-flame-knight.glb':'40dd5c7fc4cc80f5985de424ae43c9f0a56ec5104b76092751a326bed45365cb','assets/r1410/mb-ep1b01-gate72.glb':'87ede52735d6bb5f71781485ab4665f7dd19ca6875a92465e24c0986240cd9ce','assets/r1428/mb-dist01-violet-angel.glb':'8d9d5c37fb1f0d94075007375931e2ea57a60b80f87dcf90fbd68a0112b125ff','assets/r1428/mb-kair04-rest-harvester.glb':'20e841368e6ce0ee1c6afa1c54a6a9b909d9159cefaa66455f1c3ddf416dcb91','assets/r1428/kair-great-04.glb':'7ceedfad357e790c396456367ca3d32ee9b9b1601d0d674524caaf27888c832b','assets/r1428/kair-great-05.glb':'fd80b0dc57788cdffaf7545f599f23b8651572e30e8f3d9ec1da16dd9f287b5a','assets/r1428/mb-kair09-oblivion-gravekeeper.glb':'0aacf6119c939a340a54173529105c66a4ebe319d061f98ddbb0530c20eb5c22','assets/r1428/mb-murder02-ledger-auditor.glb':'47b4ba10ce6ea7e617804c554c44be4c69d40039808963e394d59ef28f55e53a','assets/r1428/blue-executor.glb':'ff17121e0791b21f551b8b376f7e76a4ce9423f9df0b5c353aabc9e046cf2d22','assets/r1427/c106-mid-exec-core.glb':'d95d1c3b8a7682bab5c866e5e327d485648016b8789c117f0a3463400bb4bb6f','assets/r1426/c104-boss-cult-leader.glb':'a22cf3ebb4edbcacb9adb0cfaf087b6c86f333c59f42b6385b92ba8514c6197f','assets/r1425/c103-boss-baekion.glb':'992cadc6efd44f42ec9b28dbde60243000ddb16ebc474a1111e77de9d872e260','assets/r1410/l301-boss-fallen-knight.glb':'f45afe44044524816211dde1ed1d714dd8c3bb8dac3ea9eb2c81c0525ca8ad57','assets/r1410/mb-ep1b09-compute-core.glb':'cb614c7e767ed891875661df1f5950fdda055c6ac9ee7f26133c30a88b007a5c','assets/r1411/kair-great-02.glb':'4de38ebbb11b71cb06e8e0e031e9a7583e276256cb63edc8e30439b8ebe4fe6b','assets/r1412/c103-mid-hanlian.glb':'f647d71d85bf3245cc5ff19bb6de0ab343df256f9a1848901155e27b93754a0b','assets/r1414/c102-boss-network-chorus.glb':'5dceb07f932ef575b4d98d36114d73947f1c62a797a55694f0a15f32fdf5ff7b'};
function glb(f){const b=fs.readFileSync(f);assert.strictEqual(b.readUInt32LE(0),0x46546c67);const j=JSON.parse(b.slice(20,20+b.readUInt32LE(12)).toString('utf8'));return {b,anims:(j.animations||[]).map(a=>a.name),skins:(j.skins||[]).length};}
for(const [p,h] of Object.entries(SHA)){ok(src.includes("'"+p+"'"),p+' 오버레이가 가리킴');const g=glb(path.join(RT,p));ok(crypto.createHash('sha256').update(g.b).digest('hex')===h,p+' SHA-256');ok(g.skins>=1&&g.b.length<=3e6,p+' 스킨·3MB 이하');
 for(const re of [/^idle$/i,/^(walk|float)$/i,/^attack/i,/^hit$/i,/^death$/i])ok(g.anims.some(a=>re.test(a)),p+' 클립 '+re);}
// ④ 늘어남
const out=cp.execFileSync(process.execPath,[path.join(R,'qa','r1339','stretch-check.mjs'),...Object.keys(SHA).map(p=>path.join(RT,p))],{encoding:'utf8'});process.stdout.write(out);
ok(!/FAIL/.test(out),'늘어남 검사 17종 통과');
console.log('R1410 cpu-check PASS',n);
