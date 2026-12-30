// R3615 새 3D 소품 — CPU 검사(화면 검증 아님, GPU·실기기·자연 플레이 미검증).
//  사용자 2026-12-30 "소품들도 품질업 3d화하고 맵정도만투디로": 바닥·벽은 그대로, 소품은 입체 모형을 새 재질·빛으로 다시 구운 그림 + 모형에서 구운 바닥 그림자.
//  ① 배포 연결  ② 자료: 덮은 지역의 소품이 빠짐없이 새 그림인가, 크기·원점이 옛 자리와 맞나  ③ 뒤집어 놓는 소품은 모형째 뒤집은 그림(빛 방향이 같다)
//  ④ 바닥 그림자: 선 소품마다 있고, 오른쪽 뒤로 눕고, 동그라미가 아니고, 벽 너머로 새지 않는다  ⑤ 그림이 정말 나아졌나(결·명암) + 깔끔함  ⑥ 끄기·깨진 자료·메모리  ⑦ 자리·막힘·등불은 그대로
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const {R,ROOT,src,engine}=require('../r1740/lib.cjs');
const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,900)));};
const read=f=>{try{return fs.readFileSync(path.join(ROOT,f),'utf8');}catch(_){return '';}},RT='r96/runtime-text/',A=RT+'assets/r3615/';
const DATA=fs.readdirSync(path.join(R,'client-source')).filter(f=>/^props-3d-r3615-.+\.js$/.test(f)).sort(),MAIN='props-3d-r3615.js';
// 이야기 앞쪽부터: 이 묶음에서 반드시 덮는 지역
const MUST=['dist00','dist01','dist02','dist03','dist04','dist05','dist06','ep1a08','ep1a09','ep1a09b','ep1a10','ep1a11','hub',
  'ep1b09','ep1b08','ep1b07','ep1b06','ep1b06b','ep1b05','ep1b04','ep1b03','ep1b02','ep1b01','restEp1b','dreamRest',
  'u203','u206','u205','u204','u202','u201',
  'last304','last305','last301','last302','last303','restLast3','restU2',
  'kair01','kair02','kair03','kair04','kair05','kair06','kair07','kair08','kair09','kair10','restKairo',
  'hando01','hando02','hando03','restHando',
  'murder01','murder02','murder03','murder04','cult01','cult02','cult03','cult04','cult05','cult06','village',
  'sz115-M-1','sz115-M-2','sz115-M-3','sz115-M-4'];
const load=sb=>{const vm=require('vm');for(const f of[...DATA,MAIN])try{vm.runInContext(src(f),sb,{filename:f});}catch(e){sb.__fail=String(e);}};
const mk=(o={})=>engine({...o,pre:sb=>{if(o.sb)o.sb(sb);load(sb);}});
const off=engine(),on=mk(),O=off.A.data,N=on.A.data,API=on.sb.__STORYWORLD_PROPS3D_R3615__;
const rowArt=(E,z)=>[...new Set((E.zone[z]?.props||[]).map(q=>q[0]))];

