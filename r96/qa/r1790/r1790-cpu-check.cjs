'use strict';
// R1790 CPU 검사 — 화면 분위기 겹(다크 톤 R123·사몽 분위기 R123·시네마 노이즈 R114)이 장면과 실제로 섞이는지.
//  묶음에 z-index·opacity·filter·transform 등이 있으면 그 안의 곱하기·부드러운 빛 겹은 묶음 안(투명)하고만 섞여, 게임 화면에는 반투명 물감으로 그냥 덮인다(검정이 뜨고 뿌예짐).
//  글(스타일) 검사다. 실제 화소는 r1790-browser.mjs 가 본다.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let n=0,bad=0;const ok=(name,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+name+(c||d===undefined?'':' :: '+JSON.stringify(d).slice(0,300)));};
const decl=css=>Object.fromEntries(css.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{const i=s.indexOf(':');return[s.slice(0,i).trim(),s.slice(i+1).trim()];}));
// 제 안의 겹을 가두는(쌓임 맥락을 만드는) 속성
const traps=d=>Object.keys(d).filter(k=>k==='z-index'&&d[k]!=='auto'||k==='opacity'&&+d[k]<1||['filter','backdrop-filter','transform','isolation','perspective','contain','will-change','mix-blend-mode','clip-path','mask','mask-image','-webkit-mask-image'].includes(k)&&!['none','auto','normal'].includes(d[k])||k==='position'&&/fixed|sticky/.test(d[k]));
ok('검사 도구: 가두는 속성을 알아봄',traps(decl('position:absolute;z-index:2')).length===1&&traps(decl('position:absolute;inset:0;overflow:hidden;z-index:auto')).length===0&&traps(decl('opacity:.5')).length===1);
const LAYERS=[['dark-r123.js','host','2',5],['samong-mood-r123.js','host','2',5],['cinema-r114.js','el','4',6]];
for(const [f,v,z,count] of LAYERS){const s=rd('client-source/'+f),css=new RegExp('\\b'+v+"\\.style\\.cssText='([^']+)'").exec(s)?.[1]||'',at=s.indexOf(v+'.innerHTML='),end=s.indexOf(";\n",at),html=s.slice(at,end).replace(/'\s*\+\s*'/g,'');
 const kids=[];let depth=0;for(const m of html.matchAll(/<(\/?)(div|canvas)\b([^>]*)>/g)){if(m[1]){depth--;continue;}if(depth===0)kids.push(decl(/style="([^"]*)"/.exec(m[3])?.[1]||''));depth++;}
 ok(f+': 묶음과 겹을 읽음',!!css&&kids.length===count&&kids.some(k=>k['mix-blend-mode']),{css,n:kids.length});
 ok(f+': 묶음이 섞는 겹을 가두지 않음',traps(decl(css)).length===0,traps(decl(css)));
 ok(f+': 겹마다 원래 높이(z-index '+z+')를 그대로 가져 앞뒤 순서가 안 바뀜',kids.every(k=>k['z-index']===z&&k.position==='absolute'),kids.map(k=>k['z-index']??null));
 ok(f+': 회귀 — 묶음은 여전히 화면 크기에서 자르고 누르기를 막지 않음',/pointer-events:none/.test(css)&&/overflow:hidden/.test(css)&&/inset:0/.test(css)&&/position:absolute/.test(css));
 ok(f+': 회귀 — 뒤에 묶음을 가두는 값을 다시 넣지 않음',!new RegExp('\\b'+v+'\\.style\\.(zIndex|opacity|filter|transform|isolation|willChange|contain)\\s*=').test(s));
 ok(f+': 배포 사본·목록 해시 같음',s===rd('runtime-text/'+f)&&JSON.parse(rd('runtime-manifest.json')).files.find(q=>q.path===f)?.sha256===crypto.createHash('sha256').update(s).digest('hex'));}
{const all=fs.readdirSync(path.join(R,'client-source')).filter(f=>f.endsWith('.js')).map(f=>rd('client-source/'+f)).join('\n');
 ok('회귀 — 다른 파일이 이 묶음들에 가두는 값을 주지 않음',![...all.matchAll(/#(?:darkR123|moodR123|cinemaR114)\s*\{([^}]*)\}/g)].some(m=>traps(decl(m[1])).length));}
{const s=rd('client-source/dark-r123.js'),t=rd('client-source/story-tone-r1671.js');
 ok('부별 색은 밝기를 안 건드리는 섞기(color)로 입히고, 값이 없으면 부드러운 빛으로 되돌림',/style\.mixBlendMode=L\?'color':'soft-light'/.test(s));
 ok('부별 색 세기: 보통 세기에서 .16~.26(더 약하면 색이 사라지고 더 세면 한 색으로 물듦)',(()=>{const k=+/T\.rust\*([\d.]+)\*\(soft/.exec(t)?.[1];return k*.12>=.18&&k*.12<=.26;})());}
ok('찻잔 안의 집(rose): 장미색은 밝기를 안 건드리는 섞기로',/rose:\{tint:\['rgba\(200,90,130,\.14\)','color'\]/.test(rd('client-source/samong-mood-r123.js')));
ok('연결: pages.yml 에 이 검사 줄',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1790/r1790-cpu-check.cjs'));
console.log(`R1790 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
