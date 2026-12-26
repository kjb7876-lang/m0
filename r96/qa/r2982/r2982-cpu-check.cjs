'use strict';
// R2982 컷신의 EGO 뒷모습: 앞 원화와 같은 두건·깃 망토 몸(새 3D 모델의 뒤)을 크게 찍은 한 장. 그리기 자체는 qa/r2981 이 본다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.resolve(__dirname,'../..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,!c&&d!==undefined?JSON.stringify(d).slice(0,300):'');};
// webp 머리말(VP8X)에서 크기와 투명 여부
const head=f=>{try{const b=fs.readFileSync(path.join(R,'runtime-text',f));if(b.toString('latin1',12,16)!=='VP8X')return {bytes:b.length};return {w:1+b.readUIntLE(24,3),h:1+b.readUIntLE(27,3),alpha:!!(b[20]&16),bytes:b.length};}catch(_){return null;}};
const src=rd('client-source/hero-gate-r1770.js'),m=src.match(/const EGO_CINE=[\s\S]*?\nconst CINE=.*\n/),C=vm.runInNewContext('const F=Object.freeze;'+m[0]+';CINE');
const HUD=.77*.66;// R568: 위아래 띠를 뺀 화면 높이 × 뒷모습 높이
for(const id of ['ego','ego3d']){const b=C[id].back,h=head(b.path);
 ok(!!h?.w,id+' 뒷모습 파일이 있고 크기를 읽음',[b.path,h]);ok(!!h?.alpha,id+' 배경이 투명');
 ok(!/r1176\/ego2d/.test(b.path),id+' 두건 없는 옛 게임용 작은 그림이 아님',b.path);
 ok(b.h>=1080*HUD,id+' 1080p 에서 늘려 쓰지 않는 크기',b.h);ok(!!h&&b.x>=0&&b.y>=0&&b.x+b.w<=h.w&&b.y+b.h<=h.h,id+' 자르는 자리가 그림 안',[b,h]);
 ok(b.w/b.h*1080*HUD<=1920*.26,id+' 칼까지 가로 칸에 들어가 키가 줄지 않음',b.w/b.h);ok(!!h&&h.bytes<300000,id+' 파일 300KB 미만',h?.bytes);}
ok(C.ego.hero==='assets/r1046/ego-cutin.webp','앞 원화는 그대로');
ok(C.persona.back.path==='assets/r1104b/persona-walk-rear.webp'&&C.persona.hero==='assets/r1174/persona-awake.webp','페르소나는 그대로',C.persona);
ok(fs.existsSync(path.join(R,'runtime-text/assets/r1176/ego2d/idle-rear.webp')),'옛 그림 파일은 보존');
ok(rd('runtime-inputs.json').includes(C.ego.back.path)||rd('runtime-manifest.json').includes(C.ego.back.path),'새 그림이 배포 목록에 있음');
ok(src===rd('runtime-text/hero-gate-r1770.js'),'사본 일치');ok(rd('../.github/workflows/pages.yml').includes('node r96/qa/r2982/r2982-cpu-check.cjs'),'pages.yml 에 연결');
console.log(`\nR2982 cpu: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
