// R2001~R2030 크기 검사: 새 3D 의 크기를 '처음 본 2D 그림의 키'가 아니라 2D 원화의 비율(1 m = 원화 px 화소, 칸 512)로 정한다.
//  예전 길은 처음 본 방향의 그림 키에 몸을 맞추고 방향마다 다시 재서, 옆으로 긴 몹이 돌 때마다 커졌다 작아졌다 했다.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');const CS=path.resolve(__dirname,'../../client-source')+'/',src=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;},near=(a,b,m)=>ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),m+' '+a+' ≈ '+b);
const win={},ctx={window:win,navigator:{},location:{search:''},room:{id:'ep1b05',layer:'STORY',enemies:[]},player:{x:0,y:0},time:1,settings:{},matchMedia:()=>({matches:false}),console,performance:{now:()=>1},requestAnimationFrame:()=>1,setInterval:()=>({unref(){}}),setTimeout,localStorage:{getItem:()=>null,setItem(){}},fetch:()=>new Promise(()=>{}),URL,WeakSet,WeakMap};vm.createContext(ctx);vm.runInContext(src,ctx);const A=win.__STORYWORLD_MOB3D_R1410__;
const rows=[...src.match(/const NEW3D=\{([\s\S]*?)\n\};/)[1].matchAll(/^\s*(\w+):\{(.*)\}/gm)].map(m=>({k:m[1],r:+(m[2].match(/assets\/r(\d+)\//)||[])[1],px:+(m[2].match(/\bpx:(\d+)/)||[])[1]||0,eye:+(m[2].match(/\beye:(\d+)/)||[])[1]}));
const mine=rows.filter(v=>v.r>=2001&&v.r<=2030&&v.r!==2002);const FS=require('fs'),AS=require('path').join(__dirname,'../../runtime-text/assets'),dirs=FS.readdirSync(AS).filter(d=>/^r20[0-3]\d$/.test(d)&&+d.slice(1)>=2001&&+d.slice(1)<=2030&&d!=='r2002'&&FS.readdirSync(AS+'/'+d).some(f=>f.endsWith('.glb'))).map(d=>+d.slice(1)).sort();ok(mine.length>0&&JSON.stringify([...new Set(mine.map(v=>v.r))].sort())===JSON.stringify(dirs),'모델이 있는 몹마다 표 줄이 하나 '+mine.map(v=>v.r)+' / '+dirs);
ok(typeof A.artScale==='function'&&typeof A.sizeOf==='function','크기 함수가 있음');
// 게임에서 잰 투영(ep1b01, 칸 34·줌 .8133): 바닥 한 칸의 화면 가로 = 칸·줌·√2 (39.11), 높이 한 칸 = 칸·줌·√1.5 (33.87). 2D 칸 크기(cellU)는 높이 한 칸으로 잰 값.
//  처음 검사는 구현 식을 그대로 옮겨 적어, 가로와 세로 한 칸을 같게 본 실수(15% 크게 나옴)를 놓쳤다 → 화면 화소로 견준다.
const wide=(t,z)=>t*z*Math.SQRT2,tall=(t,z)=>t*z*Math.sqrt(1.5);ok(Math.abs(wide(34,.8133333)-39.108)<.01&&Math.abs(tall(34,.8133333)-33.868)<.01,'게임에서 잰 투영');
const P=(tile,zoom)=>({projection:{tile,zoom,worldToScreen:(x,y,h)=>({x:0,y:-(h+x*.4+y*.4)*tile*zoom})}});
for(const v of mine){ok(v.px>=120&&v.px<=260,v.k+' 원화 배율 '+v.px);const s=A.artScale(v.k,2.5);for(const [t,z] of [[34,.8133333],[48,1]])near(s*wide(t,z),2.5*tall(t,z)*v.px/512,v.k+' 몸 1 m 의 화면 폭 = 2D 원화 '+v.px+' 화소의 화면 폭');near(A.artScale(v.k,5),2*s,v.k+' 2D 가 두 배면 두 배');
 for(const z of [.6,1,1.8])for(let y=-Math.PI;y<Math.PI;y+=.37)near(A.sizeOf({kind:v.k,yaw:y,cellU:2.5,target:80,x:0,y:0,h:0},P(48,z)),s,v.k+' 돌아도 줌을 바꿔도 같은 크기');near(A.sizeOf({kind:v.k,yaw:1,cellU:2.5,grow:1.6,target:80},P(48,1)),1.6*s,v.k+' 커진 몹');}
for(const bad of [0,-1,NaN,undefined,null,Infinity])ok(!(A.artScale(mine[0].k,bad)>0),'2D 를 못 쟀으면 예전 길 '+bad);
for(const v of rows.filter(v=>!v.px))ok(!(A.artScale(v.k,2.5)>0),'원화 배율을 안 적은 몹은 예전 그대로 '+v.k);for(const k of ['rootTracker','bossOrgan','없는것'])ok(!(A.artScale(k,2.5)>0),'다른 몹은 예전 그대로 '+k);
console.log('R2003 art-scale cpu-check PASS',n);
