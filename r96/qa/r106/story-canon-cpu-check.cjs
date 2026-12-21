// R106/R107/R112/R114 CPU check: the canon (R114: R112 합본의 제9부 서문·S-01까지 + 사몽이후 문체수정본 S-02~, sha256 e81e61fd…; R112: 사용자수정본 최종교정본 01~23 + 제3부~제8부 맞춤법·띄어쓰기 교정본 24~61 + 제9부 서문·문턱·S-01 맞춤법 교정본 + R106 개선본 S-02~, sha256 a74263b6…) replaces
// every story text the game shows — story mode (R54 campaign data, R75 scene data, boot-time raw story) and
// 사몽/역행 sections — and no paragraph of the earlier text survives where the new text has none.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),R=p=>path.join(root,p);
const SHA='98f9508dec6d4decf8489336b5799a9ccf9c8a071d8d633ff221937c9a4a1bda';// R180: 네오 도쿄(네오 서울 S-06) 삭제·경성의 밤 이후 각색본(2026-11-01) — 스토리 모드 문장은 R122 와 같고 사몽 S-06 이 디스토피아(DYS-01~13)로 바뀜. 이전 R122 390e9e35…
let n=0,failed=0;const check=(name,ok,detail='')=>{n++;if(!ok)failed++;console.log((ok?'PASS ':'FAIL ')+name+(ok||!detail?'':' :: '+detail));};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const canonPath=R('story-source/hapil-canon-20261101.txt'),canon=fs.readFileSync(canonPath);
check('canon file hash is the improved canon',sha(canon)===SHA,sha(canon));
const canonText=canon.toString('utf8').replace(/\r\n/g,'\n');
const norm=s=>String(s).replace(/\s+/g,' ').trim();
// R1453(2026-12-09): 스토리 모드(프롤로그~최종장) 문단은 사용자 편집본이 새 기준 — 문단 대조는 그 파일로 한다(옛 정본 파일·해시 확인은 그대로).
// R1467(2026-12-10): 사용자 편집본 v4(사몽역행 전까지, 어미 손질)가 새 기준 — 문단 대조는 v4 파일로 한다.
const canonNorm=norm(fs.readFileSync(R('story-source/hapil-user-edit-20261210-v4.txt'),'utf8').replace(/\r\n/g,'\n'));
function embedded(html,name){const i=html.indexOf('window.'+name+'=');if(i<0)return null;let j=html.indexOf('{',i),d=0,str=false,esc=false;for(let k=j;k<html.length;k++){const c=html[k];if(str){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')str=false;continue;}if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){d--;if(!d)return JSON.parse(html.slice(j,k+1));}}return null;}
const html=fs.readFileSync(R('r96/runtime-text/index.html'),'utf8');
const R54=embedded(html,'__STORYWORLD_CAMPAIGN_DATA_R54__'),R75=embedded(html,'__STORYWORLD_STORY_DATA_R75__');
check('embedded R54 and R75 data parse',!!(R54?.profiles?.length&&R75?.records?.length));
const oldParas=new Set();for(const r of R75.records)for(const v of Object.values(r.parts||{}))for(const p of String(v||'').split(/\n\s*\n/))if(norm(p).length>=12)oldParas.add(norm(p));
const win={__STORYWORLD_CAMPAIGN_DATA_R54__:R54,__STORYWORLD_STORY_DATA_R75__:R75};
const ctx=vm.createContext({window:win,console});
for(const f of['story-canon-r106-data.js','story-canon-r106.js'])vm.runInContext(fs.readFileSync(R('r96/client-source/'+f),'utf8'),ctx,{filename:f});
const C=win.__STORYWORLD_STORY_CANON_R106__,API=win.__STORYWORLD_STORY_R106__;
check('canon data module carries the canon hash',C?.sha256===SHA,C?.sha256);
check('overlay ready',API?.ok===true);
const ins=API.inspect();
check('62 zones patched in R54 and R75, no errors',ins.zones===62&&ins.r54===62&&ins.r75===62&&ins.errors===0,JSON.stringify(ins));
// every paragraph in the data appears verbatim in the canon
const badPara=[];let paraCount=0;for(const[id,z]of Object.entries(C.zones))for(const b of z.blocks)for(const p of b.paras){paraCount++;if(!canonNorm.includes(norm(p)))badPara.push(id+':'+p.slice(0,30));}
for(const p of[C.prologue.pre,C.prologue.post,C.finale.text])for(const q of String(p).split(/\n\s*\n/)){paraCount++;if(!canonNorm.includes(norm(q)))badPara.push('special:'+q.slice(0,30));}
check('every story paragraph ('+paraCount+') is verbatim canon text',!badPara.length&&paraCount>300,badPara.slice(0,3).join(' | '));
// cuts: monotone, cover each zone exactly once
const badCut=[];for(const[id,z]of Object.entries(C.zones)){const total=z.blocks.reduce((s,b)=>s+b.paras.length,0),cuts=Object.values(z.cuts||{}).sort((a,b)=>a[0]-b[0]);let at=0;for(const[a,b]of cuts){if(a!==at||b<=a)badCut.push(id);at=b;}if(at!==total)badCut.push(id+' end '+at+'/'+total);}
check('scene cuts cover every zone paragraph once, in order',!badCut.length,badCut.slice(0,4).join(' | '));
// R75 scene parts now show only canon paragraphs; old-only paragraphs are gone
const leftovers=[],nonCanon=[];let shown=0;for(const r of R75.records)for(const v of Object.values(r.parts||{}))for(const p of String(v||'').split(/\n\s*\n/)){const q=norm(p);if(!q)continue;shown++;if(!canonNorm.includes(q))nonCanon.push(r.zoneId+':'+q.slice(0,30));if(oldParas.has(q)&&!canonNorm.includes(q))leftovers.push(q.slice(0,30));}
check('R75 scene text ('+shown+' paragraphs) is canon only',!nonCanon.length&&shown>300,nonCanon.slice(0,3).join(' | '));
check('no earlier-only paragraph remains in scene text',!leftovers.length,leftovers.slice(0,3).join(' | '));
const changed=[...oldParas].filter(p=>!canonNorm.includes(p)).length;
check('the earlier text differed (old-only paragraphs removed: '+changed+')',changed>0);
// R54 canonical records agree with R75 bodies (in-page self-checks compare them)
const mism=[];for(const p of R54.profiles){const row=R75.records.find(r=>r.zoneId===p.id),rec=p.canonicalRecord;if(!row||!rec)continue;if(rec.title!==row.title)mism.push(p.id+' title');for(const k of['pre','post','firstPost','awakenPre'])if(k in rec&&row.parts&&k in row.parts&&norm(rec[k])!==norm(row.parts[k]))mism.push(p.id+' '+k);}
check('R54 canonical records match R75 scene parts',!mism.length,mism.slice(0,4).join(' | '));
check('special texts: prologue/finale canon, followup removed',R75.specialTexts['followup.EGO']===''&&R75.specialTexts['prologue.pre']===C.prologue.pre&&R75.specialTexts['finale.core-preserved']===C.finale.text);
check('save compatibility: R75 source hash unchanged',typeof R75.source?.sha256==='string'&&R75.source.sha256!==SHA);
// narrator splits: zones with several narrators keep them in order
const multi=Object.entries(C.zones).filter(([,z])=>z.blocks.length>1);
check('multi-narrator zones split into segments ('+multi.length+')',multi.length>0&&multi.every(([id])=>Object.keys(C.zones[id].cuts).some(k=>API.segments(id,k)?.length>=1)));
// 사몽/역행 text module
const sctx={window:{}};vm.createContext(sctx);vm.runInContext(fs.readFileSync(R('r96/client-source/samong-text-r103.js'),'utf8'),sctx);
const ST=sctx.window.__STORYWORLD_SAMONG_TEXT_R103__;
// R115: 사몽~진료기록은 전편총집본(sha256 4db94112…)으로 만든다. 스토리 모드는 위 canon 그대로다.
// R448: 사몽 ②(서문~S-07)만 회상 진행형 어미 손질(115문장, 문단·구간·문단 첫머리 그대로)한 정본으로 만든다. 스토리 모드는 위 SHA(R180) 그대로다.
const SAMONG_SHA='dc0100ea6da3c4f3b879fea721f91537e0b96d1d51ba907fe605e30796604c8c',samongCanon=fs.readFileSync(R('story-source/hapil-canon-r448-samong-aspect.txt'));
check('사몽 canon file hash is the 총집본',sha(samongCanon)===SAMONG_SHA,sha(samongCanon));
const samongNorm=norm(samongCanon.toString('utf8').replace(/\r\n/g,'\n'));
// R1457(2026-12-09): 사몽 서문·문턱·S-01 은 사용자 편집본 2판이 기준 — 그 세 구역 문단은 편집본 파일에서 찾는다.
// R1467(2026-12-10): 사몽 서문~S-07(사몽역행 전까지)은 사용자 편집본 v4가 기준.
const userEdit2Norm=norm(fs.readFileSync(R('story-source/hapil-user-edit-20261210-v4.txt'),'utf8').replace(/\r\n/g,'\n'));// R1521(2026-12-21): 사몽역행(R-00~R-17)·M1~M3·종장·진료기록은 사용자 편집본(hapil-user-edit-20261221-samong-reverse-ending.txt)이 기준.
const userEdit3Norm=norm(fs.readFileSync(R('story-source/hapil-user-edit-20261221-samong-reverse-ending.txt'),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n'));const R1521_SECTIONS=new Set([...Array(18).keys()].map(i=>'R-'+String(i).padStart(2,'0')).concat(['M1','M2','M3','epilogue','record']));const R1457_SECTIONS=new Set(['prelude','threshold','S-01','S-02','S-03','S-04','S-05','DYS-01','DYS-02','DYS-03','DYS-04','DYS-05','DYS-06','DYS-07','DYS-08','DYS-09','DYS-10','DYS-11','DYS-12','DYS-13','S-07']);
check('사몽 text module built from the 총집본',ST?.sha256===SAMONG_SHA&&Object.keys(ST.sections).length===45,ST?.sha256+' '+Object.keys(ST?.sections||{}).length);
const sbad=[];let scount=0;for(const[k,s]of Object.entries(ST.sections))for(const b of s.blocks)for(const p of b.paras){scount++;if(!(R1521_SECTIONS.has(k)?userEdit3Norm:R1457_SECTIONS.has(k)?userEdit2Norm:samongNorm).includes(norm(p)))sbad.push(k+':'+p.slice(0,24));}
// R114 문체수정본은 문단을 합쳐 984→631문단이 되었다(42구간 모두 채워짐).
check('every 사몽 paragraph ('+scount+') is verbatim canon text',!sbad.length&&scount>600,sbad.slice(0,3).join(' | '));
// anchors used by 사몽 cues and map records exist in the new text
const src=fs.readFileSync(R('r96/client-source/samong-r103.js'),'utf8')+fs.readFileSync(R('r96/client-source/samong-maps-r105.js'),'utf8');
const miss=[];for(const m of src.matchAll(/\[\s*'([A-Z]{1,3}-?\d{0,2}|threshold|prelude|M\d)'\s*,\s*'([^']{4,})'/g)){const s=ST.sections[m[1]];if(!s||m[2]==='last'||ST.sections[m[2]])continue;if(!s.blocks.some(b=>b.paras.some(p=>p.includes(m[2]))))miss.push(m[1]+':'+m[2]);}
for(const m of src.matchAll(/key:'([^']+)',sub:'([^']+)'/g)){const s=ST.sections[m[1]];if(!s||!s.blocks.some(b=>b.paras.some(p=>p.includes(m[2]))))miss.push(m[1]+':'+m[2]);}
// R180: 네오 서울(NS-xx) 구간은 정본에서 사라졌다 — 남은 참조가 없어야 하고 S-06 은 DYS-01~13 이다.
check('S-06 is 디스토피아 DYS-01..13, no NS-xx sections',!Object.keys(ST.sections).some(k=>/^NS-/.test(k))&&Array.from({length:13},(_,i)=>'DYS-'+String(i+1).padStart(2,'0')).every(k=>ST.sections[k]?.blocks?.length)&&!/'NS-\d\d'/.test(src),'');
check('사몽 cue and record anchors exist in the new text',!miss.length,miss.join(' | '));
console.log(JSON.stringify({checks:n,failed}));process.exitCode=failed?1:0;
