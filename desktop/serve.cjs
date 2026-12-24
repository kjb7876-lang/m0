'use strict';
// 게임 폴더의 파일을 storyworld://game/ 요청에 내준다. 폴더 밖은 내주지 않고, 소리·영상의 구간 요청(Range)을 지원한다.
const fs=require('node:fs'),path=require('node:path'),{Readable}=require('node:stream');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.mp4':'video/mp4','.webm':'video/webm',
  '.glb':'model/gltf-binary','.woff2':'font/woff2','.wasm':'application/wasm'};

function resolveFile(root,url){
  let rel;try{rel=decodeURIComponent(new URL(url).pathname).replace(/^\//,'');}catch(_){return null;}
  if(/[\\:\0]/.test(rel))return null;
  const file=path.resolve(root,rel||'index.html');
  return file.startsWith(root+path.sep)?file:null;
}
// 돌려주는 값: null = 전체, false = 범위 밖, {start,end} = 구간(끝 포함)
function parseRange(header,size){
  const m=/^bytes=(\d*)-(\d*)$/.exec(header||'');
  if(!m||(!m[1]&&!m[2]))return null;
  const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1;
  return start<=end?{start,end}:false;
}
function createHandler(dir){
  const root=path.resolve(dir);
  return async request=>{
    if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405,headers:{allow:'GET, HEAD'}});
    const file=resolveFile(root,request.url);
    if(!file)return new Response(null,{status:403});
    const stat=await fs.promises.stat(file).catch(()=>null);
    if(!stat?.isFile())return new Response(null,{status:404});
    const headers={'content-type':TYPES[path.extname(file).toLowerCase()]||'application/octet-stream','accept-ranges':'bytes'};
    const range=parseRange(request.headers.get('range'),stat.size);
    if(range===false)return new Response(null,{status:416,headers:{'content-range':`bytes */${stat.size}`}});
    const {start,end}=range||{start:0,end:stat.size-1};
    headers['content-length']=String(end-start+1);
    if(range)headers['content-range']=`bytes ${start}-${end}/${stat.size}`;
    const body=request.method==='HEAD'||end<start?null:Readable.toWeb(fs.createReadStream(file,{start,end}));
    return new Response(body,{status:range?206:200,headers});
  };
}
module.exports={createHandler};
