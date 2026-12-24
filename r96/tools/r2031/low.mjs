import fs from 'fs';import {createRequire} from 'module';const require=createRequire('/home/user/m0/r96/qa/r2047/');
const RT='/home/user/m0/r96/runtime-text/';const {MeshoptDecoder}=await import(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js');await MeshoptDecoder.ready;
const M=await require('../r1792/skin.cjs').open(fs.readFileSync(process.argv[2]),MeshoptDecoder);const D=M.dur||{};
for(const [c,d] of [['Idle',+process.argv[3]],['Walk',+process.argv[4]]]){const o=[];for(let i=0;i<=20;i++){const P=M.pose(c,d*i/20);let b=P[0];for(const p of P)if(p[1]<b[1])b=p;o.push(b[1].toFixed(3));}console.log(c,o.join(' '));}
