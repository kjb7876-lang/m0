// R2917 짙은 장갑이 검은 총몸에 묻혀 총 쥔 손이 안 읽히던 것 → 장갑만 한 단계 밝은 쇳빛으로
//  쓰는 법: node gunner_glove_light.cjs <게임에 든 gunner-3d.glb> <새 파일> [배수 2.4].  손가락과 손 뼈에 묶인 세모의 그림 자리를 골라 gunner_glove_light.py 에 넘긴다. 모양, 뼈, 다른 그림은 그대로다. 두 번 돌리지 말 것
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),{load}=require('../../../qa/r2902/body.cjs');
(async()=>{const [src,out,k='2.4']=process.argv.slice(2),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'glove-')),uvf=path.join(tmp,'uv.json');fs.copyFileSync(src,path.join(tmp,'gunner-3d.glb'));const b=await load('gunner',tmp),f=b.tie(/^(Index|Middle|Ring|Pinky|Thumb|Weapon_Socket)/),uv={finger:[],other:[]};for(let t=0;t<b.T;t++)uv[f[t]>.35?'finger':'other'].push([0,1,2].map(v=>[b.UV[b.I[t*3+v]*2],b.UV[b.I[t*3+v]*2+1]]));
 fs.writeFileSync(uvf,JSON.stringify(uv));process.stdout.write(execFileSync('python3',['-I',path.join(__dirname,'gunner_glove_light.py'),src,uvf,out,k]).toString());})();
