'use strict';
// R1770 영웅 선택창 새 얼굴: 빌드 연결 · 자산 · 기술 이름이 원본과 같은지 · 순수 함수 경계값 · 금지 규칙.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d!==undefined?JSON.stringify(d).slice(0,300):'');}else console.log('ok  ',m);};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const N='hero-gate-r1770.js',src=rd(path.join(R,'client-source',N)),html=rd(path.join(R,'runtime-text/index.html')),A=path.join(R,'runtime-text/assets/r1770');
const man=JSON.parse(rd(path.join(R,'runtime-manifest.json'))),rows=new Map(man.files.map(f=>[f.path,f]));
// ① 연결
ok(src.length>0&&rd(path.join(R,'runtime-text',N))===src,'runtime-text 사본 = client-source');
const t=x=>html.indexOf('<script src="./'+x+'"></script>');
ok(t(N)>t('hero-fit-r1240.js')&&t('hero-fit-r1240.js')>0&&t(N)<t('boot-lean-r1038.js')&&t(N)<t('nav-r176.js'),'index.html: hero-fit-r1240 뒤, boot-lean·nav-r176 앞');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+N+"'")&&rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes('assets/r1770/'),'verify-r96-public.py 기대 목록(코드·자산)');
ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r1770/r1770-cpu-check.cjs'),'pages.yml CPU 검사 줄');
// ② 순수 함수(창 없이 실행)
const win={localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};win.window=win;
try{vm.runInNewContext(src,{window:win,localStorage:win.localStorage,setTimeout(){},document:{getElementById:()=>null,addEventListener(){}},matchMedia:()=>({matches:false})});}catch(e){console.log('실행 오류',e.message);}
const G=win.__STORYWORLD_HERO_GATE_R1770__;ok(!!G&&!!G.table,'API');
const ids=['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner','ego','ego3d','persona'];
if(G&&G.table){const T=G.table;
 ok(ids.every(i=>T[i])&&Object.keys(T).length===11,'영웅 11칸(8 + EGO 2D·3D + 페르소나) 전부 표에 있음',Object.keys(T));
 ok(G.step(8,0,-1)===7&&G.step(8,7,1)===0&&G.step(11,3,1)===4&&G.step(1,0,1)===0,'앞뒤로 넘기기: 양 끝에서 돌아옴');
 ok(G.step(0,0,1)===-1&&G.step(8,-1,1)===1,'앞뒤로 넘기기: 빈 줄 -1, 고른 칸 없음도 안전',[G.step(0,0,1),G.step(8,-1,1)]);
 const all={a:{power:10,interval:.5,range:3},b:{power:20,interval:.25,range:9}};const x=G.bars(all.a,all),y=G.bars(all.b,all);
 ok(x.power===.18&&y.power===1&&x.speed===.18&&y.speed===1&&x.range===.18&&y.range===1,'막대: 가장 낮은 값 .18 · 가장 높은 값 1',[x,y]);
 ok(Object.values(G.bars(null,all)).every(v=>v===.5)&&Object.values(G.bars(all.a,{a:all.a})).every(v=>v===.5)&&Object.values(G.bars({power:NaN},{})).every(v=>Number.isFinite(v)),'막대: 없는 영웅·한 명뿐·NaN 은 가운데 값');
 // ③ 기술 이름은 원본에 있는 그대로
 const eng=html,cine=fs.readdirSync(path.join(R,'client-source')).filter(f=>/r1244/.test(f)).map(f=>rd(path.join(R,'client-source',f))).join('\n');
 ok(T.ego.sig==='삼협묵희'&&T.ego3d.sig===T.ego.sig&&/ego:\{eye[^\n]*passive:'삼협묵희'/.test(cine),'EGO 확률 패시브 이름 = R1244 표',T.ego.sig);
 for(const i of ids.slice(0,8)){const h=T[i];ok([h.w,h.e,h.r].every(s=>s&&eng.includes(s)),i+' W·E·R 이름이 엔진 원문에 있음',[h.w,h.e,h.r]);
  const line=cine.split('\n').find(l=>new RegExp('^\\s*'+i+':\\{eye').test(l))||'';ok(line.includes("passive:'"+h.sig+"'"),i+' 확률 패시브 이름 = R1244 표',h.sig);}
 const all2=fs.readdirSync(path.join(R,'client-source')).filter(f=>/^(ego|persona)/.test(f)).map(f=>rd(path.join(R,'client-source',f))).join('\n');
 for(const i of ['ego','ego3d','persona']){const h=T[i];ok([h.q,h.w,h.e,h.r].flatMap(s=>s.split(' · ')).every(s=>all2.includes(s)||eng.includes(s)),i+' Q·W·E·R 이름이 원문에 있음',[h.q,h.w,h.e,h.r].flatMap(s=>s.split(' · ')).filter(s=>!all2.includes(s)&&!eng.includes(s)));}
 // 히든 둘은 바탕 영웅의 흔적을 쓰지 않는다(사용자 확정: 페르소나에 라우렌 흔적 없음)
 ok(!/라우렌/.test(JSON.stringify(T.persona))&&!/환도/.test(JSON.stringify(T.ego)),'페르소나·EGO 표에 바탕 영웅 이름 없음');
 // ④ 자산: 전부 있음·크기·해시·원본 기록
 const idx=JSON.parse(rd(path.join(A,'index.json'))||'{"files":[]}'),by=new Map(idx.files.map(f=>[f.file,f]));
 const dim=f=>{const b=fs.readFileSync(f);const c=b.toString('latin1',12,16);if(c==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];if(c==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];};
 let total=0;for(const i of ids)for(const [k,min] of [['art',900],['face',200]]){const f=k+'-'+i+'.webp',p=path.join(A,f),has=fs.existsSync(p);if(!has){ok(false,f+' 있음');continue;}const [w,h]=dim(p),z=fs.statSync(p).size;total+=z;const row=rows.get('assets/r1770/'+f),rec=by.get(f);
  ok(w>=min&&h>=min&&row?.sha256===sha(p)&&rec?.sha256===row?.sha256&&!!rec?.source&&!!rec?.sourceSha256,f+' '+w+'×'+h+' '+Math.round(z/1024)+'KB · manifest·출처 기록 일치',{row:row?.sha256,rec});
  if(rec?.source)ok(fs.existsSync(path.join(R,'runtime-text',rec.source))&&sha(path.join(R,'runtime-text',rec.source))===rec.sourceSha256,f+' 원본이 그대로(덮어쓰지 않음)');}
 ok(total>0&&total<5.5e6,'그림 전부 합쳐 5.5MB 아래',total);
 for(const f of ['brush.woff2','gate.woff2','OFL.txt'])ok(fs.existsSync(path.join(A,f))&&rows.has('assets/r1770/'+f),f+' 있음·manifest');
 for(const i of ids){const e=i==='ego3d'?'ego':i;ok(rows.has('assets/r1244/eye-'+e+'.webp')&&rows.has('assets/r1244/impact-'+e+'.webp'),i+' 눈·실루엣 시트가 배포 목록에 있음');}
}
// ⑤ 규칙
ok(!/runecross|\brune\b|hexagram|육망성/.test(src),'영웅 화면에 마법진 없음(그림체 11절)');
ok(!/player\.hero\s*=|showHeroes\s*=|openPanel\s*=/.test(src),'영웅 바꾸는 일·창 여는 함수는 건드리지 않음');
ok(!/\.remove\(\)[^;]*data-hero|\[data-hero\][^{'"]*\{[^}]*display:none/.test(src),'영웅 칸을 지우거나 숨기지 않음');
ok(/storyworld\.r1770\.heroGate/.test(src)&&/prefers-reduced-motion/.test(src),'끄기 열쇠·움직임 줄이기');
ok(!/setInterval/.test(src),'계속 도는 타이머 없음(창이 바뀔 때만 일함)');
ok(!/animation[^;]*(filter|width|height|left|top)\s*:/i.test((src.match(/@keyframes[^']*/g)||[]).join('')),'움직임은 transform·opacity·배경 칸만');
console.log(`\nR1770 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