// ---- ① 배포 연결 ----
{const html=read(RT+'index.html'),man=JSON.parse(read('r96/runtime-manifest.json')),hash=new Map(man.files.map(f=>[f.path,f.sha256])),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),at=f=>html.indexOf('<script src="./'+f+'"></script>');
 ok('자료 파일이 있다',DATA.length>0,DATA);
 for(const f of[...DATA,MAIN]){const s=(()=>{try{return src(f);}catch(_){return '';}})();ok(f+': 배포 사본·목록 해시·index 태그',s&&read(RT+f)===s&&hash.get(f)===sha(Buffer.from(s))&&at(f)>0);}
 ok('차례: 옛 자료 → 새 자료 → 바꿔 끼우기 → 꾸밈 틀',DATA.every(f=>at('story-set-r1740-seats.js')<at(f)&&at(f)<at(MAIN))&&at(MAIN)>0&&at(MAIN)<at('story-set-r1740.js'));
 const L=fs.existsSync(path.join(ROOT,A))?fs.readdirSync(path.join(ROOT,A)):[],used=DATA.map(src).join('');
 ok('새 그림은 모두 배포 목록에 있고 해시가 같다('+L.length+'장), 안 쓰는 그림이 없다',L.length>1&&L.every(f=>hash.get('assets/r3615/'+f)===sha(fs.readFileSync(path.join(ROOT,A+f)))&&used.includes('assets/r3615/'+f)),L.filter(f=>!used.includes(f)));
 ok('한 장 900KB 이하',L.every(f=>fs.statSync(path.join(ROOT,A+f)).size<=900*1024),L.filter(f=>fs.statSync(path.join(ROOT,A+f)).size>900*1024));
 ok('공개 검증 기대 목록·CI 검사 줄·자산표',/props-3d-r3615/.test(read('scripts/verify-r96-public.py'))&&/assets\/r3615\//.test(read('scripts/verify-r96-public.py'))&&read('.github/workflows/pages.yml').includes('r96/qa/r3615/r3615-cpu-check.cjs')&&read('r96/tools/r3615/README.md').length>400);}

// ---- ② 자료 ----
const covered=Object.keys(O.zone).filter(z=>rowArt(O,z).length&&rowArt(O,z).every(k=>N.atlas[N.art[k]?.[0]]?.[0]?.startsWith('assets/r3615/')));
ok('이야기 앞쪽 지역을 모두 덮는다',MUST.every(z=>covered.includes(z)),MUST.filter(z=>!covered.includes(z)));
const arts=[...new Set(covered.flatMap(z=>Object.keys(O.art).filter(k=>k.startsWith(rowArt(O,z)[0].split('/')[0]+'/'))))],kept=new Set((on.sb.__STORYWORLD_PROPS3D_DATA_R3615__||[]).flatMap(d=>Object.entries(d).flatMap(([an,v])=>v.keep.map(n=>an+'/'+n))));
ok('옛 그림으로 남은 것은 움직이는 그림과 붙여 만든 구두뿐이다',arts.length>0&&arts.filter(k=>kept.has(k)).every(k=>O.art[k][9]||/\/a_shoe$/.test(k)),arts.filter(k=>kept.has(k)&&!O.art[k][9]));
{const bad=[];for(const k of arts){const a=O.art[k],b=N.art[k];if(!b){bad.push([k,'없음']);continue;}if(JSON.stringify(a.slice(7,12))!==JSON.stringify(b.slice(7,12)))bad.push([k,'발밑·막힘·등불·모서리']);
  /* 자리를 잡는 것은 원점에서 바닥 끝까지와 좌우 폭이다: 옛 그림과 12% 또는 14px 안 */const t=(x,y)=>Math.abs(x-y)<=Math.max(14,.12*Math.max(x,y));if(!t(a[3],b[3])||!t(a[4],b[4])||!t(a[5],b[5])||!t(a[4]-a[6],b[4]-b[6]))bad.push([k,a.slice(3,7),b.slice(3,7)]);}
 ok('소품마다 크기·원점이 옛 자리와 맞고 발밑·막힘·등불 자료는 같다('+arts.length+'종)',arts.length>0&&!bad.length,bad);}

// ---- ③ 뒤집기 ----
const uses=new Map(),cells=[];for(let y=-60;y<160;y++)for(let x=-60;x<160;x++)cells.push([x,y]);
const roomOf=(z,o={})=>{const s=/^sz/.test(z);return s?{id:'kair05',layer:'DREAM',samongR103:{zone:z},props:[],enemies:[],exploration:{floorCells:cells,walls:[],type:'r103-samong',samongR115:{zone:z},...o}}:{id:z,layer:'STORY',props:[],enemies:[],exploration:{floorCells:cells,walls:[],planR1740:z,...o}};};
const pair=covered.map(z=>[z,off.A.rowsOf(roomOf(z)),on.A.rowsOf(roomOf(z))]);
{const bad=[];let n=0;for(const[z,,m]of pair)for(const p of m.rows)if(p.flip&&!kept.has(p.r1740)){n++;if(p.turn!==false||p.src[1]===N.art[p.r1740][1]&&p.src[2]===N.art[p.r1740][2])bad.push([z,p.id,p.r1740]);}
 ok('뒤집어 놓는 소품('+n+'곳)은 모두 모형째 뒤집어 구운 그림을 쓴다',n>0&&!bad.length,bad.slice(0,8));}
{const shot=(E,z,i)=>{const r=roomOf(z),m=E.A.rowsOf(r),p=m.rows[i];E.sb.room=r;E.sb.player={x:p.gx,y:p.gy,hp:1};E.sb.project=(x,y)=>({x:640+(x-y-p.gx+p.gy)*34,y:360+(x+y-p.gx-p.gy)*17});E.calls.frames.length=0;E.calls.scopes.length=0;E.sb.drawProp(p);
  /* 화면에서 차지하는 네모 */let x0=1/0,x1=-1/0,y1=-1/0;const at=[];for(const f of E.calls.frames){const a=f.f.assetFrame,s=f.h/a.sourceRect[3],l=f.op.flip?f.x-(a.sourceRect[2]-a.pivot[0])*s:f.x-a.pivot[0]*s;at.push(l);x0=Math.min(x0,l);x1=Math.max(x1,l+a.sourceRect[2]*s);y1=Math.max(y1,f.y);}return{x0,x1,y1,n:E.calls.frames.length,flip:E.calls.frames.some(f=>f.op.flip),planes:E.calls.scopes.map((s,i)=>[at[i],s.r83DoorPlane]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])/* 화면 왼쪽 조각부터 */};};
 const bad=[],seen=new Set();for(const[z,a,b]of pair)a.rows.forEach((p,i)=>{const k=p.r1740+p.flip+!!p.up;if(seen.has(k))return;seen.add(k);const s=shot(off,z,i),t=shot(on,z,i),w=Math.max(8,.12*(s.x1-s.x0));if(!t.n||Math.abs(s.x0-t.x0)>w||Math.abs(s.x1-t.x1)>w||Math.abs(s.y1-t.y1)>w||t.flip&&!kept.has(p.r1740)||s.planes.length===t.planes.length&&s.planes.some((q,j)=>['ax','ay','bx','by'].some(c=>Math.abs(q[c]-t.planes[j][c])>.001)))bad.push([z,p.r1740,p.flip,p.up,s,t]);});
 ok('화면에 서는 자리와 세우는 면이 옛 것과 같다('+seen.size+'가지)',seen.size>50&&!bad.length,bad.slice(0,4));
 ok('그리다 난 오류 없음',!on.A.inspect().stats.errors&&!off.A.inspect().stats.errors,on.A.inspect().lastError);}

