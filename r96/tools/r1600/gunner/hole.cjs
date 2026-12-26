// node hole.cjs [file.glb] : which piece shows through the coat, with the measure of qa/r1609
const fs=require('fs'),M=require('module'),F='/tmp/wt-fix/r96/qa/r1609/r1609-cpu-check.cjs';let s=fs.readFileSync(F,'utf8');const glb=process.argv[2];
const rf=fs.readFileSync;if(glb)fs.readFileSync=function(f,...a){return rf.call(fs,String(f).endsWith('assets/r1600/gunner-3d.glb')?glb:f,...a);};
const a="if(h<B[y*NX+q])B[y*NX+q]=h;";if(s.split(a).length!==2)throw 'a';s=s.replace(a,"if(h<B[y*NX+q]){B[y*NX+q]=h;if(k===1)who[y*NX+q]=t;}");
const b="near[0][o]<=near[2][o])n++;";if(s.split(b).length!==2)throw 'b';s=s.replace(b,"near[0][o]<=near[2][o]){n++;const c=find(w[I[who[o]*3]]);globalThis.WHO=globalThis.WHO||{};const K=globalThis.WHO[c]=globalThis.WHO[c]||{n:0,lo:[9,9,9],hi:[-9,-9,-9]};K.n++;for(let v=0;v<3;v++){const i=I[who[o]*3+v]*3;for(let e=0;e<3;e++){K.lo[e]=min(K.lo[e],X[i+e]);K.hi[e]=max(K.hi[e],X[i+e]);}}}");
s=s.replace("shy=new Float64Array(NV)","who=new Int32Array(1<<20),shy=new Float64Array(NV)");
const e="'다리와 장화가 외투 겉면을 뚫어";const i=s.indexOf(e),j=s.indexOf('\n',i);s=s.slice(0,j)+"\nconsole.log('WHO',Object.values(globalThis.WHO||{}).sort((a,b)=>b.n-a.n).slice(0,8).map(k=>k.n+' '+k.lo.map(v=>v.toFixed(2))+' > '+k.hi.map(v=>v.toFixed(2))).join('\\nWHO '));process.exit(0);"+s.slice(j);
process.argv.length=2;const m=new M(F);m.filename=F;m.paths=M._nodeModulePaths('/tmp/wt-fix/r96/qa/r1609');m._compile(s,F);
