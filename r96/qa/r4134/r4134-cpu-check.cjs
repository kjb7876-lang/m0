// R4134 OpenGameArt(CC0) 녹음으로 바꿔 끼우기 검사. node r96/qa/r4134/r4134-cpu-check.cjs
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.resolve(__dirname,'../..'),RT=path.join(R,'runtime-text'),DIR='assets/r4134/sfx/',SRC=path.join(R,'client-source/oga-sfx-r4134.js');
let pass=0,bad=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{bad++;console.log('FAIL',m);}};
const read=p=>{try{return fs.readFileSync(p,'utf8');}catch(_){return'';}};
const idx=(()=>{try{return JSON.parse(read(path.join(RT,DIR,'index.json')));}catch(_){return{files:[]};}})(),F=idx.files,by=new Map(F.map(f=>[f.path,f]));
// 사용자가 준 소리는 건드리지 않는다
const USER=/assets\/(r1476|r1276|r543)\/|assets\/r4127\/sfx\/(howl|r543-)/;
// ── 사용자가 바꿔 달라고 한 것: 재 보니 전자음(맨소리 몫 .7 이상)이던 종류 ──
const MUST=('swHeal r4131Blow_wood r4131Blow_metal r4131Blow_stone r541Door r544Hit_spirit r546Fall r546Upgrade r972_echo r787Sk_gunner_w r787Sk_lauren_r r787Sk_seoha_r r787Sk_slayer_w '+
 'r788BAtk_baekion r788BHit_baekion r788BAtk_gate06 r788BHit_gate06 r788BAtk_siren r788BHit_siren r788BDie_lucifer r788BHit_bluelight r789MAtk_mercypriest r789MHit_mercypriest r789MDie_mercypriest r789MAtk_slothshell r954Die_mistheart '+
 'r955Atk_brainwave r955Die_brainwave r955Atk_crystal r955Hit_crystal r955Die_excision r955Hit_memoryorb r955Die_memoryorb r955Die_trainwave r955Hit_drone r955Hit_orderly '+
 'r546Atk_ego r546Atk_persona r972_egoSlash r972_egoSlashEnd r972_perGravity '+
 'q w e r moon violet clones trio trioHit star abyss repulse'.split(' ').map(k=>'r546Sp_ego_'+k).join(' ')+' '+'q w e r repulse star abyss violetCharge violetFire meteor'.split(' ').map(k=>'r546Sp_persona_'+k).join(' ')).split(' ');
ok(MUST.length===new Set(MUST).size&&MUST.length===63,'바꿀 종류 '+MUST.length);
for(const k of MUST){const l=F.filter(f=>f.kind===k);ok(l.length>0,k+' 새 파일 있음');if(!l.length)continue;
 const need=/Hit_|Atk_(ego|persona)|swHeal|Blow_/.test(k)&&!/spirit/.test(k)?2:1;ok(l.length>=need,`${k} 되풀이 피하게 ${need}개 이상 (${l.length})`);
 ok(l.every(f=>f.tone<=.45),`${k} 전자음이 아님 ${l.map(f=>f.tone)}`);ok(l.every(f=>f.before>=.45?f.tone<=f.before-.15:f.tone<=f.before+.1),`${k} 예전보다 맨소리가 적음 ${l[0].before} → ${l.map(f=>f.tone)}`);}
// 예전 소리가 이미 잡음 결이 섞여 있으면(맨소리 .45 아래) 바꾸지 않는다
for(const k of['r785Hit_ego','r785HitBig_ego','r785Hit_persona','r785HitBig_persona'])ok(!F.some(f=>f.kind===k),k+' 은 이미 괜찮아 그대로');ok(F.every(f=>f.before>=.45),'바꾼 것은 모두 전자음이던 것');
// ── 파일마다 ──
const PAGES=['100-cc0-metal-and-wood-sfx','80-cc0-rpg-sfx','80-cc0-creature-sfx','20-sword-sound-effects-attacks-and-clashes','cure-magic'].map(s=>'https://opengameart.org/content/'+s),credits=read(path.join(R,'../CREDITS.md'));
let bytes=0;for(const f of F){const p=path.join(RT,f.path),b=fs.existsSync(p)?fs.readFileSync(p):null;if(!b){ok(false,f.path+' 파일 없음');continue;}bytes+=b.length;
 ok(crypto.createHash('sha256').update(b).digest('hex')===f.sha256,f.path+' 해시');ok(f.violations.length===0,f.path+' 대규칙 위반 없음 '+f.violations);ok(f.clipped===0,f.path+' 찌그러짐 없음');ok(f.endDb<=-35,f.path+' 끝이 뚝 끊기지 않음 '+f.endDb);
 ok(f.low150<=.08&&f.harsh<=.35,`${f.path} 쿵·찌름 ${f.low150} ${f.harsh}`);ok(f.peakDb>-12.5&&f.peakDb<-9.5,f.path+' 크기 '+f.peakDb);
 ok(f.sources.length>0&&f.sources.every(s=>s.license==='CC0-1.0'&&PAGES.includes(s.page)&&/^[0-9a-f]{64}$/.test(s.sha256)&&s.author),f.path+' 출처와 CC0');
 if(/Hit_|HitBig_|Blow_|Atk_/.test(f.kind))ok(f.onsetMs<=60,f.path+' 늦게 나지 않음 '+f.onsetMs);}
