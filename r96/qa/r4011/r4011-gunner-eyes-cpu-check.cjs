// R4011 기억사수: 전투 화면 크기에서 눈의 푸른빛이 살고, 볼·목의 그늘이 자줏빛으로 멍들어 보이지 않는다. 모델에 든 그림만 재는 CPU 검사(화면·GPU 검증 아님)
//  GLB=폴더 로 다른 판을 잴 수 있다. 자줏빛 = (빨강+파랑)/2 - 초록 (0~255)
const fs=require('fs'),path=require('path'),cp=require('child_process');const R=path.join(__dirname,'../..'),glb=fs.readFileSync(path.join(process.env.GLB||path.join(R,'runtime-text/assets/r1600'),'gunner-3d.glb'));
const n=glb.readUInt32LE(12),j=JSON.parse(glb.subarray(20,20+n)),M=j.materials[j.meshes[j.nodes.find(x=>x.name==='gunner-body-r1600').mesh].primitives[0].material];
const pic=t=>{const v=j.bufferViews[j.images[j.textures[t.index].extensions.EXT_texture_webp.source].bufferView],o=28+n+(v.byteOffset||0);return glb.subarray(o,o+v.byteLength).toString('base64');};
const py=`import sys,io,json,base64
from PIL import Image
d=json.load(sys.stdin);c,e=[Image.open(io.BytesIO(base64.b64decode(x))).convert('RGB') for x in d]
k=c.width/2048;H=round(c.height/k)-2048
def a(im,x0,x1,y0,y1):b=im.crop([round(q*k) for q in (x0,2048+y0*H,x1,2048+y1*H)]).tobytes();return list(zip(b[0::3],b[1::3],b[2::3]))
p=lambda m:sum((r+b)/2-g for r,g,b in m)/len(m)
sh=[v for v in a(c,0,1152,.0,1) if 135<sum(v)<330];nk=a(c,1545,1655,.1,.6)
q=e.width/2048;E=e.crop([round(v*q) for v in (1664,2048,1920,2048+.5*H)]).tobytes()
print(json.dumps(dict(shade=p(sh),shadeN=len(sh),neck=p(nk),neckL=sum(map(sum,nk))/3/len(nk),glow=[sum(E[i::3])/(len(E)//3) for i in range(3)])))`;
const o=JSON.parse(cp.execFileSync('python3',['-c',py],{input:JSON.stringify([pic(M.pbrMetallicRoughness.baseColorTexture),pic(M.emissiveTexture)]),maxBuffer:1e8}));
let N=0,F=0;const ok=(t,p,d)=>{N++;if(!p)F++;console.log((p?'PASS ':'FAIL ')+t+' '+JSON.stringify(d));};
console.log(JSON.stringify(o));
ok('눈 그림의 빛이 예전(초록 87)보다 10% 넘게 밝음',o.glow[1]>=96,o.glow[1]);
ok('밝아져도 하얗게 바래지 않고 푸름(파랑-빨강 55 넘게)',o.glow[2]-o.glow[0]>=55,o.glow[2]-o.glow[0]);
ok('얼굴 그늘의 자줏빛이 줄어듦(예전 13.7 → 11.5 아래)',o.shadeN>1e5&&o.shade<=11.5,[o.shade,o.shadeN]);
ok('그늘 색이 초록으로 넘어가지 않음(살색이 남음)',o.shade>=4&&o.neck>=3,[o.shade,o.neck]);
ok('목 그늘의 자줏빛이 줄어듦(예전 13 → 9 아래)',o.neck<=9,o.neck);
ok('목은 여전히 얼굴보다 어두운 그늘(밝기 80 아래)',o.neckL<80,o.neckL);
ok('배포 검사 목록에 있음',fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r4011-gunner-eyes-cpu-check.cjs'),'');
console.log(JSON.stringify({n:N,fail:F}));process.exit(F?1:0);
