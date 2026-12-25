#!/usr/bin/env node
// R1536: 사몽역행(R-00~R-17)·미카엘라 엔딩(M1~M3)·종장·진료기록의 녹음용 문장 목록을 만든다.
//  글 = 게임이 실제로 보여 주는 글(samong-text-r103.js 에 15세 순화 age15-text-r1054.js 를 적용한 것).
//  문장 = 영화 모드(cinema-mode-r370.js) sentences() 를 파일에서 떼어 그대로 쓴다. id = SHA-1(문장)[:16].
//  say = 녹음용 읽기. 자막·id 는 원문 그대로이고, 괄호 풀이·꾸밈 기호를 빼고 숫자·영문만 한글로 읽는다.
//  사용: node scripts/build-voice-lines-r1536.cjs [출력.json]   (이미 녹음 목록에 있는 문장은 뺀다. --all 이면 모두)
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'..'),CS=f=>fs.readFileSync(path.join(ROOT,'r96/client-source',f),'utf8');
const KEYS=[...Array(18).keys()].map(i=>'R-'+String(i).padStart(2,'0')).concat(['M1','M2','M3','epilogue','record']);
const idOf=t=>crypto.createHash('sha1').update(String(t).trim()).digest('hex').slice(0,16);
const SINO=['','일','이','삼','사','오','육','칠','팔','구'];
function num(n){n=+n;if(!n)return '영';let s='';for(const [v,u] of [[1000,'천'],[100,'백'],[10,'십']]){const q=Math.floor(n/v);n%=v;if(q)s+=(q===1?'':SINO[q])+u;}return s+SINO[n];}
const HOUR=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두','열세','열네'];
function say(t){
 t=t.replace(/\([^()]*\)/g,'').replace(/[*`]/g,'').replace(/^\s*-\s+/,'').replace(/^\s*\[([^\[\]]*)\]\s*$/,'$1').replace(/\[/g,'‘').replace(/\]/g,'’');
 t=t.replace(/(\d+)%/g,(_,n)=>num(n)+' 퍼센트').replace(/제(\d+)(?=[ 의자])/g,(_,n)=>'제'+num(n));
 t=t.replace(/(\d+)시간/g,(_,n)=>(+n<HOUR.length?HOUR[+n]:num(n))+' 시간').replace(/(\d+)년대/g,(_,n)=>num(n)+'년대');
 t=t.replace(/(\d+)(층|면|인)/g,(_,n,u)=>num(n)+' '+u).replace(/(^|[^\d.])0\.$/,'$1영 점').replace(/^(\d+)초/,(_,n)=>num(n)+' 초');
 t=t.replace(/^([SOAP]) — /,(_,c)=>({S:'에스',O:'오',A:'에이',P:'피'})[c]+', ').replace(/ — /g,', ');
 t=t.replace(/SUPER ?EGO/g,'슈퍼 에고').replace(/EGO/g,'에고').replace(/AI/g,'에이아이').replace(/의목사 A/g,'의목사 에이').replace(/‘J’/g,'‘제이’');
 return t.replace(/\s+([.,?!:])/g,'$1').replace(/\s{2,}/g,' ').trim();}
function load(){const w={console};w.window=w;vm.createContext(w);
 for(const f of ['age15-text-r2121-data.js','age15-text-r1054.js','samong-text-r103.js'].filter(f=>fs.existsSync(path.join(ROOT,'r96/client-source',f))))vm.runInContext(CS(f),w,{filename:f});
 const m=CS('cinema-mode-r370.js').match(/function sentences\(text\)\{[\s\S]*?\n return out;\}/);if(!m)throw Error('sentences() not found');
 return{text:w.__STORYWORLD_SAMONG_TEXT_R103__,age:w.__STORYWORLD_AGE15_TEXT_R1054__,sentences:vm.runInNewContext('('+m[0]+')')};}
function lines(){const{text,sentences}=load(),rows=[],seen=new Set();
 for(const k of KEYS){const S=text.sections[k];for(const b of S.blocks)for(const p of b.paras)for(const x of sentences(p)){
  if(!/[0-9A-Za-z가-힣]/.test(x.text))continue;const id=idOf(x.text);if(seen.has(id))continue;seen.add(id);
  rows.push({id,zone:k,title:S.title,narrator:b.narrator||'',text:x.text,say:say(x.text)});}}
 return rows;}
module.exports={KEYS,idOf,say,load,lines};
if(require.main===module){const a=process.argv.slice(2),all=a.includes('--all'),out=a.find(x=>!x.startsWith('--'))||'lines_r1536.json';
 const w={};w.window=w;vm.createContext(w);vm.runInContext(CS('voice-r381-data.js'),w);const have=new Set(w.__STORYWORLD_VOICE_R381_DATA__.ids);
 const rows=lines().filter(r=>all||!have.has(r.id));fs.writeFileSync(out,JSON.stringify({source:'samong-text-r103.js + age15-text-r1054.js',rows},null,0));
 const left=rows.filter(r=>/[^가-힣\s.,?!…“”‘’"'·:~]/.test(r.say)||!/[가-힣]/.test(r.say));
 console.log(JSON.stringify({rows:rows.length,chars:rows.reduce((s,r)=>s+r.say.length,0),unnormalized:left.length}));for(const r of left)console.log(' left',r.zone,r.id,r.say);}
