'use strict';// R1536 사몽역행~엔딩 녹음 낭독: 게임이 보여 주는 문장마다 녹음이 있고, 서사 창이 순서대로 트는지.
//  사용자 2026-12-22 "사몽역행부터 엔딩까지 어제 최종본 바탕으로 오디오도 생성해서 적용해줘". 글(R1521)은 바꾸지 않는다.
//  목소리·설정은 게임에서 쓰던 것 그대로(Qwen3-TTS 1.7B CustomVoice, Sohee). 받아쓰기 대조 결과는 같은 폴더 asr-check.json.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{TextEncoder}=require('util');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
let n=0,failed=0;const ok=(m,c,d)=>{n++;if(!c)failed++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d).slice(0,400)));};
const L=require(path.join(ROOT,'scripts/build-voice-lines-r1536.cjs')),rows=L.lines(),{text:T,age,sentences}=L.load();
const w={};w.window=w;vm.createContext(w);vm.runInContext(CS('voice-r381-data.js'),w);const D=w.__STORYWORLD_VOICE_R381_DATA__,ids=new Set(D.ids);
const VD=path.join(R,'runtime-text/assets/r381/voice'),file=id=>path.join(VD,id+'.mp3');
// ── 글 범위 ──
ok('범위 = R-00~R-17·M1~M3·종장·진료기록 23구역, 서로 다른 문장 1,726개',L.KEYS.length===23&&L.KEYS.every(k=>T.sections[k])&&rows.length===1726,rows.length);
// ── 읽기 규칙(자막은 그대로, 읽기만) ──
const say=[['그는 100% 확신했다.','그는 백 퍼센트 확신했다.'],['1930년대 경성','천구백삼십년대 경성'],['약 14시간 안팎','약 열네 시간 안팎'],['24시간 관찰','이십사 시간 관찰'],['12층 객석','십이 층 객석'],['제3의 장소','제삼의 장소'],['제3자인 내가','제삼자인 내가'],['0.','영 점'],['1초 뒤 날아든','일 초 뒤 날아든'],
 ['S — 주관적 보고 (Subjective)','에스, 주관적 보고'],['정보원 (Informants): 환자','정보원: 환자'],['**`[끝]`**라는 글자','‘끝’라는 글자'],['- 환자는','환자는'],['‘J’의 인장','‘제이’의 인장'],['아무것도 바꾸지 않는 문장.','아무것도 바꾸지 않는 문장.']];
const sb=say.filter(([a,b])=>L.say(a)!==b).map(([a])=>[a,L.say(a)]);ok('읽기 규칙 '+say.length+'가지(숫자·영문·기호 경계값)',!sb.length,sb);
ok('읽기에 한글 아닌 글자가 남지 않음',rows.every(r=>/[가-힣]/.test(r.say)&&!/[0-9A-Za-z一-鿿()\[\]*`]/.test(r.say)),rows.filter(r=>/[0-9A-Za-z一-鿿()\[\]*`]/.test(r.say)).slice(0,3).map(r=>r.say));
// ── 녹음 목록·파일 ──
const miss=rows.filter(r=>!ids.has(r.id));ok('보여 주는 문장마다 녹음 목록에 있음',!miss.length,{missing:miss.length,first:miss.slice(0,3).map(r=>r.zone+' '+r.text.slice(0,20))});
// MPEG 프레임을 세어 실제 길이를 잰다(헤더만 있는 빈 파일·잘린 파일을 걸러 낸다).
const BR1=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],BR2=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],SR={3:[44100,48000,32000],2:[22050,24000,16000],0:[11025,12000,8000]};
function dur(b){let i=0,t=0,f=0;if(b.toString('latin1',0,3)==='ID3')i=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|b[9]&127);
 while(i+4<=b.length){if(b[i]!==255||(b[i+1]&0xE0)!==0xE0){i++;continue;}const v=b[i+1]>>3&3,l=b[i+1]>>1&3,br=(v===3?BR1:BR2)[b[i+2]>>4],sr=SR[v]&&SR[v][b[i+2]>>2&3];if(l!==1||!br||!sr){i++;continue;}
  const sp=v===3?1152:576,len=Math.floor(sp/8*br*1000/sr)+(b[i+2]>>1&1);t+=sp/sr;f++;i+=len;}return f?t:0;}
const noFile=[],odd=[],hashes=new Map(),dup=[];let sec=0;
for(const r of rows){if(!fs.existsSync(file(r.id))){noFile.push(r.id);continue;}const b=fs.readFileSync(file(r.id)),d=dur(b),c=r.say.replace(/\s/g,'').length;sec+=d;
 if(b.length<1500||d<.3||(c>=6&&d/c<.07)||(d>3&&d/c>.45))odd.push([r.id,+d.toFixed(2),c,r.say.slice(0,16)]);
 const h=crypto.createHash('sha256').update(b).digest('hex');if(hashes.has(h))dup.push([r.id,hashes.get(h)]);hashes.set(h,r.id);}
