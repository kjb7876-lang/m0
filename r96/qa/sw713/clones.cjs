'use strict';
// R3607: 사몽 보스 기술 '분신 여섯'이 영웅을 가로지르는 순간 여섯 몸이 겹쳐 영웅과 보스를 새까맣게 덮던 것.
// 겹치는 동안만 옅어지고, 둘러선 모습·눈빛·붉은 궤적·자리·시간은 그대로여야 한다. 실제 drawClones 를 그대로 태운다.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const V=fs.readFileSync(process.env.SRC||path.join(__dirname,'../../runtime-text/samong-play-r162.js'),'utf8');
const R=fs.readFileSync(path.join(__dirname,'../../runtime-text/samong-r103.js'),'utf8');
const part=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);assert(i>=0&&j>i,a);return t.slice(i,j);};
let bad=0;const ok=(name,fn)=>{try{fn();console.log('PASS',name);}catch(e){bad++;console.log('FAIL',name,'—',String(e.message).split('\n')[0]);}};
const HH=60,WARN=1.05;
function rig({hero={x:10,y:10},boss={x:12,y:9,boss:true},look=true,ring=hero,n=6}={}){
 const out=[],w={out,time:0,player:hero,window:{},actorHeight:()=>HH,project:(x,y)=>({x:(x-y)*32,y:(x+y)*16})};
 w.S={draw:(k,c,x,y,W,H,o)=>out.push({k,x,y,w:W,h:H,a:o.alpha}),along:(k,c,x0,y0,x1,y1,W,o)=>out.push({k,x:x1,y:y1,x0,y0,a:o.alpha,o})};
 w.body=(x,y,size,o)=>out.push({k:'body',x,y,size,a:o.alpha});w.sprite=(p,x,y,s,o)=>w.body(x,y,s,o);w.drawAssetFrame3=(p,f,x,y,s,o)=>w.body(x,y,s,o);
 w.readyImage=()=>({image:{}});w.LK=look?{path:'boss.webp',tall:1,left:false}:null;w.bossPath=()=>look==='none'?null:'boss.webp';
 vm.runInNewContext("const TAU=Math.PI*2,BLOOD={},stats={},SPR=()=>S,H=()=>actorHeight(),T=()=>time,fail=e=>{throw e;};const cloneLook=()=>LK;"
  +part(V,'const clamp=','const rnd=')+part(V,'const P=(x,y,z=0)','const scope=')+part(V,'const FACES=','function drawMeteors')+'this.drawClones=drawClones;',w);
 const pts=[];for(let k=0;k<n;k++){const a=k*Math.PI/3+.1,c=Math.cos(a)*5,s=Math.sin(a)*5;pts.push({sx:ring.x+c,sy:ring.y+s,ex:ring.x-c,ey:ring.y-s,a});}
 const e={boss,pts,warn:WARN,seed:3,look:{}};w.at=t=>{out.length=0;w.time=t;w.drawClones(e,t,HH);return out;};return w;}
// 몸(가슴 높이 세 점)을 덮은 짙기: 그 점을 덮는 검은 몸과 연기를 겹친 값의 평균
const cover=(o,p,h)=>{const q={x:(p.x-p.y)*32,y:(p.x+p.y)*16};let s=0;for(const f of [.25,.5,.75]){let t=1;const y=q.y-h*f;for(const d of o){
  if(d.k==='body'&&Math.abs(d.x-q.x)<d.size*.36&&y<d.y&&y>d.y-d.size)t*=1-d.a;if(d.k==='smoke'&&Math.abs(d.x-q.x)<d.w*.36&&Math.abs(d.y-y)<d.h*.36)t*=1-d.a;}s+=1-t;}return s/3;};
const span=(a,b,s=1/60)=>{const r=[];for(let t=a;t<=b+1e-9;t+=s)r.push(t);return r;};
const worst=(w,p,h)=>Math.max(...span(WARN,1.6).map(t=>cover(w.at(t),p,h)));

