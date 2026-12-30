// R3458: 한 화면에 3D 몹이 많을 때(한도 16 → 60) 렉을 늘리지 않게, 영웅에게서 먼 몹은 몸을 둘러싼 껍질(먹선·흰 테)만 덜 그린다.
//  몹 하나가 몸·먹선·흰 테로 세 번 그려져 삼각형이 두 배로 늘었다. 가까운 열여섯은 그대로, 그 밖은 PC 는 흰 테만, 휴대폰·저사양은 둘 다 뺀다. 몸은 언제나 3D.
'use strict';const fs=require('fs'),path=require('path'),CS=path.join(__dirname,'../../client-source/'),s=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8');
let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
const g=s.match(/\/\*r3458:begin\*\/([\s\S]*?)\/\*r3458:end\*\//);ok(g,'R3458 자리');
if(g){const make=(phone,low)=>new Function('window','settings',g[1]+';return {leanLevel,thin,NEAR:LEAN_R3458.near};')({matchMedia:()=>({matches:phone})},{lowFx:low});
 const pc=make(false,false),ph=make(true,false),lo=make(false,true);
 ok(pc.NEAR===16,'가까운 열여섯');
 for(const [k,F] of Object.entries({pc,ph,lo}))for(const r of [0,1,8,15])ok(F.leanLevel(r,0)===0,k+' 가까운 몹은 그대로 '+r);
 for(const r of [20,30,59]){ok(pc.leanLevel(r,0)===1,'PC 는 흰 테만 '+r);ok(ph.leanLevel(r,0)===2&&lo.leanLevel(r,0)===2,'휴대폰·저사양은 둘 다 '+r);}
 // 경계에서 껌벅이지 않는다: 16~19 에서는 하던 대로
 for(const r of [16,17,18,19]){ok(pc.leanLevel(r,0)===0&&pc.leanLevel(r,1)===1,'경계는 하던 대로 '+r);ok(ph.leanLevel(r,2)===2,'휴대폰 경계 '+r);}
 ok(pc.leanLevel(15,1)===0,'다시 가까워지면 돌아옴');
 const mk=card=>({card,meshes:[{visible:true,userData:{}},{visible:true,userData:{r1410Ink:true,r1410Slot:0}},{visible:true,userData:{r1410Ink:true,r1410Slot:1}}]}),v=i=>i.meshes.map(o=>+o.visible).join('');
 {const i=mk(null);pc.thin(i,1);ok(v(i)==='110','흰 테만 뺌 '+v(i));pc.thin(i,2);ok(v(i)==='100','둘 다 뺌 '+v(i));pc.thin(i,0);ok(v(i)==='111','돌아옴 '+v(i));}
 {const i=mk({});pc.thin(i,2);ok(v(i)==='111','부조 인형은 건드리지 않음');}
 {const i=mk(null);let w=0;for(const o of i.meshes){let x=true;Object.defineProperty(o,'visible',{get:()=>x,set:y=>{w++;x=y;}});}pc.thin(i,1);const a=w;pc.thin(i,1);ok(w===a,'달라질 때만 고침');}
}
ok(/thin\(i,dead\|\|KINDS\[i\.kind\]\?\.boss\?0:leanLevel\(rank,i\.leanR3458\|\|0\)\)/.test(s),'그리는 자리에서 부름(죽는 몸과 보스는 그대로)');
ok(fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8')===fs.readFileSync(CS+'../runtime-text/mob-3d-hf-r1410.js','utf8'),'사본 같음');
// 장면마다 껍질을 켜고 끄는 다른 자리(mob3d-master-r1396 trimInk)가 이것을 되돌리지 않는다(처음 넣었을 때 여기서 되살아나 잰 값이 그대로였다)
{const m=fs.readFileSync(CS+'mob3d-master-r1396.js','utf8').match(/const SHELLS=new WeakMap\(\);[\s\S]*?function trimInk\(i\)\{[\s\S]*?\n const show=.*\n/);ok(m,'trimInk 자리');
 if(m)for(const surv of [false,true])for(const [lv,a,b] of [[0,1,1],[1,1,0],[2,0,0]])for(const tgt of [100,200]){const f=new Function('survival3d','room',m[0]+';return trimInk;')(()=>surv,{}),S=[0,1].map(q=>({name:'r1410-ink-shell',visible:true,userData:{r1410Ink:true,r1410Slot:q}})),i={g:{traverse:h=>S.forEach(h)},target:tgt,leanR3458:lv};f(i);const w=surv&&tgt<130?[0,0]:[a,b];ok(+S[0].visible===w[0]&&+S[1].visible===w[1],`trimInk 단계 ${lv} 무한생존 ${surv} 키 ${tgt}: ${S.map(o=>+o.visible)}`);f(i);ok(+S[0].visible===w[0],'두 번 불러도 같음');}
 if(m){const f=new Function('survival3d','room',m[0]+';return trimInk;')(()=>false,{}),o={name:'r1316-ink-shell',visible:true},i={g:{traverse:h=>h(o)},target:90};f(i);ok(o.visible,'다른 오버레이의 껍질은 그대로');}}
{const a=s.indexOf('thin(i,dead||'),b=s.indexOf(".prep?.('r1410',i,e,dead");ok(a>0&&a<b,'껍질 단계를 먼저 정한 뒤 trimInk 가 맞춘다');}
console.log(bad?'R3458 FAIL '+bad+' / '+(n+bad):'R3458 PASS '+n);
