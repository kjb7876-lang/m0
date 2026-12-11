// R1472 CPU 검사: 2D 몹 모션 칸 크기·칸 머무는 시간·맞는 순간 멈칫(motion-r1472.js + motion-r1472-data.js).
//  사용자 2026-12-11 "둘다개선"(모션 자연스러움·일관성).
//  ① 칸 배율표: 사념체 SN-03~14·상대 초인 죽음 시트가 들어 있고, 0칸은 1, 나머지 1~1.22, 시트 파일이 실제로 있다. 옛 무너짐(발록 문지기·검은 고리)은 없다.
//  ② fk(경로, 칸): 표에 있는 칸만 배율, 없는 경로·칸은 1, '?v=' 꼬리·'./' 머리는 무시. 끄면 1.
//  ③ 공격 칸: 준비→치기→회수 순서로만 넘어가고(뒤로 안 감) 모든 칸이 나온다. 준비 끝 칸이 다른 준비 칸보다 오래, 회수 앞 25% 는 치는 칸.
//  ④ 피격 칸: 첫 칸이 다른 칸보다 오래, 순서대로, 모든 칸.  ⑤ 죽음 칸: 첫 칸 .16×1.35초, 전체 n×.16초 그대로, 순서대로, 모든 칸.
//  ⑥ 멈칫: 영웅 체력이 준 뒤 90ms 동안만 치던 몹 몸이 좌우로 움직이고(세로·크기 그대로), 그 뒤·체력이 안 줄면 그대로. 막 맞은 몹도 90ms.
//  ⑦ R462 deathOwn(실제 함수): 사념체 죽음 1칸부터 몸 키(visibleHeight)가 fk 로 나뉜다(발 기준점 그대로) — 끄면 예전과 같은 칸·키.
//  ⑧ R1377 연결: 칸 배율은 R1435 칸 배율이 없는 시트에만, 공격·피격 칸·멈칫 훅이 있고 꺼져 있거나 없으면 옛 규칙.
//  ⑨ 연결: 스크립트 태그 순서(표 → 오버레이, 사몽 보스 표 뒤)·검증 목록·CI 줄·runtime-text 사본.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const SRC=rd('client-source/motion-r1472.js'),DSRC=rd('client-source/motion-r1472-data.js');
function load({off=false,hp=100}={}){const store={};if(off)store['storyworld.r1472.motion']='{"on":false}';
 const c={Math,Number,Array,Object,JSON,String,Set,Map,isFinite,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},player:{hp}};c.window=c;vm.createContext(c);
 vm.runInContext(DSRC,c);vm.runInContext(SRC,c);return c;}
const W=load(),M=W.__STORYWORLD_MOTION_R1472__,D=W.__STORYWORLD_MOTION_R1472_DATA__;
// ① 표
const P=Object.keys(D.fk||{});ok(P.length>=13,'표 시트 13장 이상 '+P.length);
const from=Object.values(D.from||{});
for(const k of ['sn03','sn04','sn05','sn06','sn07','sn08','sn09','sn10','sn11','sn12','sn13','sn14'])ok(from.some(f=>f.startsWith('r1462-'+k)),'사념체 '+k+' 죽음 시트 있음');
ok(from.some(f=>f==='@samongboss:상대 초인'),'상대 초인 죽음 시트 있음');
ok(!from.some(f=>/^dist06-boss|검은 고리|^mb-/.test(f)),'옛 무너짐(발록 문지기·검은 고리·옛 몹) 은 표에 없음');
for(const p of P){const a=D.fk[p];ok(fs.existsSync(path.join(R,'runtime-text',p)),'시트 파일 있음 '+p);ok(a[0]===1,'0칸은 1 '+p);ok(a.every(v=>v>=1&&v<=1.22),'배율 1~1.22 '+p);ok(a.some(v=>v>1.1),'한 칸 이상 10% 넘게 키움 '+p);}
// ② fk
const p0=P.find(p=>/sn04/.test(p))||P[0];
ok(M.fk(p0,0)===1&&M.fk(p0,1)===D.fk[p0][1]&&M.fk(p0,1)>1.15,'SN-04 죽음 1칸 배율 '+M.fk(p0,1));
ok(M.fk('./'+p0+'?v=3',1)===D.fk[p0][1],'경로 머리·꼬리 무시');ok(M.fk('assets/none.webp',1)===1&&M.fk(p0,99)===1,'없는 경로·칸은 1');
const Woff=load({off:true}),Moff=Woff.__STORYWORLD_MOTION_R1472__;ok(Moff.fk(p0,1)===1&&Moff.atkCell(6,{ph:'active'})===null&&Moff.hitCell(4,.5)===null&&Moff.deathCell(6,.3)===null,'끄면 1·null(옛 규칙)');
// ③ 공격
function sweep(nn){const seq=[];for(let i=0;i<=200;i++)seq.push(M.atkCell(nn,{ph:'windup',p:i/200}));for(let i=0;i<20;i++)seq.push(M.atkCell(nn,{ph:'active',p:0}));for(let i=0;i<=200;i++)seq.push(M.atkCell(nn,{ph:'recovery',p:i/200}));return seq;}
for(let nn=3;nn<=12;nn++){const s=sweep(nn),k=Math.floor(nn/2);ok(s.every((v,i)=>Number.isInteger(v)&&v>=0&&v<nn&&(i===0||v>=s[i-1])),'공격 '+nn+'칸 순서대로');
 ok(new Set(s).size===nn,'공격 '+nn+'칸 모든 칸 '+[...new Set(s)]);
 ok(M.atkCell(nn,{ph:'recovery',p:.2})===k&&M.atkCell(nn,{ph:'recovery',p:.26})===k+1,'회수 앞 25% 는 치는 칸 '+nn);
 if(k>=2){const w=s.slice(0,201),last=w.filter(v=>v===k-1).length,first=w.filter(v=>v===0).length;ok(last>first*1.6,'준비 끝 칸이 더 오래 '+nn+' '+last+'/'+first);}}
