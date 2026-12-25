// R1651 3D 버튼을 켜면 새 그림을 가진 보스·몹이 처음 30장면쯤 3분의 1 크기로 서 있다가 갑자기 커지던 버그 CPU 검사.
//  까닭: 3D 오버레이 열 개는 옛 그림 이름(k.size·k.test)으로만 2D 몸 키를 재고, 이름이 안 맞으면 30장면을 기다린 뒤에야 아무 그림이나 잰다.
//        R1377 새 그림은 이름이 다르므로 그동안 크기를 모른 채(기본 60px) 세웠다. 새 그림의 몸 키는 R1377 lookOf 가 첫 장면부터 안다.
//  실제 파일(R1326·R1385·R1389·R1396)을 vm 에서 돌려 오버레이가 몸을 세우기 직전에 부르는 prep 의 답과 targetU 를 본다.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/';let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('  x',m);}},near=(a,b,m,tol=.02)=>ok(Number.isFinite(a)&&Math.abs(a/b-1)<=tol,m+' ('+a+' / '+b+')');
const KEY='storyworld.r1396.mob3d',TILE=34,ZOOM=.8,PPU=TILE*ZOOM*Math.sqrt(1.5);
// px = 화면에 보이는 2D 몸 키. lookOf 는 px/zoom 을 돌려준다(R1377 keepLook).
function load({webdriver=false,set='on',room={id:'ep1b06',layer:'STORY'},look={},zoom=ZOOM,proj={tile:TILE,zoom:ZOOM},art=true}={}){
 const store=set==null?{}:{[KEY]:set},win={};
 if(art)win.__STORYWORLD_MOB_DIR_ART_R1377__={lookOf:id=>{const px=look[id];if(px==='throw')throw Error('look');return px===undefined?null:{path:'assets/r1395/x.webp',h:px/zoom};}};
 if(proj)win.__STORYWORLD_PHASE1__={controller:{state:{three:{T:{},scene:{},projection:proj}}}};
 const ctx={window:win,navigator:{webdriver},location:{search:''},room,zoom,modal:null,storyScene:null,started:true,console,performance:{now:()=>1000},setInterval:()=>({unref(){}}),localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(fs.readFileSync(CS+f,'utf8'),ctx);
 return {D:win.__STORYWORLD_MOB_DIM_R1385__,look,room,win};}
const body=(id='boss',over={})=>({id,kind:'mammon',born:100,hs:[],target:NaN,...over}),foe=(over={})=>({id:'boss',name:'맘몬',hp:100,boss:true,...over});
const prep=(t,i,e=foe(),dead=false,frame=101,tag='r1330')=>t.D.prep(tag,i,e,dead,frame);

// 1) 정상: 3D 를 켠 이야기 지역, 새 그림 보스 → 첫 장면부터 2D 와 같은 키
{const t=load({look:{boss:118}}),i=body();ok(prep(t,i)!==false,'첫 장면부터 3D 로 선다');near(i.targetU*PPU,118,'첫 장면 키 = 2D 몸 키');}
// 2) 처음 몇 장면 2D 키가 자라는 동안(R1435 보스 1.6배 맞추기) 따라간다
{const t=load({look:{boss:100}}),i=body();prep(t,i,foe(),false,101);t.look.boss=125;prep(t,i,foe(),false,102);near(i.targetU*PPU,125,'재기 전에는 2D 키를 따라감');
 // 3) 오버레이가 스스로 잰 뒤에는 그 값을 덮지 않는다
 i.hs.push(3.1);i.targetU=3.1;prep(t,i,foe(),false,131);ok(i.targetU===3.1,'잰 값은 그대로');}
// 4) 확대·축소가 달라도 같은 몸 크기
{const a=load({look:{boss:118}}),b=load({look:{boss:236},zoom:ZOOM*2,proj:{tile:TILE,zoom:ZOOM*2}}),i=body(),j=body();prep(a,i);prep(b,j);near(i.targetU,j.targetU,'줌과 무관한 값');}
// 5) 새 그림이 없는 몹(옛 그림만 있는 몹)은 예전처럼 오버레이가 스스로 잰다. 이야기는 기다리지 않는다(R1781 규칙 그대로)
{const t=load(),i=body();ok(prep(t,i)===true&&!Number.isFinite(i.targetU),'모르면 손대지 않음');}
{const t=load(),i=body('boss',{targetU:3,hs:[3]});ok(prep(t,i)===true&&i.targetU===3,'옛 그림으로 첫 장면에 잰 몹은 그대로');}
// 6) 경계: 이상한 값은 쓰지 않고 멈추지도 않는다
for(const [m,o] of [['키 0',{look:{boss:0}}],['키 NaN',{look:{boss:NaN}}],['키 음수',{look:{boss:-5}}],['무한대',{look:{boss:Infinity}}],['lookOf 오류',{look:{boss:'throw'}}],['투영 없음',{look:{boss:118},proj:null}],['투영 줌 0',{look:{boss:118},proj:{tile:TILE,zoom:0}}],['새 그림 층 없음',{art:false}]]){
 const t=load(o),i=body();let r;try{r=prep(t,i);}catch(e){r='throw '+e.message;}ok(r===true&&!(i.targetU>0),m+' → 예전 그대로 '+r);}
{const t=load({look:{boss:118}});let r;try{r=prep(t,{id:'boss',kind:'mammon',born:100},null);}catch(e){r='throw';}ok(r===true,'몹 정보가 없어도 멈추지 않음');}
// 7) 죽은 몸은 기다리지 않는다(죽음 연출이 안 사라지게)
{const t=load(),i=body();ok(prep(t,i,foe({hp:0}),true,101)!==false,'죽은 몸은 바로');}
// 8) 크기 배율을 따로 가진 모델(일흔두 번째 인장 잔류체 1.3배)은 첫 장면도 그 배율
{const t=load({look:{boss:100}}),i=body('boss',{kind:'seal'});prep(t,i,foe(),false,101,'r1317');near(i.targetU*PPU,130,'인장 잔류체 1.3배');
 const src=fs.readFileSync(CS+'mob-3d-r1317.js','utf8'),L=[...src.matchAll(/^ (\w+):\[.*size:([\d.]+)/gm)].map(m=>m[1]+':'+m[2]);ok(L.join()==='seal:1.3','오버레이 표의 배율과 같음 '+L);}
// 9) 회귀: 자동 검사(legacy) 길은 예전 그대로
{const t=load({webdriver:true,set:null,look:{boss:118}}),i=body();ok(prep(t,i)!==false&&!Number.isFinite(i.targetU),'legacy 는 손대지 않음');}
// 10) 회귀: 무한생존은 같은 종류가 이미 잰 크기를 먼저 쓴다(R1783)
{const t=load({room:{id:'home',survivalR600:{roster:{normal:[]}}},look:{b:200}}),a=body('a',{targetU:2.5,hs:[2.5]});prep(t,a,foe({id:'a'}));const b=body('b');ok(prep(t,b,foe({id:'b'}))!==false&&b.targetU===2.5,'무한생존 먼저 잰 크기 '+b.targetU);
 const c=body('c',{kind:'other'});ok(prep(t,c,foe({id:'c'}))===false,'무한생존 처음 보는 종류는 2D 로 기다림');
 t.look.d=118;const d=body('d',{kind:'third'});ok(prep(t,d,foe({id:'d'}))===true,'무한생존도 새 그림 키를 알면 바로');near(d.targetU*PPU,118,'무한생존 첫 장면 키');}
// 11) 회귀: 무한의 탑은 늘 3D(모른다고 2D 로 바꾸지 않는다), 알면 첫 장면부터 제 크기
{const t=load({set:'off',room:{id:'tower',towerR1431:true}});ok(prep(t,body())!==false,'탑은 늘 3D');}
{const t=load({set:'off',room:{id:'tower',towerR1431:true},look:{boss:118}}),i=body();prep(t,i);near(i.targetU*PPU,118,'탑도 첫 장면부터 제 크기');}
// 12) 오버레이 열 개가 모두 '잰 뒤, 세우기 전'에 prep 을 부르고 그 뒤에 targetU 를 화면 키로 바꾼다
for(const f of ['mob-3d-r1316','mob-3d-r1317','mob-3d-r1322','mob-3d-r1322c','mob-3d-r1329','mob-3d-r1330','mob-3d-r1338','mob-3d-r1343','mob-3d-r1382','mob-3d-hf-r1410']){
 const s=fs.readFileSync(CS+f+'.js','utf8'),a=s.lastIndexOf('measure2D(i,b.rows)'),b=s.indexOf('.prep?.(',a),c=s.indexOf('i.target=i.targetU*pxPerUnit(r)',b),d=s.indexOf('place(i,r,',c);ok(a>0&&b>a&&c>b&&d>c,f+' 부르는 순서');
 ok(/function pxPerUnit\(r\)\{const p=r\.projection;return p\.tile\*p\.zoom\*Math\.sqrt\(1\.5\);\}/.test(s),f+' 화면 배율 식');
 const rt=ROOT+'/r96/runtime-text/'+f+'.js';ok(!fs.existsSync(rt)||fs.readFileSync(rt,'utf8')===s,f+' 배포본 같음');}
ok(fs.readFileSync(ROOT+'/r96/runtime-text/mob3d-master-r1396.js','utf8')===fs.readFileSync(CS+'mob3d-master-r1396.js','utf8'),'배포본 같음');
console.log('R1651 pass '+pass+' fail '+fail);process.exit(fail?1:0);