// ---- ④ 그림자 ----
{const none=[],dir=[];for(const k of arts)if(!kept.has(k)&&O.art[k][7].length){const c=N.art[k][13]?.[0];if(!c){none.push(k);continue;}const f=O.art[k][7],h=(O.art[k][6])/2/34;/* 선 높이 */const right=c[6]-Math.max(...f.map(q=>q[2])),back=Math.min(...f.map(q=>q[1]))-c[5];if(h>2.2&&!(right>.15&&back>.1))dir.push([k,c.slice(4),f[0]]);}
 ok('선 소품마다 모형에서 구운 바닥 그림자가 있다',arts.length>0&&!none.length,none);ok('키 큰 소품의 그림자는 오른쪽 뒤로 눕는다(R448 과 같은 쪽)',arts.length>0&&!dir.length,dir);
 const m=pair[0]?.[2],q=m&&on.A.casts?.(m.rows,cells);ok('그림자는 지역마다 판 한 장(그리기 1번)',!!q&&q.length===1&&q[0].idx.length>0&&q[0].path.startsWith('assets/r3615/'),q&&q.length);
 ok('벽에 건 것에는 바닥 그림자를 두지 않는다',!!on.A.casts&&pair.every(([,,m])=>on.A.casts(m.rows.filter(p=>p.up),cells).length===0));
 ok('옛 그림(끔)에는 새 그림자가 없다',!!off.A.casts&&pair.every(([,m])=>off.A.casts(m.rows,cells).length===0));
 // 벽 너머: 가운데 줄이 벽인 바닥에서 그림자는 물건이 선 쪽에만
 const k=arts.find(k=>N.art[k][13]&&N.art[k][13][0][6]>1.6),fl=[];for(let y=0;y<8;y++)for(let x=0;x<9;x++)if(x!==4)fl.push([x,y]);
 const probe=(gx,gy)=>on.A.casts([{gx,gy,foot:N.art[k][7],r1740:k,cast:[N.atlas[N.art[k][0]][4],N.art[k][13][0]]}],fl)[0]||{pos:[]},g=k&&on.A.casts?probe(3.2,4.5):{pos:[]},X=g.pos.filter((_,i)=>i%3===0);ok('그림자가 벽을 넘어 옆방 바닥으로 새지 않는다',X.length>0&&Math.max(...X)<=4+1e-6,[k,Math.max(...X)]);
 const g2=k&&on.A.casts?probe(-5,-5):null;ok('바닥 밖에 선 것은 그림자를 그리지 않는다(멈추지 않음)',!!g2&&!g2.pos.length);
 ok('그림자 그림 좌표가 0~1 안',!!on.A.casts&&pair.every(([,,m])=>on.A.casts(m.rows,cells).every(q=>q.uv.every(v=>v>=-1e-6&&v<=1+1e-6)&&q.pos.every(Number.isFinite))));}

