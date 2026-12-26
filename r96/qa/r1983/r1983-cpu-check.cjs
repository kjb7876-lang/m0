// R1983 쓰러진 수호병(결전의 날, 일반 몹) 새 3D CPU 검사. 공용 검사는 ../mob3d/lib.cjs, 두 발 몹의 모습은 ../mob3d/hum.cjs.
//  같은 이름의 중간보스는 그림이 따로 있어(r1395/212) R1968 모델을 그대로 쓴다 → 이름으로 갈라지는지도 여기서 본다.
//  이 몹만의 모습: 꼭지 달린 둥근 쇠 벙거지, 한쪽 무릎을 꿇은 낮은 자세, 한 손을 땅에 짚음, 허리 둘레의 넓은 갑옷 판.
const fs=require('fs'),path=require('path'),assert=require('assert');
{const s=fs.readFileSync(path.join(__dirname,'../../client-source/tower-summon-r1489.js'),'utf8'),t=fs.readFileSync(path.join(__dirname,'../../client-source/mob-3d-hf-r1410.js'),'utf8');
 assert.ok(s.includes('if(nm&&!m.has(nm))m.set(nm,key)'),'탑은 같은 이름이면 표에서 먼저 나온 종류를 씀');
 assert.ok(t.indexOf(' fallenGuard:{')>0&&t.indexOf(' fallenGuard:{')<t.indexOf(' fallenSentinel:{'),'탑이 부르는 일반 몹도 일반 모델: 표에서 일반 몹이 먼저');}
require('../mob3d/lib.cjs')({round:'R1983',kind:'fallenGuard',mid:'fallenSentinel',name:'쓰러진 수호병',zone:'ep1a09b',glb:'assets/mob3d/r2784-ep1a09b-fallen-guard.glb',art:'assets/r1395/211-fallen-sentinel/',others:['중간보스 · 쓰러진 수호병','중간보스 · 쓰러진 수호병 · 짙은 형상','중간보스 · 쓰러진 수호병 증원','거미줄에 묶인 수호병','되살아난 수호기사','백의 구속자'],eye:[8,18],turn:28,H:[1.0,1.5],low:.04},
 require('../mob3d/hum.cjs')({reach:.35,quick:.3,foot:.4},({rest,mm,span,ok})=>{
  const [,y1]=mm(rest,1);
  const knob=rest.filter(p=>p[1]>y1-.05),brim=rest.filter(p=>p[1]>y1-.32&&p[1]<y1-.10);ok(span(knob,0)<.12,'벙거지 꼭지 '+span(knob,0).toFixed(2));ok(span(brim,0)>.34,'넓은 벙거지 '+span(brim,0).toFixed(2));
  const foot=rest.filter(p=>p[1]<.06);ok(span(foot,2)>.7,'앞발과 뒤로 뺀 무릎·발 '+span(foot,2).toFixed(2));
  const hand=rest.filter(p=>p[0]>.18&&p[2]>.30&&p[1]<.32);ok(hand.length>40,'땅을 짚는 손 '+hand.length);
 }));
