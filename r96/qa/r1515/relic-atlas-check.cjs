'use strict';
// R1515 성유물 34종 아틀라스(시트 3장) + 시트별 SVG 폴백 + 영웅 배치 창 성유물 칸 위치 CPU 검사
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const rt=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8'),cs=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// 시트 1·2 는 드라이브 185 원본(aead79d9…·7560d92a…)에서 우하단 칸의 생성기 반짝이(✦)만 지운 판. 시트 3 은 원본 그대로.
const SHEETS={'relic-sheet-1.png':['290627109c9fef52d3cc54b71008a8efded98511d5ac277ebe26e70ea6e2ac33',512,512],
 'relic-sheet-2.png':['465947fdf31fd9109a46288c6d4e64c0dc8d004517a9c1bc11ccdd31a29fe668',512,512],
 'relic-sheet-3.png':['4a54329859af8309a82ad567a79dcb81e3ab8c9f3181f2d9ca538fe4863e9cc0',256,128]};
for(const f of ['survival-relic-r1482.js','hero-defense-r720.js'])ok(rt(f)===cs(f),f+' runtime-text 사본 같음');
// 시트 파일: 해시·크기(PNG 헤더)
for(const [f,[h,w,hh]] of Object.entries(SHEETS)){
 const p=path.join(R,'runtime-text','assets','relic-icons',f);ok(fs.existsSync(p),f+' 있음');const b=fs.readFileSync(p);
 ok(sha(b)===h,f+' sha256');ok(b.readUInt32BE(16)===w&&b.readUInt32BE(20)===hh,f+' 크기 '+w+'x'+hh);}
// 빌드 연결: 입력 목록·manifest 에 올라 있고 값이 맞음(손으로 고치지 않고 sync-r99 로 만든 값)
const spec=JSON.parse(fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8')),man=JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8'));
const rows=new Map(man.files.map(r=>[r.path,r]));
for(const [f,[h]] of Object.entries(SHEETS)){const k='assets/relic-icons/'+f;
 ok(spec.textPaths.includes(k)&&!spec.mediaPaths.includes(k),k+' textPaths');ok(rows.get(k)?.sha256===h,k+' manifest sha');}
ok(man.fileCount===man.files.length,'manifest fileCount');
ok(sha(fs.readFileSync(path.join(R,'runtime-manifest.json')))===spec.runtimeManifestSHA256,'manifest 해시 일치');
// 모듈 불러오기(시트별 로드 실패 흉내)
function load(failSheet,pending){
 const w={};const ctx={window:w,console,setTimeout:()=>0,localStorage:{getItem:()=>null,setItem(){}},
  document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}},querySelectorAll:()=>[]},
  Image:class{set src(u){this._u=u;if(pending)return;if(failSheet&&String(u).includes('relic-sheet-'+failSheet))this.onerror&&this.onerror();else this.onload&&this.onload();}}};
 ctx.self=ctx;vm.createContext(ctx);vm.runInContext(rt('survival-relic-r1482.js'),ctx);
 return w.__STORYWORLD_SURVIVAL_RELIC_R1482__;}
