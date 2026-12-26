// 서 있을 때 옆자락이 내려앉지 않는지: 다섯 동작은 모두 같은 선 자세에서 시작하므로, 쉬는 첫 순간의 높이가 공격의 첫 순간과 거의 같아야 한다.
// 쓰기: node fold.cjs <모델…>  또는 require('./fold.cjs')(모델 목록) → 실패한 줄 수
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),RT=path.join(__dirname,'../../runtime-text/');
module.exports=async L=>{const {MeshoptDecoder:D}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await D.ready;let bad=0;
 for(const f of L){if(!fs.existsSync(RT+f)){console.log('FAIL 파일 없음 '+f);bad++;continue;}const M=await require('../r1792/skin.cjs').open(fs.readFileSync(RT+f),D),a=M.pose('Attack',0),H=Math.max(...a.map(p=>p[1]))-Math.min(...a.map(p=>p[1]));
  for(const c of ['Idle']){const d=M.pose(c,0).map((p,i)=>Math.abs(p[1]-a[i][1])).sort((x,y)=>x-y),q=d[Math.floor(d.length*.99)]/H;if(q>.12){console.log('FAIL '+c+' 옆자락이 내려앉음 '+q.toFixed(2)+' '+f);bad++;}}}
 return bad;};
if(require.main===module)module.exports(process.argv.slice(2)).then(b=>{console.log(b?'FAIL '+b:'fold PASS '+(process.argv.length-2));process.exit(b?1:0);});