// ---- ⑤ 그림 ----
{const q={};for(const k of arts){const g=(E,a)=>[E.atlas[a[0]][0],a[1],a[2],a[3],a[4],a[9]?a[9][0]:1];if(kept.has(k)||!N.art[k])continue;const c=N.art[k][13]?.[0];q[k]={old:g(O,O.art[k]),new:g(N,N.art[k]),mir:N.art[k][12]?[N.atlas[N.art[k][0]][0],...N.art[k][12].slice(0,4),1]:null,cast:c?[N.atlas[N.art[k][0]][4][0],...c.slice(0,4)]:null};}
 let r={};try{r=JSON.parse(cp.execFileSync('python3',[path.join(__dirname,'look-check.py'),path.join(ROOT,RT)],{input:JSON.stringify(q),maxBuffer:1<<27}).toString());}catch(e){ok('그림 검사 도구가 돈다',false,String(e).slice(0,300));}
 const L=Object.entries(r),bad=f=>L.filter(([,v])=>f(v)).map(([k,v])=>[k,v]);const med=f=>{const s=L.map(([,v])=>f(v)).sort((a,b)=>a-b);return s[s.length>>1];};
 ok('묶음 안에 온전히, 위아래가 잘리지 않음',L.length>0&&!bad(v=>!v.fit||v.cut>.25).length,bad(v=>!v.fit||v.cut>.25));
 ok('흰 테가 없다',L.length>0&&!bad(v=>v.halo>.12).length,bad(v=>v.halo>.12));
 ok('떠 있는 찌꺼기가 옛 그림보다 늘지 않는다(둘 이하이거나 옛 것 이하)',L.length>0&&!bad(v=>v.bits>Math.max(2,v.bits0)).length,bad(v=>v.bits>Math.max(2,v.bits0)));
 ok('겉면 결이 살아났다: 잔결 대비가 옛 그림의 1.4배 이상(가운데 값)',L.length>0&&med(v=>v.detail/v.detail0)>=1.4,L.length?med(v=>v.detail/v.detail0):0);
 ok('덩어리 명암이 또렷하다: 밝은 곳과 어두운 곳의 차이가 옛 그림의 1.15배 이상(가운데 값), 평균 밝기는 옛 것의 .6~1.35배',L.length>0&&med(v=>v.range/v.range0)>=1.15&&!bad(v=>v.mean/v.mean0<.6||v.mean/v.mean0>1.35).length,[L.length?med(v=>v.range/v.range0):0,bad(v=>v.mean/v.mean0<.6||v.mean/v.mean0>1.35).map(([k,v])=>[k,v.mean,v.mean0])]);
 ok('빛이 늘 왼쪽에서 온다: 뒤집어 구운 그림은 원본을 거울처럼 뒤집은 것이 아니다',L.length>0&&L.filter(([,v])=>v.mirror!=null).length>0&&!bad(v=>v.mirror!=null&&v.mirror<3).length,bad(v=>v.mirror!=null&&v.mirror<3));
 ok('그림자는 동그라미가 아니라 물건 모양이고 비어 있지 않다',L.length>0&&!bad(v=>v.cast&&(v.cast.fill<.03||v.cast.disc>.94)).length,bad(v=>v.cast&&(v.cast.fill<.03||v.cast.disc>.94)).map(([k,v])=>[k,v.cast]));}

