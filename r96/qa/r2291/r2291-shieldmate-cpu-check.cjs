// R2291d 되살아난 방패동료: 이야기판 2D(R1480)는 사몽판(R1394)과 다른 인물이고 걷는 그림의 발이 거의 움직이지 않는다 → 같은 이름은 같은 사람으로, 발이 움직이는 사몽판 원화를 이야기에서도 쓴다. 새 3D(R1804)도 그 원화로 지었다.
//  정상: dist04 표가 사몽판 시트·크기 값을 가리킴 / 경계: 끄기, 사몽판이 없을 때는 그대로 / 회귀: 다른 몹의 표와 사몽판 표는 그대로, 두 번 불러도 같음.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},R=path.join(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const TABLES=['mob-dir-art-r1377-data.js','mob-2d-r1392-data.js','mob-2d-r1395-data.js','samong-art-r1394-data.js','mob-2d-r1452-data.js','mob-2d-r1480-data.js'],A='dist04-c1@dist04',B='@samong:되살아난 방패동료';
function load(o={}){const w={console,Math,JSON,Map,Set,WeakMap,Object,Number,String,Array,Proxy,RegExp,Promise,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,localStorage:{getItem:()=>o.store??null,setItem(){}},document:{createElement:()=>({getContext:()=>null})},room:{id:'dist04',enemies:[]},imageCache:new Map()};w.window=w;w.readyImage=()=>null;w.addImage=()=>{};w.ensureImages=()=>Promise.resolve();w.fetch=()=>new Promise(()=>{});vm.createContext(w);
 w.__STORYWORLD_STORY_COMBAT_R54__={frameFor:(e,f)=>f};for(const f of TABLES)vm.runInContext(rd(f),w);const E=w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;if(o.drop)delete E[B];const before=JSON.stringify(E),keep=JSON.parse(before);vm.runInContext(rd('mob-roster-r2291.js'),w);return {w,E,keep};}
{const {w,E,keep}=load(),a=E[A],b=E[B];ok(JSON.stringify(a.sheets)===JSON.stringify(keep[B].sheets),'이야기판이 사몽판 시트를 씀');for(const k of ['cell','foot','vis'])ok(a[k]===keep[B][k],k+' 도 사몽판 값');ok(a.name==='되살아난 방패동료'&&a.full===1,'이름과 새 그림 표시는 그대로');
 for(const [k,S] of Object.entries(a.sheets))ok(S.path.includes('r1394/23-revived-buckler-comrade/')&&fs.existsSync(path.join(R,'runtime-text',S.path)),k+' 파일 있음');
 for(const k of Object.keys(keep))if(k!==A)ok(JSON.stringify(E[k])===JSON.stringify(keep[k]),'그대로 '+k);const once=JSON.stringify(E);w.__STORYWORLD_MOB_ROSTER_R2291__.install();ok(JSON.stringify(E)===once,'두 번 불러도 같음');}
{const {E,keep}=load({store:'{"on":false}'});ok(JSON.stringify(E[A])===JSON.stringify(keep[A]),'끄면 옛 그림');}
{const {E,keep}=load({drop:true});ok(JSON.stringify(E[A])===JSON.stringify(keep[A]),'사몽판이 없으면 그대로');}
console.log(JSON.stringify({pass:n,fail:0}));
