'use strict';
// 웹판 빌드(r96/hospital-three-pc/site)와 껍데기를 묶어 desktop/out/ 에 실행 폴더를 만든다.
//   python3 scripts/build-r96.py  →  npm run pack:win
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),SITE=path.join(ROOT,'r96/hospital-three-pc/site'),OUT=path.join(__dirname,'out');

// 공개판(Pages)에서도 빠져 있고 Cloudflare 에서도 받지 않는 것 = 게임이 쓰지 않는 파일.
function unusedPrefixes(pagesExclude,assetCdn){
  return pagesExclude.exclude.map(e=>e.prefix).filter(p=>!assetCdn.prefixes.some(c=>c.startsWith(p)||p.startsWith(c)));
}
function copyGame(from,to,skip){
  if(!fs.existsSync(path.join(from,'index.html')))throw Error('웹판 빌드가 없습니다. 먼저 python3 scripts/build-r96.py 를 돌리세요: '+from);
  const r={files:0,bytes:0,skippedFiles:0,skippedBytes:0};
  for(const entry of fs.readdirSync(from,{recursive:true,withFileTypes:true})){
    if(!entry.isFile())continue;
    const file=path.join(entry.parentPath,entry.name),rel=path.relative(from,file).split(path.sep).join('/'),size=fs.statSync(file).size;
    if(skip.some(p=>rel.startsWith(p)&&(p.endsWith('/')||rel===p))){r.skippedFiles++;r.skippedBytes+=size;continue;}
    const target=path.join(to,rel);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);
    r.files++;r.bytes+=size;
  }
  return r;
}
async function main(){
  const arg=(k,d)=>process.argv.find(a=>a.startsWith(`--${k}=`))?.split('=')[1]||d;
  const json=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'r96',f),'utf8'));
  const {packager}=await import('@electron/packager');
  const [dir]=await packager({dir:__dirname,out:OUT,overwrite:true,platform:arg('platform','win32'),arch:arg('arch','x64'),executableName:'StoryWorld',
    ignore:[/^\/(out|test|node_modules)(\/|$)/,/^\/pack\.cjs$/,/^\/package-lock\.json$/,/\.md$/],prune:false,
    win32metadata:{FileDescription:'StoryWorld',ProductName:'StoryWorld'}});
  const r=copyGame(SITE,path.join(dir,'resources/game'),unusedPrefixes(json('pages-exclude.json'),json('asset-cdn.json')));
  console.log(JSON.stringify({dir,...r},null,1));
}
module.exports={unusedPrefixes,copyGame};
if(require.main===module)main().catch(e=>{console.error(e);process.exit(1);});
