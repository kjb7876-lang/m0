// R1399 — 슈베르트 악흥의 순간 3번(D.780 No.3) BGM(사용자 2026-11-29 11:23Z "CC0나 퍼블릭 도메인으로 풀린 녹음(Musopen 등)을 쓰기 브금중하나로 알아서 적용").
// 제6부 쉼터 「잘못 이어진 기록」(restHando)에 넣는다. 검사: 라이선스(상업 가능·변경 가능)·출처·원본 해시·파일 해시·길이·음량, 배정(restHando 만 바뀜),
// R308 이 restHando 에서 실제로 이 곡을 고르는지, R353 설정 목록, 크레딧(MUSIC_CREDITS.md·자산 폴더 CREDITS.md), 소리 규칙 문서.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.resolve(__dirname,'../..'),ROOT=path.resolve(R,'..'),read=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0;const ok=(name,c)=>{if(!c)throw new Error('FAIL: '+name);n++;console.log('ok -',name);};
const IX=JSON.parse(read('runtime-text/assets/r308/bgm/index.json'));
const ID='schubert-moment-3',t=IX.tracks[ID];
ok('목록에 '+ID,!!t);
ok('제목·작곡가',/Moment musical No\. 3 in F minor/.test(t.title)&&/D\. ?780/.test(t.title)&&t.composer==='Franz Schubert');
const LIC={'CC0':'https://creativecommons.org/publicdomain/zero/1.0/','Public domain':'https://creativecommons.org/publicdomain/mark/1.0/','CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/'};
ok('라이선스 상업·변경 가능('+t.license+')',LIC[t.license]&&t.licenseUrl===LIC[t.license]&&!/NC|ND|SA/.test(t.license));
ok('연주자 표기',typeof t.performer==='string'&&t.performer.length>3);
ok('출처 페이지·원본 파일 https',/^https:\/\//.test(t.source||'')&&/^https:\/\//.test(t.sourceFile||''));
ok('라이선스 증거 문장',(t.licenseEvidence||'').length>80&&(t.licenseEvidence.includes(t.license)||/CC BY 4\.0|CC0|Public Domain/i.test(t.licenseEvidence)));
ok('미국 녹음 권리 검토 기록(1923~1946 녹음 아님)',/MMA|Music Modernization/.test(t.rightsReview||'')&&/1923/.test(t.rightsReview||''));
ok('원본 해시·크기·md5',/^[0-9a-f]{64}$/.test(t.originalSha256||'')&&t.originalBytes>100000&&/^[0-9a-f]{32}$/.test(t.originalMd5||''));
ok('조성 확인 F단조',/F min/.test(t.keyCheck||''));
const b=fs.readFileSync(path.join(R,'runtime-text',t.path));
ok('ogg 경로·크기·해시',/^assets\/r1399\/bgm\/[a-z0-9-]+\.ogg$/.test(t.path)&&b.length===t.bytes&&crypto.createHash('sha256').update(b).digest('hex')===t.sha256);
ok('ogg 머리',b.slice(0,4).toString()==='OggS');
ok('파일 1.5MB 이하('+t.bytes+')',t.bytes<=1.5e6);
ok('길이 90~130초('+t.durationSec+')',t.durationSec>=90&&t.durationSec<=130);
ok('음량 −18 LUFS 근처·gain 0.5~0.7',Math.abs((t.lufs??-99)+18)<=1.5&&t.gain>=.5&&t.gain<=.7);
ok('가공 기록·origin',/LUFS/.test(t.changes||'')&&t.origin==='R1399'&&typeof t.why==='string'&&t.why.length>10);
// 배정: restHando + 초반부(사용자 2026-11-29 12:55Z "초반부에도 넣어 너무자주 반복되는곡사이") — 같은 곡이 줄지어 나오는 구간에 섞는다
const MAP='restHando',EARLY={ep1a09:'chopin-etude-lament',ep1b02:'danse-macabre',ep1b05:'danse-macabre'};
const MINE=[MAP,...Object.keys(EARLY)];
ok(MAP+' → '+ID,IX.maps[MAP].track===ID&&IX.maps[MAP].episode==='m9');
for(const z of Object.keys(EARLY))ok('초반부 '+z+' → '+ID,IX.maps[z].track===ID&&IX.maps[z].role==='main');
const others=Object.keys(IX.maps).filter(z=>!MINE.includes(z));
ok('다른 맵 '+others.length+'곳은 그대로(이 곡 아님)',others.every(z=>IX.maps[z].track!==ID));
ok('맘몬의 금고(ep1b06)는 손대지 않음',IX.maps.ep1b06.track==='danse-macabre');
ok('병원 구간은 연습곡과 번갈아(ep1a08·ep1a09b·ep1a10 연습곡 Op.10-6, 절정 ep1a11 혁명)',['ep1a08','ep1a09b','ep1a10'].every(z=>IX.maps[z].track==='chopin-etude-lament')&&IX.maps.ep1a11.track==='revolutionary');
ok('일곱 대죄 구간은 죽음의 무도와 번갈아(ep1b03·04·06b·07 죽음의 무도, 절정 모차르트 40번)',['ep1b03','ep1b04','ep1b06b','ep1b07'].every(z=>IX.maps[z].track==='danse-macabre')&&IX.maps.ep1b08.track==='mozart40');
const run=po=>{let best=0,cur=0,prev=null;for(const z of po){const tr=IX.maps[z]?.track;cur=tr===prev?cur+1:1;prev=tr;best=Math.max(best,cur);}return best;};
const seg=['ep1a08','ep1a09','ep1a09b','ep1a10','ep1b02','ep1b03','ep1b04','ep1b05','ep1b06','ep1b06b','ep1b07'];
ok('병원·일곱 대죄 구간에서 같은 곡 연속 최대 3맵('+run(seg)+')',run(seg)<=3);
ok('hub 는 G선상의 아리아 그대로',IX.maps.hub.track==='air');
ok('dist00~dist06 은 그대로(R353 손질·검사 대상)',['dist00','dist01','dist02','dist03','dist04','dist05'].every(z=>IX.maps[z].track==='toccata')&&IX.maps.dist06.track==='danse-macabre-1925');
ok('두 사람의 성 탐색 맵은 월광 그대로',['hando01','hando02'].every(z=>IX.maps[z].track==='moonlight')&&IX.maps.hando03.track==='sonata2-finale');
for(const e of ['m2','m4','m9'])ok(e+' 에피소드 곡 수 3 이하',new Set(IX.episodes.find(x=>x.id===e).maps.map(z=>IX.maps[z].track)).size<=3);
ok('에피소드 대표 곡은 그대로',IX.episodes.find(e=>e.id==='m2').main==='chopin-etude-lament'&&IX.episodes.find(e=>e.id==='m4').main==='danse-macabre'&&IX.episodes.find(e=>e.id==='m9').main==='moonlight');
ok('사몽 장·대체 곡은 그대로',Object.values(IX.samong.episodes).every(e=>e.main!==ID&&e.climax!==ID)&&IX.fallbackTrack==='air');
ok('바꾸기 전 배정 기록',IX.r1399?.was?.maps?.[MAP]==='moonlight'&&Object.entries(EARLY).every(([z,tr])=>IX.r1399.was.maps[z]===tr));
ok('라이선스 정책에 NC·ND 금지 그대로',/NC·ND/.test(IX.licensePolicy));
// R308 이 hub 에서 실제로 고르는 곡
const src=read('client-source/bgm-map-r308.js');
const c={console,Audio:class{constructor(){this.paused=true;this.currentTime=0;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}set src(v){this._s=v;}get src(){return this._s;}},
 performance:{now:()=>0},Date:{now:()=>0},localStorage:{getItem:()=>null,setItem(){}},document:{hidden:false,addEventListener(){},getElementById:()=>null},
 fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(JSON.stringify(IX)))}),addEventListener(){},toast(){},globalThis:{}};
