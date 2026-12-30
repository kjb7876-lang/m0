'use strict';
// R3930 다음 맵 그림(사용자 2026-12-30 "맵넘어갈때 다음맵이미지나오는거 기존원화사용하지말고 현재 맵기준으로 알맞게 고품질로"):
//  모든 맵(본편 64·사몽과 사몽역행 163)에 지금 맵을 찍은 그림이 있고, 불러오는 창이 그것을 쓰며, 못 받으면 예전 그림으로 버틴다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d).slice(0,400):'');};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const N='map-card-r3930.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),A=path.join(R,'runtime-text/assets/r3930');
const rows=new Map(JSON.parse(rd(path.join(R,'runtime-manifest.json'))).files.map(f=>[f.path,f]));
// ① 모든 맵: 본편은 이름표(64곳), 사몽은 구역 자료에서
const w0={};w0.window=w0;const Z={};
for(const f of ['samong-zones-r115-data.js'])vm.runInNewContext(rd(path.join(R,'client-source',f)),w0);
for(const [k,v] of Object.entries(w0.__STORYWORLD_SAMONG_ZONES_R115_DATA__.chapters))Z[k]=v.map(z=>z.id);
const s02=[...new Set(rd(path.join(R,'client-source/samong-zones-r115.js')).match(/sz115-S02-\d+/g)||[])];
const views=JSON.parse(rd(path.join(R,'tools/r3930/views.json'))||'{}'),ids=Object.keys(views),story=ids.filter(i=>!/^sz\d+-/.test(i)),dream=ids.filter(i=>/^sz\d+-/.test(i));
const names=JSON.parse(rd(path.join(R,'qa/r2066/region-names.json')));
ok(story.length===names.length&&names.length===64,'본편 맵 64곳 모두 찍을 자리가 있음',story.length);
{const miss=[...Object.values(Z).flat(),...s02].filter(i=>!views[i]);ok(dream.length===163&&!miss.length,'사몽·사몽역행 163구역 모두 찍을 자리가 있음',{n:dream.length,miss:miss.slice(0,8)});}
// ② 그림: 크기·무게·배포 목록·서로 다름
const size=f=>{const b=fs.readFileSync(f);if(b.toString('latin1',0,4)!=='RIFF'||b.toString('latin1',8,12)!=='WEBP')return[0,0];const t=b.toString('latin1',12,16);return t==='VP8 '?[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]:t==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:[0,0];};
let miss=[],dim=[],heavy=[],unl=[],total=0;const seen=new Map(),twin=[];
for(const i of ids){const f=path.join(A,i+'.webp');if(!fs.existsSync(f)){miss.push(i);continue;}const b=fs.statSync(f).size,h=sha(f),[w,hh]=size(f);total+=b;if(w!==1600||hh!==900)dim.push([i,w,hh]);if(b>300e3)heavy.push([i,b]);if(b<12e3)heavy.push([i,b]);if(rows.get('assets/r3930/'+i+'.webp')?.sha256!==h)unl.push(i);if(seen.has(h))twin.push([seen.get(h),i]);seen.set(h,i);}
ok(ids.length&&!miss.length,'맵마다 그림 파일이 있음',miss.slice(0,8));ok(ids.length&&!dim.length&&!miss.length,'모두 1600×900',dim.slice(0,5));
ok(ids.length&&!heavy.length&&!miss.length,'한 장 12KB~300KB(빈 검은 그림·너무 무거운 그림 없음)',heavy.slice(0,8));ok(ids.length&&!unl.length&&!miss.length,'배포 목록의 지문과 같음',unl.slice(0,8));
ok(ids.length&&!twin.length,'다른 맵끼리 같은 그림을 쓰지 않음',twin.slice(0,5));ok(total>0&&total<45e6,'합 45MB 아래',total);
{const extra=fs.existsSync(A)?fs.readdirSync(A).filter(f=>/\.webp$/.test(f)&&!views[f.slice(0,-5)]):['없음'];ok(!extra.length,'쓰지 않는 그림이 남아 있지 않음',extra.slice(0,5));}
// ③ 규칙(창 없이)
const T={};T.window=T;let err=null;try{vm.runInNewContext(src,{window:T,setTimeout(){},performance});}catch(e){err=e.message;}
const M=T.__STORYWORLD_MAP_CARD_R3930__;ok(!!M&&!err,'창이 없어도 오류 없이 읽힘',err);
const P=M?.pure||{},call=(f,...a)=>{try{return P[f](...a);}catch(e){return 'ERR '+e.message;}};
ok(M&&JSON.stringify([...M.IDS].sort())===JSON.stringify([...ids].sort()),'게임이 아는 맵 목록 = 찍은 맵 목록');
const eps=[{key:'P',title:'주인 없는 자장가',chapter:'제9부 — 사몽',host:'dist05'},{key:'S-01',title:'꿰맨 장미의 집',chapter:'제9부 — 사몽',host:'ep1b05'}],zones=[[{id:'sz115-P-1',title:'코어 곁의 열린 문'},{id:'sz115-P-2',title:'가장 굵은 뿌리'}],[{id:'sz115-S01-1',title:'찻잔 안의 집'}]];
const def={id:'dist03',title:'무너진 성',map:'old.webp',chapter:'제1부 — 마지막 수호자 EGO'},host={id:'ep1b05',title:'붉은 하이힐',map:'old2.png',chapter:'제2부 — x'};
let c=call('card',def,null,eps,zones);ok(c?.src==='assets/r3930/dist03.webp'&&c.old==='old.webp'&&!c.name,'본편: 그 맵을 찍은 그림, 예전 그림은 예비',c);
c=call('card',host,{active:true,ep:1,zone:'sz115-S01-1'},eps,zones);ok(c?.src==='assets/r3930/sz115-S01-1.webp'&&c.name==='찻잔 안의 집'&&/제9부/.test(c.chapter)&&/꿰맨 장미의 집/.test(c.chapter),'사몽 구역: 빌려 온 본편 이름·그림이 아니라 그 구역의 이름·장·그림',c);
c=call('card',host,{active:false,ep:1,zone:'sz115-S01-1'},eps,zones);ok(c?.src==='assets/r3930/ep1b05.webp'&&!c.name,'사몽을 나온 뒤에는 본편 그림(지난 구역이 남지 않음)',c);
c=call('card',def,{active:true,ep:1,zone:'sz115-S01-1'},eps,zones);ok(c?.src==='assets/r3930/dist03.webp'&&!c.name,'구역을 빌려 주는 지역이 아니면 본편 그림',c);
c=call('card',{id:'nowhere',map:'old.webp'},null,eps,zones);ok(c?.src===null&&c.old==='old.webp','모르는 맵: 예전 그림 그대로',c);
c=call('card',null,null,eps,zones);ok(c===null,'지역이 없으면 아무것도 하지 않음',c);
const reg={a:{id:'a',index:1,exits:{e:'b',w:'z'}},b:{id:'b',index:2,exits:{w:'a'}},z:{id:'z',index:0,exits:{e:'a'}}};
ok(JSON.stringify(call('ahead',reg.a,reg,null,eps,zones))==='["b"]','미리 받기: 앞으로 갈 맵 하나만(지나온 맵은 아님)',call('ahead',reg.a,reg,null,eps,zones));
ok(JSON.stringify(call('ahead',host,reg,{active:true,ep:0,zone:'sz115-P-1'},eps,zones))==='["sz115-P-2"]'&&JSON.stringify(call('ahead',host,reg,{active:true,ep:0,zone:'sz115-P-2'},eps,zones))==='["sz115-S01-1"]'&&JSON.stringify(call('ahead',host,reg,{active:true,ep:1,zone:'sz115-S01-1'},eps,zones))==='[]','미리 받기: 사몽은 다음 구역, 장 끝이면 다음 장 첫 구역, 맨 끝이면 없음');
ok(JSON.stringify(call('ahead',{id:'q',index:9},reg,null,eps,zones))==='[]','미리 받기: 길이 없는 맵에서도 오류 없음');
// 예전 원화는 이제 기다리지 않는다: 새 그림이 있는 맵만
ok(JSON.stringify(call('lighten',['old.webp','x.png','b.png'],def))==='["x.png","b.png"]','불러오기 목록에서 예전 원화만 빠짐',call('lighten',['old.webp','x.png','b.png'],def));
ok(JSON.stringify(call('lighten',['old.webp','x.png'],{id:'nowhere',map:'old.webp'}))==='["old.webp","x.png"]','새 그림이 없는 맵은 예전대로 받음');
ok(JSON.stringify(call('lighten',['x.png'],null))==='["x.png"]','지역을 모르면 목록 그대로');
// ④ 연결
const face=rd(path.join(R,'client-source/first-face-r2066.js'));
ok(/__STORYWORLD_MAP_CARD_R3930__/.test(face),'불러오는 창·난이도 창(R2066)이 새 그림을 물어봄');
ok(src&&rd(path.join(R,'runtime-text',N))===src&&rd(path.join(R,'runtime-text/first-face-r2066.js'))===face,'runtime-text 사본 = client-source');
const t=x=>html.indexOf('<script src="./'+x+'"></script>');ok(t(N)>0&&t(N)<t('first-face-r2066.js'),'index.html: 첫 화면 모듈보다 먼저');
const V=rd(path.join(ROOT,'scripts/verify-r96-public.py')),Y=rd(path.join(ROOT,'.github/workflows/pages.yml'));
ok(V.includes("'"+N+"'")&&V.includes('assets/r3930/'),'verify-r96-public.py 기대 목록(코드·그림)');ok(Y.includes('node r96/qa/r3930/r3930-cpu-check.cjs'),'pages.yml CPU 검사 줄');
ok(!/setInterval/.test(src)&&/storyworld\.r3930\.card/.test(src),'계속 도는 타이머 없음 · 끄기 열쇠 있음');
console.log(`\nR3930 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
