// #1686 심사(8.39, 다섯 구역 미달) 고침 검사 — CPU 검사(화면 검증 아님). 그림 자체는 r1635-review-art-check.py 가 잰다.
//  ① RA 정화의 길: 물감이 꺾이는 자리가 한 장 ④⑥ RF 바닥 글은 그 장의 정본 문장 그대로 ⑧ RE 정화의 길: 검은 틈은 선로 폭 ⑨ 엔딩 광장: 끊긴 밧줄 ⑩ RG 호위 길: 불 켜진 석등
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');const {ROOT,RT,rd,engine}=require('../r1620/lib.cjs');
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+JSON.stringify(d)?.slice(0,400)));};
const D=engine().sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,Z=id=>D.zone[id]||{},dec=(id,re)=>(Z(id).decal||[]).filter(d=>re.test(d[0])),pr=(id,re)=>(Z(id).props||[]).filter(p=>re.test(p[0])),mid=d=>[(d[1]+d[3])/2,(d[2]+d[4])/2];
// ---- 정본 글 ------------------------------------------------------------------------------------------
const w={};w.window=w;const ctx=vm.createContext({window:w,localStorage:{getItem(){return null},setItem(){}},console,document:{getElementById(){return null}}});
for(const f of['samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js'])vm.runInContext(rd(path.join(RT,f)),ctx,{filename:f});
const T=w.__STORYWORLD_SAMONG_TEXT_R103__.sections,CH=w.__STORYWORLD_SAMONG_ZONES_R115__.chapters,keys=k=>new Set(Object.values(CH).flat().filter(z=>z.id.startsWith('sz115-'+k+'-')).flatMap(z=>['cue','clues','after'].flatMap(a=>(z[a]||[]).map(c=>c.key)).concat((z.solve?.statements||[]).map(c=>c.key)))),canon=k=>[...keys(k)].flatMap(q=>(T[q]?.blocks||[]).flatMap(b=>b.paras)).join('\n'),RF=canon('RF');
const src=rd(path.join(ROOT,'r96/tools/r1620/tk/decals_xb.py')),str=(name)=>{const m=src.match(new RegExp('^'+name+'=(.+)$','m'));return m?[...m[1].matchAll(/'([^']+)'/g)].map(v=>v[1]):[];};
ok('정본에서 RF 장의 글을 찾았다',RF.length>2000&&RF.includes('시꺼먼 인쇄 활자로'),RF.length);
{const t=str('RFD_TEXT');ok('RF 정화의 길 바닥 글은 그 장의 정본 문장 그대로(한 문장이 끝까지)',t.length===1&&RF.includes(t[0])&&/^[^ ].{40,}다\.$/.test(t[0])&&/피/.test(t[0])&&/활자/.test(t[0]),t);}
{const t=str('RFB_RING');ok('RF 광장 글 고리 네 줄도 그 장의 정본 문장 조각이고, 위인전 대목이 들어 있다',t.length===4&&t.every(s=>s.length>=20&&RF.includes(s))&&t.filter(s=>/위인전/.test(s)).length>=2,t.map(s=>[s,RF.includes(s)]));}
ok('지어낸 옛 글이 도구에 남아 있지 않다',!/그날의일을|원고지 살의 저자|이름을 지운 자리에 적힌/.test(src));
// ---- 그림 놓은 자리 -------------------------------------------------------------------------------------
{const b=dec('sz162-RA-D',/tealbend/),s=dec('sz162-RA-D',/tealstream/).sort((a,b)=>a[1]-b[1]),e=b[0];ok('RA 정화의 길: 통에서 길 가운데까지 꺾이는 물감이 한 장이고, 옛 두 겹(tealstart)은 없다',b.length===1&&!dec('sz162-RA-D',/tealstart/).length&&s.length===3,[b.length,s.length]);
 const drum=pr('sz162-RA-D',/tipdrum/)[0];ok('RA 정화의 길: 그 한 장이 통 입구부터 다음 토막이 이어지는 자리까지 덮는다',!!(e&&drum&&s[0])&&e[1]<=drum[1]&&drum[1]<=e[3]&&e[2]<=drum[2]&&e[3]>=s[0][1]+1.5&&e[4]>=s[0][2]+1.5,[e,drum,s[0]]);}
{const g=dec('sz162-RF-D',/typelines/).map(d=>mid(d)[0]).sort((a,b)=>a-b),b=dec('sz162-RF-D',/bloodtype/)[0];ok('RF 정화의 길: 글 토막이 같은 간격으로 이어지고 마지막이 피 토막과 맞닿는다(겹침·틈 .1칸 안)',g.length>=5&&g.every((v,i)=>!i||Math.abs(v-g[i-1]-8)<.01)&&!!b&&Math.abs((mid(b)[0]-15/Math.SQRT2/2)-(g.at(-1)+4))<.1,[g,b&&mid(b)]);}
{const p=pr('sz162-M-B',/^xb_cutrope/),c=p[0];ok('엔딩 광장: 한가운데는 끊긴 굵은 밧줄이고 털실 뭉치 같던 매듭은 없다',p.length===1&&Math.hypot(c[1]-30.5,c[2]-30.5)<1&&!pr('sz162-M-B',/^xb_knot/).length,p);}
{const g=dec('sz162-RE-D',/xb_gap/);ok('RE 정화의 길: 검은 틈은 가운데 걷는 자리를 비우고 선로마다 하나씩',g.length===1&&(g[0][3]-g[0][1])<=14.5,g);}
{const L=pr('sz173-RG-G',/^xb_stonelamp/),G=Z('sz173-RG-G').glow||[];ok('RG 호위 길: 석등 일곱, 저마다 따뜻한 빛 웅덩이가 있다',L.length>=6&&L.every(p=>G.some(g=>Math.hypot(g[0]-p[1],g[1]-p[2])<1.2)),L.length);}
ok('CI 가 두 고침 검사를 돌린다',(y=>y.includes('node r96/qa/r1635/r1635-review-check.cjs')&&y.includes('python3 r96/qa/r1635/r1635-review-art-check.py'))(rd(path.join(ROOT,'.github/workflows/pages.yml'))));
console.log(`R1635 심사 고침 ${n-bad}/${n} 통과`);process.exit(bad?1:0);
