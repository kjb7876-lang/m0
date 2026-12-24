// R1790 화소 검사: 빈 무대 위에 실제 dark-r123.js·cinema-r114.js 를 올리고 회색 계단이 어떻게 바뀌는지 잰다(헤드리스 크롬, 게임 전체는 안 띄움).
//  곱하기 겹은 검정을 밝힐 수 없고, 부드러운 빛은 검정·흰색을 그대로 둔다. MOB=1 은 휴대폰 배율.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),src=f=>fs.readFileSync(path.join(process.env.SRC||path.join(R,'client-source'),f),'utf8');
let n=0,bad=0;const ok=(k,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+k+(d===undefined?'':' :: '+JSON.stringify(d)));};
const b=await chromium.launch(),p=await b.newPage({viewport:{width:800,height:450}});const E=[];p.on('pageerror',e=>E.push(String(e)));
await p.setContent('<body style="margin:0;background:#000"><div id="stage" style="position:fixed;inset:0;z-index:5"><canvas id="game" width="800" height="450" style="position:absolute;inset:0"></canvas><div id="hud" style="position:absolute;left:380px;top:60px;width:40px;height:20px;background:rgb(200,200,200);z-index:20"></div></div>');
await p.addScriptTag({content:`var started=true,player={x:0,y:0,hp:10,maxHp:10},room={props:[],enemies:[]},settings={lowFx:false,reducedMotion:true},modal=null,storyScene=null,TILE=34,zoom=1,W=800,H=450,dpr=1,time=0;function project(){return{x:400,y:240};}function drawExits(){}function showSettings(){}function maxHP(){return 10;}`});
const paint=v=>p.evaluate(v=>{const g=document.getElementById('game').getContext('2d');g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(0,0,800,450);},v);
await p.addScriptTag({content:src('cinema-r114.js')});await p.addScriptTag({content:src('dark-r123.js')});await p.waitForTimeout(700);
await p.addStyleTag({content:'#game{filter:none!important}#darkR123 canvas,#darkR123 [data-d="fog"]{visibility:hidden!important}'});
const px=async()=>{const s=(await p.screenshot()).toString('base64');return p.evaluate(async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=800;c.height=450;const g=c.getContext('2d');g.drawImage(i,0,0);const m=(x,y)=>{const d=g.getImageData(x,y,40,40).data,o=[0,0,0];for(let k=0;k<d.length;k+=4)for(let j=0;j<3;j++)o[j]+=d[k+j]/1600;return o.map(v=>+v.toFixed(1));};const h=g.getImageData(400,70,1,1).data;return{hero:m(380,200),side:m(180,205),corner:m(4,404),hud:[h[0],h[1],h[2]]};},s);};
const out={};for(const v of [0,24,64,128,255]){await paint(v);await p.waitForTimeout(150);out[v]=await px();}
console.log(JSON.stringify(out));const lum=a=>(a[0]+a[1]+a[2])/3;
ok('검정은 검정으로 남음(영웅 둘레·옆 2 이하)',lum(out[0].hero)<=2&&lum(out[0].side)<=2,[out[0].hero,out[0].side]);
ok('어두운 자리(24)가 밝아지지 않음',lum(out[24].hero)<=26&&lum(out[24].side)<=24,[out[24].hero,out[24].side]);
ok('어둡게 하는 겹은 그대로 일함: 중간 밝기(128) 옆이 어두워짐',lum(out[128].side)<120&&lum(out[128].side)>70,out[128].side);
ok('횃불빛은 그대로 일함: 영웅 둘레가 옆보다 밝고 붉음',lum(out[128].hero)>lum(out[128].side)&&out[128].hero[0]>out[128].hero[2]+4,out[128].hero);
ok('명암 폭(24→128)이 영웅 둘레에서 원본의 .85배 이상',(lum(out[128].hero)-lum(out[24].hero))/104>=.85,((lum(out[128].hero)-lum(out[24].hero))/104).toFixed(2));
ok('회귀 — 글자·HUD 층에는 닿지 않음',out[0].hud.every(v=>v===200),out[0].hud);
// 부별 빛(R1671)이 색을 줄 때: 뿌옇지 않으면서 그 부의 색은 보여야 한다(붉은 공기로 잼). 값이 사라지면 원래 섞기로.
const sat=a=>Math.max(...a)-Math.min(...a);await p.evaluate(()=>{window.__L={key:'t',filter:null,css:(T,sh)=>({rust:'rgba(128,44,66,'+(T.rust*1.7).toFixed(3)+')',vig:'radial-gradient(rgba(62,60,62,'+sh+') 40%,rgba(52,6,34,.36) 100%)'}),torch:()=>({f:1,c1:'255,188,150',c2:'255,188,150'}),beat:()=>1,mote:null};window.__STORYWORLD_STORY_TONE_R1671__={light:()=>window.__L};});await p.waitForTimeout(400);
await paint(0);await p.waitForTimeout(150);const l0=await px();await paint(64);await p.waitForTimeout(150);const l64=await px();
ok('부별 색: 검정은 여전히 검정',lum(l0.hero)<=2&&lum(l0.side)<=2,[l0.hero,l0.side]);
ok('부별 색: 회색 바닥(64)에 그 부의 색이 보임(채널 차이 8 이상, 24 이하)',sat(l64.side)>=8&&sat(l64.side)<=24&&l64.side[0]>l64.side[1],l64.side);
ok('부별 색: 색을 입혀도 밝기는 그대로(±6)',Math.abs(lum(l64.side)-lum(out[64].side))<=6,[l64.side,out[64].side]);
await p.evaluate(()=>{window.__L=null;});await p.waitForTimeout(400);const back=await px();
ok('경계: 부별 빛이 사라지면 원래 모습으로',back.side.every((v,i)=>Math.abs(v-out[64].side[i])<=1),[back.side,out[64].side]);
ok('오류 없음',!E.length,E);await b.close();console.log(`R1790 화소: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