const A=load(0),P=A.pure;
ok(A.revision==='R1486-relic-7'&&P.ICON_VER==='R1486-relic-7','판 7');
const ids=P.RELICS.map(r=>r.id);ok(ids.length===34,'성유물 34종');
const sh=JSON.parse(JSON.stringify(P.ATLAS_SHEETS)),map=JSON.parse(JSON.stringify(P.ATLAS_MAP));
ok(Object.keys(sh).length===3,'시트 3장');
for(const k of [1,2,3])ok(sh[k].url.startsWith('./assets/relic-icons/relic-sheet-'+k+'.png?v=R1486-relic-7'),'시트 '+k+' URL ./assets 상대경로+캐시 버스터');
ok(ids.every(i=>map[i]),'34종 전부 매핑');ok(Object.keys(map).length===34,'매핑에 없는 아이디 없음');
const seen=new Set();for(const i of ids){const [s,r,c]=map[i];ok(s>=1&&s<=3&&r>=0&&r<sh[s].rows&&c>=0&&c<sh[s].cols,i+' 칸이 시트 안');const key=s+':'+r+':'+c;ok(!seen.has(key),i+' 칸 겹침 없음');seen.add(key);}
ok(ids.every(i=>/\.png\?v=/.test(sh[map[i][0]].url)),'아이콘마다 시트 URL');
// 정상 로드: 아틀라스 span, 좌표(경계값: 첫 칸 0%·마지막 칸 100%·시트 3은 1x2)
const h=P.relicIcon('edgeN',40);ok(/class="ri atlas s3 t/.test(h)&&/background-size:200% 100%/.test(h)&&/background-position:0\.00% 0\.00%/.test(h),'edgeN 시트3 왼쪽');
ok(/background-position:100\.00% 0\.00%/.test(P.relicIcon('wardN',40)),'wardN 시트3 오른쪽');
ok(/background-position:100\.00% 100\.00%/.test(P.relicIcon('timeM',40)),'timeM 시트1 우하단');
ok(/background-position:0\.00% 0\.00%/.test(P.relicIcon('time1',40)),'time1 시트1 좌상단');
ok(P.relicIcon('없는것',40)==='','없는 아이디는 빈 문자열');
const book=P.bookHtml([]);ok((book.match(/class="ri atlas/g)||[]).length===P.RECIPES.length*3&&!/class="ri svg/.test(book),'조합표 아이콘 전부 아틀라스(조합 '+P.RECIPES.length+'×3)');
ok(P.RECIPES.length*3===69,'조합표 아이콘 69');
// 시트 2만 실패: 그 시트 16종만 SVG, 나머지 18종은 아틀라스 유지
const B=load(2).pure;const bm=JSON.parse(JSON.stringify(B.ATLAS_MAP));let sv=0,at=0;
for(const i of ids){const x=B.relicIcon(i,40);if(bm[i][0]===2){ok(/class="ri svg/.test(x),i+' 폴백 SVG');sv++;}else{ok(/class="ri atlas/.test(x),i+' 아틀라스 유지');at++;}}
ok(sv===16&&at===18,'폴백 16·유지 18');
// 모든 시트 실패여도 34종 전부 그려짐
const C=load(1).pure,C2=load(3).pure;ok(ids.every(i=>/<svg|<span/.test(C.relicIcon(i,24))&&/<svg|<span/.test(C2.relicIcon(i,24))),'어느 시트가 실패해도 아이콘이 나옴');
// R1515b: 시트가 아직 오는 중이면(onload·onerror 전) SVG 로 그려 실패해도 빈 칸이 남지 않음. 다 받은 시트만 아틀라스.
const Pn=load(0,true).pure;ok(ids.every(i=>/class="ri svg/.test(Pn.relicIcon(i,40))),'로드 전에는 전부 SVG');
const Pn2=load(0,true).pure;ok(!/class="ri atlas/.test(Pn2.bookHtml([])),'로드 전 조합표에도 아틀라스 없음');
// 크기 경계: 너무 작거나 큰 값은 16~64로 묶임
ok(/width:16px;height:16px/.test(P.relicIcon('time1',1))&&/width:64px;height:64px/.test(P.relicIcon('time1',999)),'크기 16~64 제한');
// 값(규칙)은 그대로
ok(P.COST.draw===25&&P.SLOTS===P.SLOTS&&JSON.stringify(P.COST)===JSON.stringify(load(0).pure.COST),'뽑기 값 25 그대로');
// 영웅 배치 창: 성유물 칸이 배치 자리 아래로, data-r720* 선택자 유지
const hd=rt('hero-defense-r720.js'),a=hd.indexOf("'<h3>'+(MU?'내 배치 자리 ':'배치 자리 ')+own"),b=hd.indexOf('relicHtml+String(',a);
ok(a>0&&b>a,'배치 자리 → 성유물 칸 순서');ok(/r720Badge/.test(hd),'배치 배지');
for(const s of ['data-r720up','data-r720move','data-r720swap','data-r720replacement'])ok(hd.includes(s),s+' 유지');
new vm.Script(rt('hero-defense-r720.js'));n++;
console.log('r1515 relic atlas CPU OK',n);