ok('녹음 파일이 모두 있음',!noFile.length,{missing:noFile.length,first:noFile.slice(0,3)});
ok('녹음 길이가 글자 수에 맞음(잘림·늘어짐 없음)',!noFile.length&&!odd.length,odd.slice(0,6));
ok('서로 다른 문장이 같은 녹음을 쓰지 않음',!noFile.length&&!dup.length,dup.slice(0,3));
// ── 받아쓰기 대조 ──
let asr=[];try{asr=JSON.parse(fs.readFileSync(path.join(__dirname,'asr-check.json'),'utf8'));}catch(_){}
const am=new Map(asr.map(a=>[a.id,a])),fresh=rows.filter(r=>am.has(r.id)),bad=asr.filter(a=>a.cer>=.25&&!(a.reviewed&&a.say==='영 점'));
ok('새 녹음마다 받아쓰기 대조 기록이 있음',fresh.length===1723&&asr.length===fresh.length,{asr:asr.length,matched:fresh.length});
ok('받아쓰기 글자 오차 0.25 이상  없음(영 점을 숫자로 적은 1건만 따로 확인)',asr.length>0&&!bad.length,bad.slice(0,4));
ok('대조한 파일 = 게임에 넣은 파일(sha256)',asr.length>0&&asr.every(a=>fs.existsSync(file(a.id))&&crypto.createHash('sha256').update(fs.readFileSync(file(a.id))).digest('hex')===a.sha256));
// ── 회귀: 예전 녹음은 그대로 ──
//  R2121(사용자 2026-12-24 "24문장 모두 바꾸기"): 15세에 맞춰 바꾼 24문장의 새 녹음과, 그 때문에 쉬게 된 이 구역 옛 녹음 9개를 뺀 나머지가 예전 목록과 해시까지 같아야 한다.
const R2121=JSON.parse(fs.readFileSync(path.join(R,'qa/r2121/asr-check.json'),'utf8')).map(a=>a.id),REST='af6acb4648f30972 14abea1d645a478e 2971bc7dad4c7f84 5bb2bae27a9fe5e1 17228f7ac0804be5 00d1e0c009f12838 69394a32449dfe24 010c266a386429cd a9aca99eb0e67599'.split(' ');
const nw=new Set(asr.map(a=>a.id)),old=D.ids.filter(i=>!nw.has(i)&&!R2121.includes(i)&&!REST.includes(i));
ok('예전 녹음 3,927개 목록 그대로',old.length===3927&&crypto.createHash('sha256').update(old.join(',')).digest('hex')==='385b7f34a6a8558c3be16ebe87b85d26ba70d4b6bbc31166350d76154ca7e00d',old.length);
ok('목록 정렬·중복 없음',D.ids.every((x,i)=>!i||D.ids[i-1]<x));
ok('목소리 그대로(1.7B CustomVoice · Sohee)',D.speaker==='Sohee'&&/1\.7B-CustomVoice$/.test(D.model));
// ── 15세 순화: 순화한 문장은 녹음이 있고, 순화 전 문장은 목록에 없다 ──
const blk=age.blocked().filter(i=>nw.has(i));ok('순화 전 문장은 녹음하지 않음',!blk.length,blk);
for(const [k,s] of [['R-00','손목 안쪽에 남은 오래된 흉터가 드러났다.'],['R-09','억지로 몸을 웅크려 구겨 넣었고']]){const r=rows.find(r=>r.zone===k&&r.text.includes(s));ok(k+' 순화 문장 녹음 있음',!!r&&ids.has(r.id),r&&r.id);}
// ── 묶음 등록 ──
const inp=JSON.parse(fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8')),man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f])),tp=new Set(inp.textPaths);
const unreg=rows.filter(r=>{const p='assets/r381/voice/'+r.id+'.mp3',m=man.get(p);return !tp.has(p)||!m||!fs.existsSync(file(r.id))||m.sha256!==crypto.createHash('sha256').update(fs.readFileSync(file(r.id))).digest('hex');});
ok('녹음 파일이 배포 묶음 목록에 해시까지 맞게 등록됨',!unreg.length,unreg.length);
ok('voice-r381-data.js 사본 = client-source',fs.readFileSync(path.join(R,'runtime-text/voice-r381-data.js'),'utf8')===CS('voice-r381-data.js'));
// ── 실제 재생 길(R1044 서사 창 → R381): 23구역 모두 글 순서대로 튼다 ──
function playAll(text){const out=[];let q=[];class Audio{constructor(){this.src='';this.currentTime=0;}play(){out.push(this.src);q.push(()=>this.onended&&this.onended());return Promise.resolve();}pause(){}load(){}removeAttribute(){this.src='';}}
 const el={style:{},appendChild(){},querySelector:()=>null};
 const s={console,Audio,TextEncoder,setTimeout:()=>0,clearTimeout(){},addEventListener(){},performance:{now:()=>0},document:{hidden:false,head:el,createElement:()=>({}),getElementById:()=>null},settings:{narration:true,voice:.8},storyScene:null};s.window=s;vm.createContext(s);
 s.__STORYWORLD_CINEMA_MODE_R370__={pure:{sentences},prefs:()=>({on:false})};
 for(const f of ['age15-text-r1054.js','voice-r381-data.js','voice-r381.js','narration-voice-r1044.js'])vm.runInContext(CS(f),s,{filename:f});
 s.storyScene={key:'q',text};s.__STORYWORLD_NARRATION_VOICE_R1044__.start();for(let g=0;q.length&&g<5000;g++)q.shift()();return out.map(x=>x.replace(/^.*\//,'').replace('.mp3',''));}
const wrong=[];for(const k of L.KEYS){const t=T.sections[k].blocks.flatMap(b=>b.paras).join('\n\n'),want=sentences(t).map(x=>x.text).filter(x=>/[0-9A-Za-z가-힣]/.test(x)).map(L.idOf),got=playAll(t);if(JSON.stringify(want)!==JSON.stringify(got))wrong.push([k,want.length,got.length]);}
ok('서사 창이 23구역 문장을 빠짐없이 순서대로 재생',!wrong.length,wrong);
console.log(JSON.stringify({total:n,failed,sentences:rows.length,minutes:+(sec/60).toFixed(1)}));process.exit(failed?1:0);