c.window=c;vm.createContext(c);
vm.runInContext(`var started=true,loading=false,modal=null,voiceElement=null,zone='restHando',room={engaged:false,enemies:[]},settings={music:true,bgm:.8};function musicTick(){}`,c);
c.window.__STORYWORLD_SAMONG_ZONES_R115__={chapters:{}};
vm.runInContext(src,c,{filename:'bgm-map-r308.js'});
const sel=c.window.__STORYWORLD_BGM_MAP_R308__.resolve(MAP,IX,{chapters:{}});
ok('R308 resolve('+MAP+') → '+(sel&&sel.track),sel&&sel.track===ID);
ok('R308 resolve(hub) 그대로 air',c.window.__STORYWORLD_BGM_MAP_R308__.resolve('hub',IX,{chapters:{}}).track==='air');
ok('R308 resolve(ep1b05) → '+ID,c.window.__STORYWORLD_BGM_MAP_R308__.resolve('ep1b05',IX,{chapters:{}}).track===ID);
ok('R308 resolve(kair01) 그대로 녹턴',c.window.__STORYWORLD_BGM_MAP_R308__.resolve('kair01',IX,{chapters:{}}).track==='chopin-nocturne-55-1');
// R353 설정 목록
const pick=read('client-source/bgm-pick-r353.js');
ok('R353 목록에 '+ID+'(한국어 제목·슈베르트)',new RegExp("\\['"+ID+"','악흥의 순간[^']*','슈베르트'\\]").test(pick));
ok('R353 런타임 사본도 같음',read('runtime-text/bgm-pick-r353.js')===pick);
// R313 HUD 곡 제목(한국어)
const hud=read("client-source/hud-bgm-hwando-w-r313.js");
ok("R313 작곡가 슈베르트",/'Franz Schubert':'슈베르트'/.test(hud));
ok("R313 제목 한국어",hud.includes(JSON.stringify(t.title)+":'악흥의 순간 3번'"));
ok("R313 설명",hud.includes(JSON.stringify(t.title)+":'"));
// 크레딧·문서
const cr=read('runtime-text/assets/r1399/bgm/CREDITS.md');
ok('자산 CREDITS.md 연주자·라이선스·출처',cr.includes(t.performer)&&cr.includes(t.license)&&cr.includes(t.source)&&cr.includes(t.originalSha256));
const mc=fs.readFileSync(path.join(ROOT,'MUSIC_CREDITS.md'),'utf8');
ok('MUSIC_CREDITS.md 에 악흥의 순간 3번',mc.includes('Moment musical No. 3')&&mc.includes(t.performer)&&mc.includes(t.licenseUrl)&&mc.includes('restHando')&&mc.includes('ep1a09')&&mc.includes('ep1b02')&&mc.includes('ep1b05'));
const doc=fs.readFileSync(path.join(ROOT,'docs/sound-rules.md'),'utf8');
ok('소리 규칙 문서에 R1399',/R1399/.test(doc)&&/악흥의 순간/.test(doc));
ok('pages.yml 에 이 검사',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1399/r1399-cpu-check.cjs'));
ok('runtime-manifest 에 새 ogg',read('runtime-manifest.json').includes('assets/r1399/bgm/'+ID+'.ogg'));
console.log('\nR1399 CPU '+n+'/'+n);
