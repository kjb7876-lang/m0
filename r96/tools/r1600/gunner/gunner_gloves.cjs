// R2907 기억사수의 손가락 없는 장갑 → 선택 창 초상(assets/r1770/art-gunner)처럼 손끝까지 덮는 짙은 장갑
//  쓰는 법: node gunner_gloves.cjs <게임에 든 gunner-3d.glb> <새 파일>.  손가락 뼈에 묶인 세모의 그림 자리를 골라 같은 폴더의 gunner_gloves.py 에 넘긴다. 모양·뼈·다른 그림은 그대로다
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),{load}=require('../../../qa/r2902/body.cjs');
(async()=>{const [src,out]=process.argv.slice(2),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'glove-'));fs.copyFileSync(src,path.join(tmp,'gunner-3d.glb'));const b=await load('gunner',tmp),f=b.tie(/^(Index|Middle|Ring|Pinky|Thumb)/),uv={finger:[],other:[]};for(let t=0;t<b.T;t++)uv[f[t]>.02?'finger':'other'].push([0,1,2].map(v=>[b.UV[b.I[t*3+v]*2],b.UV[b.I[t*3+v]*2+1]]));
 fs.writeFileSync(path.join(tmp,'uv.json'),JSON.stringify(uv));process.stdout.write(execFileSync('python3',['-I',path.join(__dirname,'gunner_gloves.py'),src,path.join(tmp,'uv.json'),out]).toString());})();
