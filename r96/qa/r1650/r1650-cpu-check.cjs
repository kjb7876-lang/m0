// R1650 맘몬 지역 보스 셋의 고유 스킬 그림(2차 때 빼 두었던 줄). 실제 보스 표를 가짜 게임(r1640/world.cjs)에 올려 확인한다. 화면 검증 아님.
//  근거: 사용자 2026-12-24 12:32Z "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게".
//  그림 자체의 규칙은 r1647/sheet-motion-check.py(표 전부)와 r1650/read-check.py 가 본다.
const fs=require('fs'),path=require('path');const {world}=require('../r1640/world.cjs');const R=path.join(__dirname,'../..');
let pass=0,bad=0;const ok=(n,v,x)=>{if(v)pass++;else bad++;console.log((v?'ok   ':'FAIL ')+n+(v||x===undefined?'':'  → '+JSON.stringify(x).slice(0,400)));};
const T=(n,f)=>{try{f();}catch(e){ok(n+' (예외)',false,String(e.stack||e).slice(0,300));}};
// 보스 → [새 그림, 예전 그림, 모양]
const WANT={'mb-ep1b06':['sealed-ledger','sealed-ledger','cross'],'b06b-boss':['coin-coil','coin-coil','orbit'],'mb-ep1b06b':['frost-thorns','frost-thorns','line']},ids=Object.keys(WANT);
const OLD=['boss-gimmick-data-r1640.js','boss-identity-r1346.js','boss-unique-r1358.js','boss-skill-mix-r1465.js','boss-signature-r1642.js','samong-boss-dots-r1464-data.js','samong-boss-own-r1464.js'],ALL=[...OLD,'boss-signature-r1647.js'];
const api=x=>x.w.__STORYWORLD_BOSS_IDENTITY_R1346__,row=(x,id)=>api(x).table().find(r=>r.id===id),sheet=(x,id)=>{const s=row(x,id)?.sig;return s&&api(x).sheetOf(s.sheet);};
const mk=(files=ALL,o={})=>{const x=world({canon:true,files,...o});x.run(.2);return x;},lead=s=>Math.floor(s.n*.42)/s.fps;
T('표',()=>{const x=mk(),was=mk(OLD);
 for(const id of ids){const [art,old,shape]=WANT[id],n=sheet(x,id),o=sheet(was,id),a=row(x,id)?.sig,b=row(was,id)?.sig;
  ok(id+' 예전 줄이 있다',o?.path==='assets/r1642/'+old+'.webp',o?.path);
  ok(id+' 새 그림',n?.path==='assets/r1647/'+art+'.webp'&&n.n===24&&n.cols===6&&n.cell===256&&n.py===200&&n.tail===12&&fs.existsSync(path.join(R,'runtime-text',n.path)),n);
  ok(id+' 못 받으면 예전 그림',n&&api(x).sheetOf(n.alt)?.path===o.path,n?.alt);
  const {sheet:_1,...p}=a||{},{sheet:_2,...q}=b||{};ok(id+' 이름·모양·재사용·피해·예고는 그대로',p.shape===shape&&JSON.stringify(p)===JSON.stringify(q)&&lead(n)===lead(o),[p,q]);
  ok(id+' 투명도 규칙이 잘못 알아듣는 낱말 없음',!/orbit|guard|aura|halo|shield|veil|cloak|hurt|heal|rain|mist|lantern|shrine|candle/i.test(art));}
 const m=JSON.stringify(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')));ok('배포 목록에 새 그림 셋',ids.every(id=>m.includes('assets/r1647/'+WANT[id][0]+'.webp')));
 ok('맘몬 지역 낙인 제외(R1358 밸런스)는 그대로',JSON.stringify(ids.map(id=>x.w.__STORYWORLD_BOSS_UNIQUE_R1358__?.table?.()?.[id]??null))===JSON.stringify(ids.map(id=>was.w.__STORYWORLD_BOSS_UNIQUE_R1358__?.table?.()?.[id]??null)));});
const go=(id,o={},files=ALL)=>{const x=mk(files,{zone:'dist00',...o}),p=x.E.player,e=x.E.mk('donor',p.x+3,p.y,{cd:99,name:id});e.r1346Id=id;x.E.hit(e,1);const h0=p.hp;api(x).cast(e);x.run(.75);x.E.drawn.length=0;x.E.draw();const img=x.E.drawn.map(q=>q.img||'');x.run(1);return {x,hit:h0-p.hp,img};};
T('쏘기',()=>{for(const id of ids){const a=go(id),b=go(id,{artReady:p=>!/r1647/.test(p)}),c=go(id,{},OLD);
  ok(id+' 쏘면 새 그림이 그려진다',a.img.some(p=>p.includes('r1647/'+WANT[id][0])));ok(id+' 새 그림을 못 받았으면 예전 그림',b.img.some(p=>p.includes('r1642/'+WANT[id][1]))&&!b.img.some(p=>/r1647/.test(p)));
  ok(id+' 피해는 예전과 같다',a.hit===c.hit,[a.hit,c.hit]);}});
T('끄기',()=>{const x=mk(ALL,{store:{'storyworld.r1647.signature':'{"on":false}'}});ok('끄면 예전 그림',ids.every(id=>/r1642/.test(sheet(x,id)?.path||'')),ids.map(id=>sheet(x,id)?.path));});
console.log('R1650 pass '+pass+' fail '+bad);process.exit(bad?1:0);
