// R1550 먼 거리 축소 그림 굽기: hwando-face.webp → hwando-face-far.webp(1·2·3…단계를 가로로 이은 띠, 1023×512).
// 셈은 게임 파일의 pure.farLevel 그대로. node bake-far.mjs (PIL 필요). bake-face.py 를 다시 돌렸으면 이것도 다시.
import fs from 'node:fs';import vm from 'node:vm';import {spawnSync} from 'node:child_process';
const R=new URL('../../',import.meta.url).pathname,A=R+'runtime-text/assets/r1550/';
const w={location:{search:''},localStorage:{getItem:()=>null}};vm.runInNewContext(fs.readFileSync(R+'client-source/hero-face-r1550.js','utf8'),{window:w,localStorage:w.localStorage,location:w.location,performance,requestAnimationFrame(){},console});
const {farLevel}=w.__STORYWORLD_HERO_FACE_R1550__.pure;
const py=(code,input)=>{const r=spawnSync('python3',['-I','-c',code],{input,maxBuffer:1e8});if(r.status)throw Error(String(r.stderr));return r.stdout;};
let d=new Uint8ClampedArray(py(`import sys;from PIL import Image;sys.stdout.buffer.write(Image.open('${A}hwando-face.webp').convert('RGBA').tobytes())`)),x0=0;const W=1024,OW=1023,OH=512,out=Buffer.alloc(OW*OH*4,255);
for(let n=W,l=1;n>1;n>>=1,l++){d=farLevel(d,n,l>=3?1:0);const m=n>>1;for(let y=0;y<m;y++)Buffer.from(d.buffer,y*m*4,m*4).copy(out,(y*OW+x0)*4);x0+=m;}
py(`import sys;from PIL import Image;Image.frombytes('RGBA',(${OW},${OH}),sys.stdin.buffer.read()).convert('RGB').save('${A}hwando-face-far.webp',quality=92,method=6)`,out);
console.log('구움',fs.statSync(A+'hwando-face-far.webp').size);
