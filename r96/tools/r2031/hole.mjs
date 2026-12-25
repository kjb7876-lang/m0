import fs from 'fs';import {createRequire} from 'module';const require=createRequire('/home/user/m0/r96/qa/r2047/');
const RT='/home/user/m0/r96/runtime-text/';const {MeshoptDecoder}=await import(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');await MeshoptDecoder.ready;
const M=await require('../r1792/skin.cjs').open(fs.readFileSync(process.argv[2]),MeshoptDecoder);const P=M.pose('Idle',0);let a=1e9,b=-1e9;for(const p of P){a=Math.min(a,p[2]);b=Math.max(b,p[2]);}console.log('z',a.toFixed(2),b.toFixed(2));
const g=[];for(let y=1.85;y>=0;y-=.08){let s=y.toFixed(2)+' ';for(let i=0;i<30;i++){const z=a+(b-a)*(i+.5)/30,h=(b-a)/60;let n=0;for(const p of P)if(Math.abs(p[2]-z)<=h&&Math.abs(p[1]-y)<=.04)n++;s+=n?(n>9?'#':'+'):'.';}g.push(s);}console.log(g.join('\n'));
