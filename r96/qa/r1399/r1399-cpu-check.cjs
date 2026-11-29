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
// 배정: restHando 만
const MAP='restHando';
ok(MAP+' → '+ID,IX.maps[MAP].track===ID&&IX.maps[MAP].episode==='m9');
const others=Object.keys(IX.maps).filter(z=>z!==MAP);
ok('다른 맵 '+others.length+'곳은 그대로(이 곡 아님)',others.every(z=>IX.maps[z].track!==ID));
ok('hub 는 G선상의 아리아 그대로',IX.maps.hub.track==='air');
ok('두 사람의 성 탐색 맵은 월광 그대로',['hando01','hando02'].every(z=>IX.maps[z].track==='moonlight')&&IX.maps.hando03.track==='sonata2-finale');
ok('에피소드 표 m9 는 그대로',IX.episodes.find(e=>e.id==='m9').main==='moonlight');
ok('카이로노미콘 쉼터는 녹턴 그대로',IX.maps.restLast3.track==='chopin-nocturne-55-1'&&IX.maps.restKairo.track==='chopin-nocturne-55-1');
ok('m9 에피소드 곡 수 3 이하',new Set(IX.episodes.find(e=>e.id==='m9').maps.map(z=>IX.maps[z].track)).size<=3);
ok('사몽 장·대체 곡은 그대로',Object.values(IX.samong.episodes).every(e=>e.main!==ID&&e.climax!==ID)&&IX.fallbackTrack==='air');
ok('바꾸기 전 배정 기록(restHando=월광)',IX.r1399?.was?.maps?.[MAP]==='moonlight');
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
ok('MUSIC_CREDITS.md 에 악흥의 순간 3번',mc.includes('Moment musical No. 3')&&mc.includes(t.performer)&&mc.includes(t.licenseUrl)&&mc.includes('restHando'));
const doc=fs.readFileSync(path.join(ROOT,'docs/sound-rules.md'),'utf8');
ok('소리 규칙 문서에 R1399',/R1399/.test(doc)&&/악흥의 순간/.test(doc));
ok('pages.yml 에 이 검사',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1399/r1399-cpu-check.cjs'));
ok('runtime-manifest 에 새 ogg',read('runtime-manifest.json').includes('assets/r1399/bgm/'+ID+'.ogg'));
console.log('\nR1399 CPU '+n+'/'+n);