// ④ 피격
for(let nn=2;nn<=8;nn++){const s=[];for(let i=0;i<=300;i++)s.push(M.hitCell(nn,i/300));ok(s.every((v,i)=>i===0||v>=s[i-1])&&new Set(s).size===nn,'피격 '+nn+'칸 순서·모든 칸');
 ok(s.filter(v=>v===0).length>s.filter(v=>v===1).length*1.5,'피격 첫 칸이 더 오래 '+nn);}
// ⑤ 죽음
for(let nn=2;nn<=12;nn++){let prev=0,ch=-1;const seen=new Set();for(let a=0;a<=nn*.16+.2;a+=.001){const v=M.deathCell(nn,a);seen.add(v);if(v<prev)ok(false,'죽음 뒤로 감 '+nn);if(v===1&&ch<0)ch=a;prev=v;}
 ok(seen.size===nn,'죽음 '+nn+'칸 모든 칸');ok(Math.abs(ch-.16*1.35)<.003,'죽음 첫 칸 .216초 '+nn+' '+ch.toFixed(3));ok(M.deathCell(nn,nn*.16)===nn-1&&M.deathCell(nn,nn*.16-.002)===nn-1,'죽음 전체 길이 그대로 '+nn);}
// ⑥ 멈칫
function cmd(){return {r1377Vis:100,points:[[0,0],[50,0],[50,50],[0,50]]};}
{const w=load({hp:100}),m=w.__STORYWORLD_MOTION_R1472__,c0=cmd();m.after({},c0,{ph:'active'},false,1.0);ok(c0.points[0][0]===0,'체력 그대로면 안 떪');
 w.player.hp=90;const c1=cmd();m.after({},c1,{ph:'active'},false,1.01);ok(c1.points[0][0]!==0&&Math.abs(c1.points[0][0])<=1.5+1e-9&&c1.points[0][1]===0&&c1.points[2][1]===50&&c1.points[1][0]-c1.points[0][0]===50,'영웅 체력이 준 순간 치던 몹 좌우로만 떪 '+c1.points[0][0]);
 const c2=cmd();m.after({},c2,{ph:'active'},false,1.12);ok(c2.points[0][0]===0,'90ms 뒤엔 그대로');
 w.player.hp=80;const c3=cmd();m.after({},c3,{ph:'windup',p:.5},false,1.2);ok(c3.points[0][0]===0,'준비 중인 몹은 안 떪');
 const c4=cmd();m.after({},c4,{ph:'recovery',p:.1},false,1.2);ok(c4.points[0][0]!==0,'회수 앞부분 몹도 떪');
 const c5=cmd();m.after({hitTimer:.13},c5,null,true,2);ok(c5.points[0][0]!==0&&Math.abs(c5.points[0][0])<=1.2+1e-9,'막 맞은 몹 떪');const c6=cmd();m.after({hitTimer:.03},c6,null,true,2);ok(c6.points[0][0]===0,'맞은 지 90ms 넘으면 그대로');
 const wo=load({off:true,hp:100}),mo=wo.__STORYWORLD_MOTION_R1472__;wo.player.hp=50;const c7=cmd();mo.after({hitTimer:.14},c7,{ph:'active'},true,1);ok(c7.points[0][0]===0,'끄면 안 떪');}
