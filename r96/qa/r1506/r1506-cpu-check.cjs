// (R353 틀 재사용) CPU 검사 — 설정의 배경음악 고르기(자동/고정/다음 곡, 저장) + 자동 배정 손질(바흐 토카타 줄이기·생상스 죽음의 무도 늘리기).
// R308(bgm-map) + R353 을 VM 에 가짜 Audio·localStorage 로 함께 돌려, 실제 재생 덱의 곡을 본다. 브라우저·실기기 아님.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(R,p),'utf8');
let n=0;const ok=(name,c)=>{if(!c)throw new Error('FAIL: '+name);n++;console.log('ok -',name);};
const src308=read('client-source/bgm-map-r308.js'),src=read('client-source/bgm-pick-r353.js'),IX=JSON.parse(read('runtime-text/assets/r308/bgm/index.json'));
const camp=(()=>{const h=read('runtime-text/index.html');const m=/window\.__STORYWORLD_CAMPAIGN_DATA_R54__=(\{.*?\});?\n/.exec(h);return JSON.parse(m[1]);})();
const sb={window:{},console};vm.createContext(sb);vm.runInContext(read('client-source/samong-zones-r115-data.js'),sb);
const chapters=JSON.parse(JSON.stringify(sb.window.__STORYWORLD_SAMONG_ZONES_R115_DATA__.chapters));
function boot(store){const audios=[];class Audio{constructor(){this.currentTime=0;this.duration=NaN;this.paused=true;this.volume=0;this.readyState=0;this.ls={};this._src='';audios.push(this);}
  set src(v){this._src=v;this.currentTime=0;this.readyState=4;this.duration=200;this.loads=(this.loads||0)+1;}get src(){return this._src;}
  play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(e,f){(this.ls[e]=this.ls[e]||[]).push(f);}}
 const c={console,Audio,performance:{now:()=>c.__t},__t:0,Date:{now:()=>c.__t},localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},
  document:{hidden:false,addEventListener(){},getElementById:()=>null},setTimeout:()=>0,setInterval:()=>0,
  fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(JSON.stringify(IX)))}),addEventListener(){},toast(){},globalThis:{}};
 c.window=c;vm.createContext(c);
 vm.runInContext(`var started=true,loading=false,modal=null,voiceElement=null,zone='hub',room={engaged:false,enemies:[]},settings={music:true,bgm:.8},nativeLoud=0,opened=0;
  function musicTick(){if(settings.music)nativeLoud++;} function showSettings(){opened++;}`,c);
 c.window.__STORYWORLD_SAMONG_ZONES_R115__={chapters};
 vm.runInContext(src308,c,{filename:'bgm-map-r308.js'});vm.runInContext(src,c,{filename:'bgm-pick-r353.js'});
 const T=ms=>{c.__t+=ms;},tick=()=>{c.musicTick();T(100);},run=k=>{for(let i=0;i<k;i++)tick();};
 const go=z=>{vm.runInContext('zone='+JSON.stringify(z),c);run(40);};
 return{c,audios,run,go,map:c.window.__STORYWORLD_BGM_MAP_R308__,pick:c.window.__STORYWORLD_BGM_PICK_R353__,
  A:()=>c.window.__STORYWORLD_BGM_MAP_R308__.inspect().active,loads:()=>audios.reduce((a,x)=>a+(x.loads||0),0),audible:()=>audios.filter(a=>!a.paused)};}

// R1506 — 그리그 「산왕의 궁전에서」를 게임 맨 첫 맵(dist00 악마화 나무의 정원) BGM 으로(사용자 2026-12-20 "알아서 너가찾아서 적용 맨첫맵부터").
// 곡·녹음은 R195 가 이미 넣어 둔 Musopen 퍼블릭 도메인 녹음(Czech National Symphony Orchestra, Musopen Kickstarter). 새 음원 없음.
const crypto=require('crypto');
(async()=>{
 const ID='mountain-king',t=IX.tracks[ID];
 ok('목록에 '+ID,!!t&&t.composer==='Edvard Grieg');
 ok('라이선스 퍼블릭 도메인(상업 가능·NC/ND 없음)',t.license==='Public domain'&&t.licenseUrl==='https://creativecommons.org/publicdomain/mark/1.0/'&&!/NC|ND|SA/.test(t.license));
 ok('녹음 증거(Musopen·1923 이후 녹음이라 저작권 해제 선언 필요) 기록',/Musopen/.test(t.licenseEvidence)&&/public domain by its author/.test(t.licenseEvidence)&&/Public Domain Mark/.test(t.licenseEvidence));
 const b0=fs.readFileSync(path.join(R,'runtime-text',t.path));
 ok('mp3 파일 크기·해시 일치',b0.length===t.bytes&&crypto.createHash('sha256').update(b0).digest('hex')===t.sha256);
 ok('크레딧 문서에 산왕의 궁전에서 맨 첫 맵 배정 기록',/Mountain King|산왕의 궁전/.test(fs.readFileSync(path.join(R,'..','MUSIC_CREDITS.md'),'utf8'))&&/dist00/.test(fs.readFileSync(path.join(R,'..','MUSIC_CREDITS.md'),'utf8').split(/\n/).filter(l=>/산왕의 궁전|Mountain King/.test(l)).join('\n')));
 const store=new Map();const b=boot(store);await new Promise(r=>setTimeout(r,10));const P=b.pick;
 const env={chapters};const all=[...camp.portalOrder,...Object.values(chapters).flat().map(z=>z.id)];
 const per={},before={};for(const z of all){const s=b.map.resolve(z,IX,env);before[z]=s.track;per[z]=P.choose(s,IX,null).track;}
 ok('첫 맵 dist00 자동 곡 = '+ID+' (지금 '+per.dist00+')',per.dist00===ID);
 ok('dist01~05 는 죽음의 무도 그대로',['dist01','dist02','dist03','dist04','dist05'].every(z=>per[z]==='danse-macabre'));
 ok('dist06 절정은 그대로',per.dist06==='danse-macabre-1925');
 const eps={};for(const z of camp.portalOrder){const e=b.map.resolve(z,IX,env).episode;(eps[e]=eps[e]||new Set()).add(per[z]);}
 ok('에피소드마다 1~3곡 규칙 유지',Object.values(eps).every(s=>s.size>=1&&s.size<=3));
 const others=all.filter(z=>z!=='dist00'&&per[z]!==undefined);
 ok('dist00 밖에서 이 곡으로 바뀐 자동 배정은 원래 있던 곳뿐',others.every(z=>(per[z]===ID)===(before[z]===ID)));
 b.go('dist00');ok('dist00 에서 실제로 산왕의 궁전에서 재생',b.A()?.track===ID&&!b.A().paused);
 b.pick.set('fixed','danse-macabre');b.go('dist01');b.go('dist00');ok('고정 곡 선택은 여전히 이김',b.A().track==='danse-macabre');
 b.pick.set('auto');b.go('dist01');ok('자동으로 돌리면 dist01 은 죽음의 무도',b.A().track==='danse-macabre');
 console.log('R1506 BGM CPU check: '+n+' ok');
})().catch(e=>{console.error(e.message);process.exit(1);});
