// 새 3D 몹의 키를 화면에서 잴 때(projH) 꼭짓점을 건너뛰며 뽑아, 점이 적은 꼭대기(봉인구 고리·투구 끝)를 놓치면 키를 작게 보고 몸을 그만큼 크게 그렸다(R2035: 봉인구 +22%, 참호 기사 +11%).
//  고친 뒤: 건너뛴 점에 여섯 방향 끝점을 늘 더한다. 실제 파일을 vm 에서 돌리고, 저장소의 모든 새 몹 파일로 잰다. 화면은 따로(헤드리스), GPU 실기기는 미검증.
const {read,CS,RT,world,room0,siblings}=require('./lib.cjs'),assert=require('assert'),fs=require('fs'),{pathToFileURL}=require('url');let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
(async()=>{
 const A=world({room:room0('u202')}).win.__STORYWORLD_MOB3D_R1410__;ok(typeof A.heightPicks==='function','뽑기 함수');const attr=a=>({count:a.length/3,getX:i=>a[i*3],getY:i=>a[i*3+1],getZ:i=>a[i*3+2]});
 // 정상: 6000점 가운데 단 한 점만 높다. 건너뛰기 자리(25의 배수)가 아닌 곳
 const a=new Float32Array(18000);for(let i=0;i<6000;i++){a[i*3]=Math.sin(i);a[i*3+1]=.5+.4*Math.sin(i*1.7);a[i*3+2]=Math.cos(i);}a[4321*3+1]=2;a[1234*3+1]=-1;const p=[...A.heightPicks(attr(a),240)];ok(p.includes(4321),'맨 위 점');ok(p.includes(1234),'맨 아래 점');
 // 회귀: 예전에 뽑던 점은 모두 그대로 들어 있고, 개수는 조금만 는다
 for(let k=0;k<6000;k+=25)ok(p.includes(k),'예전 점 '+k);ok(p.length<=240+80,'개수 '+p.length);ok(new Set(p).size===p.length,'겹치는 점 없음');
 // 경계: 점이 적은 조각은 모두, 빈 조각은 없음, 깨진 값은 건너뜀
 ok([...A.heightPicks(attr(new Float32Array(30)),240)].length===10,'점 10개는 모두');ok([...A.heightPicks(attr(new Float32Array(0)),240)].length===0,'빈 조각');{const b=new Float32Array(9000).fill(1);b[301]=NaN;ok([...A.heightPicks(attr(b),240)].every(i=>i>=0&&i<3000),'깨진 값');}
 // 실제 모델: 저장소의 새 몹 모두, 뽑은 점으로 잰 키가 진짜 키의 99% 이상
 const {MeshoptDecoder}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await MeshoptDecoder.ready;const E=12*Math.PI/180;
 for(const [k,[g]] of Object.entries(siblings())){const M=await require('../r1792/skin.cjs').open(fs.readFileSync(RT+g),MeshoptDecoder),P=M.pose('Idle',0),f=new Float32Array(P.flat()),I=[...A.heightPicks(attr(f),240)];
  for(const w of [0,.87,-.87,Math.PI]){const h=L=>{let lo=1e9,hi=-1e9;for(const i of L){const q=P[i],y=q[1]*Math.cos(E)-(q[0]*Math.sin(w)+q[2]*Math.cos(w))*Math.sin(E);lo=Math.min(lo,y);hi=Math.max(hi,y);}return hi-lo;};const t=h(P.keys()),v=h(I);ok(v>=t*.97,`${k} 방향 ${w} 키 ${v.toFixed(2)} / ${t.toFixed(2)}`);}}
 const s=read(CS+'mob-3d-hf-r1410.js');ok(/function projH[\s\S]{0,700}?picksOf\(pos,n\)/.test(s),'화면 키 재기가 이 점들을 씀');ok(s===read(RT+'mob-3d-hf-r1410.js'),'사본 같음');
 console.log('mob3d size-sample PASS',n);
})().catch(e=>{console.error('FAIL after',n,e.message);process.exit(1);});
