// R1625 구역 벽 그림의 '도착 순서' 검사 — CPU 검사(화면 검증 아님).
//  정원 묶음(ep1b03)을 빌린 구역에서 울타리 그림(hedge.webp)이 전용 벽 그림보다 늦게 도착하면 전용 벽을 덮어썼다:
//  게임을 새로 열고 처음 들어간 RC-2 가 회색 골목 벽 대신 울타리로 보였다(두 번째부터는 정상). 실제 파일의 함수를 그대로 돌려 본다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const RT=path.join(__dirname,'../../runtime-text'),src=fs.readFileSync(path.join(RT,'world-outdoor-r99.js'),'utf8');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)));};
const a=src.indexOf(' let hedgeRow=null;'),b=src.indexOf(' function paintGround(',a);ok('울타리 벽 함수를 찾았다',a>0&&b>a);
// 가짜 그림: load() 를 부를 때 도착한다
function make(){const pics=[];class Image{constructor(){pics.push(this);}load(){this.onload&&this.onload();}}
 const canvas=()=>({width:0,height:0,getContext:()=>({drawImage(){}})}),T={CanvasTexture:class{constructor(c){this.image=c;this.userData={};}},SRGBColorSpace:1,LinearMipmapLinearFilter:1,LinearFilter:1,ClampToEdgeWrapping:1};
 const box=vm.createContext({Image,document:{createElement:canvas},stats:{},fail:e=>{throw e;}});vm.runInContext(src.slice(a,b)+';globalThis.hedge=hedgeFace;',box);
 const wall=()=>({map:null,hex:null,color:{setHex(v){this.owner.hex=v;}},needsUpdate:false}),W=wall();W.color.owner=W;
 const r={T,disposed:false,wallMaterial:W,spatialResources:new Set()},own=()=>{W.map={userData:{r118Tile:true}};W.color.setHex(0xd6e2f2);};
 return{box,pics,r,W,own};}
{const m=make();m.box.hedge(m.r,m.W);m.own();m.pics[0].load();ok('울타리가 전용 벽보다 늦게 도착해도 전용 벽 그림이 남는다',m.W.map?.userData?.r118Tile===true&&m.W.hex===0xd6e2f2,{r118:!!m.W.map?.userData?.r118Tile,hex:m.W.hex?.toString(16)});}
{const m=make();m.box.hedge(m.r,m.W);m.pics[0].load();const h=m.W.map;m.own();ok('울타리가 먼저 도착하면 그 위에 전용 벽이 온다',!!h&&!h.userData.r118Tile&&m.W.map.userData.r118Tile===true);}
{const m=make();m.box.hedge(m.r,m.W);m.pics[0].load();m.own();m.box.hedge(m.r,m.W);ok('이미 받아 둔 울타리도 전용 벽을 다시 덮지 않는다',m.W.map.userData.r118Tile===true&&m.W.hex===0xd6e2f2);}
{const m=make();m.box.hedge(m.r,m.W);m.pics[0].load();ok('회귀: 전용 벽이 없는 정원(악마화 나무의 정원)은 그대로 울타리 벽이다',!!m.W.map&&!m.W.map.userData.r118Tile&&m.W.hex===0xdfe4d6&&m.box.stats.hedges===1,m.W.hex);}
{const m=make();m.box.hedge(m.r,m.W);m.r.disposed=true;m.pics[0].load();ok('경계: 이미 떠난 지역에는 손대지 않는다',m.W.map===null);}
{const m=make();m.box.hedge(m.r,m.W);m.r.wallMaterial={};m.pics[0].load();ok('경계: 벽 재질이 바뀐 뒤에는 옛 재질에 손대지 않는다',m.W.map===null);}
ok('CI 가 이 검사를 돌린다',fs.readFileSync(path.join(__dirname,'../../../.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1625/r1625-wall-order-check.cjs'));
console.log(`${n-bad}/${n} passed`);process.exit(bad?1:0);
