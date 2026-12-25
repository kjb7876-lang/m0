// R2323 부조 인형(card)도 표에 px(1 m = 원화 몇 화소)를 적을 수 있게 — 크기 셈을 다른 새 3D 와 한 길(R2003 artScale)로 모은다.
//  판은 제 단위(칸 = card.px m)로 지어져 있으니 그림 마디에 배율을 곱해, 화면 크기는 예전 셈과 똑같아야 한다.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}},near=(a,b,m)=>ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),m+' '+a+' / '+b);
const src=fs.readFileSync(path.join(R,'client-source/mob-3d-hf-r1410.js'),'utf8'),line=re=>(src.match(re)||[''])[0];
const unit=line(/^const cardUnit=.*$/m),show=line(/^function showCard\(i\)\{.*$/m),art=line(/^const UNIT_R=.*$/m),scale=src.match(/^function scaleFor\(i,r\)\{[\s\S]*?\n return px\/\(pxPerUnit\(r\)\*k\.height\);\}/m)[0];ok(!!unit,'cardUnit 이 있음');
if(unit){const F=vm.runInNewContext('const NEW3D={a:{px:200,card:true},b:{card:true}},kinds={a:{card:{px:1.725}},b:{card:{px:1.725}}},S0=.5,pxPerUnit=r=>r.ppu,cardTall=(k,r)=>r.tall,spanAt=()=>NaN,actorHeight=()=>60;'+art+scale+unit+show+';({scaleFor,cardUnit,showCard})',{Math,Number});
 for(const u of [1.2,2.5,4])for(const ppu of [33.87,58.8])for(const tall of [.9,1.06])for(const grow of [1,1.6]){const r={ppu,tall},mk=kind=>({kind,cellU:u,target:u*ppu*grow,grow,card:{by:{},view:{v:'S',m:-1},art:'0',node:{scale:{set(x,y,z){this.x=x;this.y=y;this.z=z;}}}}});
  const a=mk('a'),b=mk('b');a.card.unit=F.cardUnit(a,r);b.card.unit=F.cardUnit(b,r);near(b.card.unit,1,'px 없는 판은 그대로');near(F.scaleFor(a,r)*a.card.unit,F.scaleFor(b,r),'화면 크기가 예전 셈과 같음 u'+u);
  F.showCard(a);near(a.card.node.scale.y,a.card.unit,'그림 마디 배율');near(a.card.node.scale.x,-a.card.unit,'왼쪽 거울은 그대로');}
 for(const bad of [NaN,0,undefined])near(F.cardUnit({kind:'a',cellU:bad,card:{}},{ppu:30,tall:1}),1,'경계: 2D 를 아직 못 쟀으면 예전 길 '+bad);near(F.cardUnit({kind:'a',cellU:2},{ppu:30,tall:1}),1,'회귀: 부조가 아닌 몸');
 const q={card:{by:{},view:{v:'S',m:1},art:'0',node:{scale:{set(x,y,z){this.x=x;this.y=y;}}}}};F.showCard(q);near(q.card.node.scale.x,1,'경계: 배율을 정하기 전');}
ok(/i\.card\.unit=cardUnit\(i,r\)/.test(src),'자리를 잡을 때마다 배율을 맞춤');
{// r2003-art-scale 검사는 assets/r20xx/ 폴더의 줄만 본다 → 한 폴더(mob3d)로 옮긴 R2001~R2030 부조 인형 열둘의 px 는 여기서 본다
 const rows=[...src.matchAll(/^ (\w+):\{glb:'assets\/mob3d\/r(20[0-3]\d)-.*card:true.*$/gm)].filter(m=>+m[2]>=2001&&+m[2]<=2030);ok(rows.length===12,'부조 인형 열둘 '+rows.length);
 for(const m of rows){const px=+(m[0].match(/\bpx:(\d+)/)||[])[1];ok(px>=120&&px<=260,m[1]+' 원화 배율 '+px);}}
ok(src===fs.readFileSync(path.join(R,'runtime-text/mob-3d-hf-r1410.js'),'utf8'),'원본 = 사본');
ok(fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r2323/r2323-cpu-check.cjs'),'CI 줄');
if(fail){console.log('R2323 cpu-check FAIL '+fail+'/'+n);process.exit(1);}console.log('R2323 cpu-check PASS '+n);