ok('돌진하는 내내 영웅 몸을 덮는 짙기가 .45 를 넘지 않는다',()=>{const w=rig();const v=worst(w,w.player,HH);assert(v<=.45,'가장 짙을 때 '+v.toFixed(2));});
ok('곁에 선 보스 몸도 .55 넘게 덮이지 않는다',()=>{for(const b of [{x:11.4,y:9.4},{x:10,y:11.6},{x:8,y:10.5}]){const w=rig({boss:{...b,boss:true}});const v=worst(w,b,HH*2.05);assert(v<=.55,JSON.stringify(b)+' '+v.toFixed(2));}});
ok('그림이 없어 연기 덩어리로 나와도 영웅이 덮이지 않는다',()=>{const w=rig({look:false});w.readyImage=()=>null;const v=worst(w,w.player,HH);assert(v<=.45,v.toFixed(2));});
ok('영웅이 분신 하나 옆으로 걸어가도 그 하나만 옅어진다',()=>{const w=rig({hero:{x:14.9,y:10.5},ring:{x:10,y:10}});const o=w.at(.8).filter(d=>d.k==='body').map(d=>d.a);assert(o[0]<=.45,'겹친 것 '+o[0]);assert(o.slice(2,5).every(a=>Math.abs(a-.78)<1e-6),o.join());});
ok('둘러섰을 때는 여섯이 원래 짙기로 보인다',()=>{const w=rig({boss:{x:30,y:30,boss:true}});const o=w.at(.8).filter(d=>d.k==='body');assert.equal(o.length,6);assert(o.filter(d=>d.a>=.7).length>=5,o.map(d=>d.a.toFixed(2)).join());assert(o.every(d=>d.a>=.55),o.map(d=>d.a.toFixed(2)).join());});
ok('가로지르는 순간에도 붉은 궤적은 그대로이고 눈빛은 남는다',()=>{const w=rig();for(const t of span(WARN+.02,WARN+.3)){const o=w.at(t),l=o.filter(d=>d.k==='slashline'),g=o.filter(d=>d.k==='glow');assert.equal(l.length,6);assert(l.every(d=>Math.abs(d.a-.8)<1e-6),t+' 궤적 '+l[0].a);assert.equal(g.length,12);assert(g.every(d=>d.a>=.3),t+' 눈빛 '+Math.min(...g.map(d=>d.a)));}});
ok('붉은 궤적은 영웅 스킬용 옅게 빼기(겹침·영웅 가림)를 타지 않아 어디서 덮치는지 보인다',()=>{const w=rig();const l=w.at(WARN+.16).filter(d=>d.k==='slashline');assert(l.length===6&&l.every(d=>d.o.noTame===true&&d.o.overHero===true),'옅게 빼기를 탐');});
ok('환도·EGO 의 먹빛 이펙트 색(R1095)이 보스 기술에 번지지 않는다',()=>{const I=fs.readFileSync(path.join(__dirname,'../../runtime-text/fx-ink-r1095.js'),'utf8');
 const m=V.match(/scope\((\{id:'r162:'\+e\.kind[^}]*\})/);assert(m,'scope');for(const kind of ['clones','meteor','tentacles'])for(const ego of [true,false]){const w={e:{kind,t0:3.5},player:{x:1,y:1},egoLive:ego,hwandoLive:!ego,SUMI_HERO:'hwando'};
 vm.runInNewContext(part(I,'const SIGNAL_ID=','const FX_DIR=')+part(I,'const FX_DIR=','const GHOST=')+part(I,'const GHOST=','function toneGradient')+'this.got=scopeOf({kind:"image",sourcePath:"r106fx:slashline:150.22.34:255.120.96",owner:'+m[1]+'});this.own=scopeOf({kind:"image",sourcePath:"r106fx:slashline:1.2.3:4.5.6",owner:{id:"r102:q",kind:"effect"}});',w);
 assert(w.own,'영웅 이펙트는 그대로 먹빛이어야 함');assert.equal(w.got,null,kind+' → '+w.got);}});
ok('가로지르는 순간에도 몸이 아주 사라지지는 않는다',()=>{const w=rig();for(const t of span(WARN,WARN+.3))assert(w.at(t).filter(d=>d.k==='body').every(d=>d.a>=.05),String(t));});
ok('자리와 시간은 그대로다(0.32초에 건너편까지)',()=>{const w=rig(),c=Math.cos(.1)*5,s=Math.sin(.1)*5;let d=w.at(WARN).find(d=>d.k==='body');assert(Math.abs(d.x-(c-s)*32)<1e-6);d=w.at(WARN+.16).find(d=>d.k==='body');assert(Math.abs(d.x)<1e-6&&Math.abs(d.y-320)<1e-6);d=w.at(WARN+.32-1e-9+.0).find(d=>d.k==='body');assert(Math.abs(d.x+(c-s)*32)<1e-3);assert.equal(w.at(1.7).length,0);});
ok('짙기가 한 장면(1/60초)에 .3 넘게 뛰지 않는다',()=>{const w=rig();let p=null;for(const t of span(.3,1.6)){const a=w.at(t).filter(d=>d.k==='body').map(d=>d.a);if(p&&a.length===p.length)a.forEach((v,i)=>assert(Math.abs(v-p[i])<=.3,t.toFixed(2)+' '+(v-p[i]).toFixed(2)));p=a;}});
ok('보스가 없거나 값이 비어도 NaN 이 없다',()=>{for(const b of [null,{boss:true},{x:NaN,y:3}]){const w=rig({boss:b});for(const t of span(0,1.6,.05))for(const d of w.at(t))assert(Number.isFinite(d.a)&&d.a>=0&&d.a<=1,JSON.stringify(b)+' '+d.k+' '+d.a);}});
ok('피해 자리는 손대지 않았다(여섯 줄 × 아홉 칸, 1.05초 예고)',()=>{assert(/for\(let n=0;n<9;n\+\+\)\{const t=\(n\+\.5\)\/9;field\(sx\+\(ex-sx\)\*t,sy\+\(ey-sy\)\*t,\.62,1\.05\+n\*\.035,\.3,VFX\.burst\);\}/.test(R));});
console.log(bad?`FAIL ${bad}`:'ALL PASS');process.exit(bad?1:0);
