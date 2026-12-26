// 때리는 순간(공격 .52초) 팔이나 무기가 몸 앞으로 뚜렷하게 뻗는지: 가슴 높이 언저리(키의 .30~1.05)에서 가장 앞에 있는 점이 윗몸 가운데보다 키의 .40 배 넘게 앞이고, 서 있을 때보다 .22 배 넘게 더 나간다.
//  2D 공격 그림은 모두 팔을 영웅 쪽으로 곧게 뻗는데 앞 판 모델은 팔이 몸에 붙어 있어 무엇으로 때리는지 보이지 않았다(심사 12-26).
// 쓰기: node reach.cjs <모델…>  또는 require('./reach.cjs')(모델 목록) → 실패한 줄 수
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),RT=path.join(__dirname,'../../runtime-text/');
module.exports=async(L,say)=>{const {MeshoptDecoder:D}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await D.ready;let bad=0;
 for(const f of L){const file=path.isAbsolute(f)?f:RT+f;if(!fs.existsSync(file)){console.log('FAIL 파일 없음 '+f);bad++;continue;}const M=await require('../r1792/skin.cjs').open(fs.readFileSync(file),D),r=M.pose('Idle',0),H=Math.max(...r.map(p=>p[1]))-Math.min(...r.map(p=>p[1]));
  const up=r.map((p,i)=>i).filter(i=>r[i][1]>H*.5),mid=P=>{const z=up.map(i=>P[i][2]).sort((a,b)=>a-b);return z[z.length>>1];},out=P=>{const z=P.filter(p=>p[1]>H*.30&&p[1]<H*1.05).map(p=>p[2]).sort((a,b)=>a-b);return (z[Math.floor(z.length*.995)]-mid(P))/H;};
  const a=out(M.pose('Attack',.52)),b=out(r);if(say)console.log(f.split('/').pop(),a.toFixed(2),(a-b).toFixed(2));if(a<.40||a-b<.22){console.log('FAIL 닿는 순간 뻗지 않음 '+a.toFixed(2)+' 서 있을 때보다 '+(a-b).toFixed(2)+' '+f);bad++;}}
 return bad;};
if(require.main===module)module.exports(process.argv.slice(2),true).then(b=>{console.log(b?'FAIL '+b:'reach PASS '+(process.argv.length-2));process.exit(b?1:0);});