// ⑦ R462 deathOwn 실제 함수
const r462=rd('client-source/mob-death-r462.js'),i0=r462.indexOf('function deathOwn('),i1=r462.indexOf('function drawDyingAsh(');ok(i0>0&&i1>i0,'deathOwn 찾음');
function deathOwnIn(w){vm.runInContext(r462.slice(i0,i1)+';this.__deathOwn=deathOwn;',w);return w.__deathOwn;}
{const d=D.fk[p0],look={death:{path:p0,n:d.length,cell:512,cx:256,foot:488,feet:Array(d.length).fill(470),vis:400},flip:false};
 const f1=deathOwnIn(load())(look,.3),f0=deathOwnIn(load({off:true}))(look,.3);
 ok(f1.cell===1&&f1.frame.assetFrame.visibleHeight===400/d[1],'켜면 1칸 몸 키 = vis/fk '+f1.frame.assetFrame.visibleHeight);
 ok(f0.cell===1&&f0.frame.assetFrame.visibleHeight===400,'끄면 예전 몸 키');ok(f1.frame.assetFrame.pivot[1]===470&&f1.frame.assetFrame.pivot[0]===256,'발 기준점 그대로');
 ok(deathOwnIn(load())(look,.2).cell===0&&deathOwnIn(load({off:true}))(look,.2).cell===1,'켜면 첫 칸 .216초까지');
 const g=deathOwnIn(load())({death:{...look.death,path:'assets/other/death_side6.webp'}},.3);ok(g.frame.assetFrame.visibleHeight===400,'표에 없는 시트는 그대로');
 const w2=load();vm.runInContext('window.__STORYWORLD_MOTION_R1472__=undefined',w2);ok(deathOwnIn(w2)(look,.2).cell===1,'오버레이 없으면 예전 칸');}
ok(/visibleHeight:d\.vis\/fk/.test(r462),'R462 죽음 칸 몸 키를 fk 로 나눔');
// ⑧ R1377 연결
const r1377=rd('client-source/mob-dir-art-r1377.js');
ok(/Array\.isArray\(S\.fk\)\?1:\(\(\)=>\{try\{const M=M72\(\);return M\?M\.fk\(S\.path,f\):1;/.test(r1377),'R1377 칸 배율: R1435 fk 없는 시트만 R1472 fk');
ok(/const sk=\(u35\?/.test(r1377),'R1377 sk 괄호(R1435 배율 × R1472 배율)');
ok(/f=cell72\('atkCell',S\.n,a,atkCell\(S\.n,a\)\)/.test(r1377)&&/f=cell72\('hitCell',S\.n,/.test(r1377),'R1377 공격·피격 칸은 R1472, 없으면 옛 규칙');
ok(/M\.after\(e,c,k\.startsWith\('atk'\)\?a:null,k\.startsWith\('hit'\)&&hurt,t\)/.test(r1377),'R1377 멈칫 훅');
ok(/const M72=\(\)=>\{const M=window\.__STORYWORLD_MOTION_R1472__;return M&&M\.on\?M:null;\}/.test(r1377),'R1377 꺼져 있으면 R1472 안 씀');
{const w=load(),c={Math,Number,Array,Object,window:{__STORYWORLD_MOTION_R1472__:w.__STORYWORLD_MOTION_R1472__}};vm.createContext(c);
 const a=r1377.indexOf('const M72='),b=r1377.indexOf('function heroDir(');vm.runInContext(r1377.slice(a,b)+';this.__c=cell72;this.__a=atkCell;',c);
 ok(c.__c('atkCell',6,{ph:'recovery',p:.1},c.__a(6,{ph:'recovery',p:.1}))===3&&c.__a(6,{ph:'recovery',p:.1})===4,'R1377 회수 앞부분: 켜면 치는 칸(3), 옛 규칙 4');
 c.window.__STORYWORLD_MOTION_R1472__=null;ok(c.__c('atkCell',6,{ph:'recovery',p:.1},c.__a(6,{ph:'recovery',p:.1}))===4,'R1377 오버레이 없으면 옛 칸');}
// ⑨ 연결
const html=rd('runtime-text/index.html');const iA=html.indexOf('<script src="./samong-boss-own-r1464.js">'),iD=html.indexOf('<script src="./motion-r1472-data.js">'),iO=html.indexOf('<script src="./motion-r1472.js">');
ok(iA>0&&iD>iA&&iO>iD,'스크립트 태그 순서(사몽 보스 → 표 → 오버레이)');ok(html.split('motion-r1472.js"').length===2,'오버레이 한 번만');
ok(rd('../scripts/verify-r96-public.py').includes("'motion-r1472-data.js','motion-r1472.js'"),'공개 검증 목록');
const yml=rd('../.github/workflows/pages.yml');ok(yml.includes('node r96/qa/r1472/r1472-cpu-check.cjs')&&yml.includes('python scripts/r1472-motion-normalize.py --check'),'CI 줄');
for(const f of ['motion-r1472.js','motion-r1472-data.js','mob-dir-art-r1377.js','mob-death-r462.js'])ok(rd('runtime-text/'+f)===rd('client-source/'+f),'runtime-text 사본 '+f);
console.log(`R1472 CPU check: ${n} passed, ${fail} failed`);if(fail)process.exit(1);