ok(F.length>0&&bytes<1.2e6,'전체 크기 '+bytes);for(const p of PAGES)ok(credits.includes(p),'CREDITS 에 '+p);
// 영웅 칼에 맞는 몸통을 섞는 규칙(R4128 HIT)은 파일 이름을 본다 → 적중음 이름을 지킨다
const HIT=/\/(hit|hitbig)(-[a-z]+)?-\d+\.ogg$|\/kill-\d+\.ogg$/;for(const f of F)if(/^r785Hit/.test(f.kind)||/^r955Hit_/.test(f.kind))ok(HIT.test(f.path)||f.path.includes('/ego-')||f.path.includes('/per-'),f.path+' 이름 규칙');
// ── 바꿔 끼우기 ──
function world(o={}){const regs=[],heard=[],w={console,Number,Object,Array,Set,Map,String,Math,Promise,JSON,RegExp,localStorage:{getItem:k=>o.off&&k==='storyworld.r4134.sfx'?'0':null},document:{readyState:'complete'},addEventListener(){},setTimeout:f=>{w.timers.push(f);return 1;},timers:[],register:(...a)=>regs.push(a[0]),regs,heard};w.window=w;
 const fresh=()=>({...Object.fromEntries(MUST.map(k=>[k,[1,2].map(i=>({key:k+i,path:`assets/old/sfx/${k}-${i}.ogg`,gain:.6,r541:true}))])),r785Hit_hwando:[{key:'u',path:'assets/r1476/sfx/hit-1.ogg',gain:.85}],r4127Howl:[{key:'h',path:'assets/r4127/sfx/howl-1.ogg',gain:.6}],attack:[{key:'a',path:'a.ogg',gain:1}],
  r4127Atk_crystal:[{key:'c',path:'assets/old/sfx/r955Atk_crystal-1.ogg',gain:.45}]});
 w.soundProfiles=o.none?undefined:fresh();w.setupAudio=function(){w.soundProfiles=fresh();return 7;};if(o.edit)o.edit(w);vm.createContext(w);const s=read(SRC);if(s)vm.runInContext(s,w);w.A=w.__STORYWORLD_OGA_SFX_R4134__;return w;}
const mine=r=>String(r?.path).startsWith(DIR);
{const w=world();ok(!!w.A,'오버레이가 실림');ok(MUST.every(k=>w.soundProfiles[k].length&&w.soundProfiles[k].every(mine)),'모든 종류가 새 소리로');
 ok(w.soundProfiles.r785Hit_hwando[0].path==='assets/r1476/sfx/hit-1.ogg'&&w.soundProfiles.r4127Howl[0].path==='assets/r4127/sfx/howl-1.ogg','사용자가 준 적중음과 하울링은 그대로');ok(w.soundProfiles.attack[0].path==='a.ogg','표에 없는 종류는 그대로');
 ok(w.soundProfiles.r4127Atk_crystal.every(mine),'공격 준비 목소리도 함께 바뀜');ok(MUST.every(k=>w.soundProfiles[k].every(r=>r.gain===.6&&r.r541===true)),'줄의 크기와 표지는 그대로');
 ok(MUST.every(k=>w.soundProfiles[k].every(r=>by.has(r.path)&&by.get(r.path).kind===k)),'표의 경로가 목록과 같음');ok(F.every(f=>w.regs.includes(f.path)),'새 파일이 모두 등록됨');
 const keys=Object.values(w.soundProfiles).flat().map(r=>r.key);ok(new Set(keys).size===keys.length,'열쇠가 겹치지 않음');
 const n=JSON.stringify(w.soundProfiles);if(w.A){w.A.apply();w.A.apply();}ok(!!w.A&&JSON.stringify(w.soundProfiles)===n,'여러 번 불러도 같음');ok(w.setupAudio()===7&&MUST.every(k=>w.soundProfiles[k].every(mine)),'소리 준비를 다시 해도 새 소리');}
{const w=world({off:true});ok(!!w.A&&!w.A.enabled()&&w.soundProfiles.swHeal[0].path.startsWith('assets/old'),'끄면 예전 소리');}
{const w=world({none:true});ok(!!w.A&&!w.A.inspect().lastError,'표가 아직 없어도 오류 없음');}
{const w=world({edit:w=>{delete w.soundProfiles.swHeal;w.soundProfiles.r546Fall=[];w.soundProfiles.r541Door=null;}});ok(!!w.A&&!w.soundProfiles.swHeal&&w.soundProfiles.r546Fall.length===0&&w.soundProfiles.r541Door===null&&w.soundProfiles.r546Upgrade.every(mine),'없거나 빈 종류는 만들지 않고 나머지만');}
ok(!F.some(f=>USER.test(f.path)),'사용자 파일 위에 쓰지 않음');
// ── 잇기 ──
const html=read(path.join(RT,'index.html')),at=n=>html.indexOf(`<script src="./${n}"></script>`);ok(at('oga-sfx-r4134.js')>Math.max(at('hidden-hero-sfx-r1155.js'),at('mob-cry-r4127.js'),at('strike-weight-r4128.js'))&&at('strike-weight-r4128.js')>0,'태그가 소리 겹들 뒤');
ok(read(path.join(R,'../scripts/verify-r96-public.py')).includes("'oga-sfx-r4134.js'"),'공개판 확인 목록');ok(read(path.join(R,'../.github/workflows/pages.yml')).includes('r96/qa/r4134/r4134-cpu-check.cjs'),'CI 검사 줄');
const man=read(path.join(R,'runtime-inputs.json'))+read(path.join(R,'runtime-manifest.json'))+read(path.join(RT,'runtime-manifest.json'));ok(man.includes('oga-sfx-r4134.js')&&F.length>0&&F.every(f=>man.includes(f.path)),'빌드 목록');
console.log(`R4134 ${pass}/${pass+bad}`);process.exit(bad?1:0);