// ---- ⑥ 끄기·깨진 자료·메모리 ----
{const e=mk({sb:sb=>{sb.localStorage.setItem('storyworld.r3615.props3d','{"on":false}');}});ok('끄면 옛 그림·옛 자료 그대로',!!API&&JSON.stringify(e.A.data.art)===JSON.stringify(O.art)&&JSON.stringify(e.A.data.atlas)===JSON.stringify(O.atlas));}
{const e=mk({sb:sb=>{sb.localStorage.setItem('storyworld.r3615.props3d','{깨짐');}});ok('저장값이 깨져도 켠 채로 연다',!!API&&JSON.stringify(e.A.data.atlas)===JSON.stringify(N.atlas));}
{const an=covered.length?O.art[rowArt(O,covered[0])[0]][0]:'x';let bad=0;for(const hurt of[d=>{delete d[an].art[Object.keys(d[an].art)[0]];},d=>{d[an].atlas=null;},d=>{d[an].art[Object.keys(d[an].art)[0]]=[0,0,NaN,4,1,1];},d=>{d.nowhere={atlas:['x',1,1,2],cast:['y',1,1],keep:[],art:{},shadow:{}};}]){
  const e=engine({pre:sb=>{const vm=require('vm');for(const f of DATA)vm.runInContext(src(f),sb);for(const d of sb.__STORYWORLD_PROPS3D_DATA_R3615__||[])if(d[an]||hurt.toString().includes('nowhere'))hurt(d);try{vm.runInContext(src(MAIN),sb);}catch(x){bad++;}}});
  const D=e.A.data;for(const k of Object.keys(O.art)){const a=D.art[k];if(!a||!D.atlas[a[0]]||a.slice(1,7).some(v=>!Number.isFinite(v)))bad++;if(k.startsWith(an+'/')&&!hurt.toString().includes('nowhere')&&D.atlas[an][0]!==O.atlas[an][0])bad++;}}
 ok('자료 한 묶음이 깨지면 그 지역만 옛 그림으로 돌아간다(반쪽 섞임 없음)',!!API&&bad===0,bad);}
{const px=E=>covered.map(z=>{const a=E.atlas[E.art[rowArt(E,z)[0]][0]];return a[1]*a[2]+(a[4]?a[4][1]*a[4][2]:0);}),a=px(O),b=px(N),w=b.map((v,i)=>v/a[i]);ok('그림 메모리: 지역마다 옛 것의 2.1배 이하이고 가로·세로 2048 이하',covered.length>0&&w.every(v=>v<=2.1)&&covered.every(z=>N.atlas[N.art[rowArt(N,z)[0]][0]].slice(1,3).every(v=>v<=2048)),covered.map((z,i)=>[z,+w[i].toFixed(2)]).filter(q=>q[1]>2.1));
 const F=read('r96/client-source/first-face-r2066.js'),fn=/function setArt\(packs,id\)\{.*?\n/.exec(F)?.[0],setArt=fn&&new Function(fn+';return setArt;')();ok('첫 화면이 미리 받는 그림도 새 것만(옛 묶음을 함께 받지 않는다)',!!setArt&&covered.length>0&&covered.every(z=>{const L=[...setArt(on.sb.__STORYWORLD_STORY_SET_PACKS_R1740__,z)];return L.some(p=>p.startsWith('assets/r3615/'))&&!L.some(p=>p.startsWith('assets/r1740/atlas/'));}));}

{const bad=Object.entries(N.art).filter(([k,v])=>v[12]&&(Math.abs(v[12][3]-v[4])>Math.max(4,.04*v[4])||Math.abs(v[12][2]-v[3])>Math.max(4,.04*v[3]))).map(([k,v])=>[k,v[3],v[4],v[12][2],v[12][3]]);
 ok('모형째 뒤집은 그림은 바로 선 그림과 크기가 같다(글씨·조각이 딴 데 떨어지지 않는다)',covered.length>0&&!bad.length,bad.slice(0,6));}
// ---- ⑦ 회귀 ----
{const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),bad=pair.filter(([,a,b])=>!same(a.boxes,b.boxes)||!same(a.lamps,b.lamps)||a.rows.length!==b.rows.length||a.rows.some((p,i)=>p.gx!==b.rows[i].gx||p.gy!==b.rows[i].gy||p.id!==b.rows[i].id||!same(p.front,b.rows[i].front)||!same(p.foot,b.rows[i].foot))).map(q=>q[0]);
 ok('자리·막힘·등불·앞뒤 가림 기준이 모든 지역에서 그대로다',covered.length>0&&!bad.length,bad);
 ok('덮지 않은 지역은 손대지 않는다',Object.keys(O.zone).filter(z=>!covered.includes(z)).every(z=>rowArt(O,z).every(k=>same(O.art[k],N.art[k]))));}
const f=rows.filter(v=>!v).length;console.log(f?`실패 ${f}/${rows.length}`:`통과 ${rows.length}/${rows.length}`);process.exit(f?1:0);
