'use strict';
// 게임 파일을 storyworld://game/ 주소로 내주는 부분(serve.cjs) 검사: 정상·경계값·폴더 밖 접근.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createHandler}=require('../serve.cjs');

const top=fs.mkdtempSync(path.join(os.tmpdir(),'sw-serve-')),root=path.join(top,'game');
fs.mkdirSync(path.join(root,'a b'),{recursive:true});
fs.mkdirSync(path.join(top,'game-secret'));
fs.writeFileSync(path.join(top,'secret.txt'),'secret');
fs.writeFileSync(path.join(top,'game-secret/x.txt'),'secret');
fs.writeFileSync(path.join(root,'index.html'),'<title>t</title>');
fs.writeFileSync(path.join(root,'v.mp3'),Buffer.from('0123456789'));
fs.writeFileSync(path.join(root,'empty.json'),'');
fs.writeFileSync(path.join(root,'a b/그림.webp'),'img');
for(const n of ['m.js','m.glb','m.woff2','m.ogg','m.mp4','m.json','m.png','m.svg'])fs.writeFileSync(path.join(root,n),'x');
test.after(()=>fs.rmSync(top,{recursive:true,force:true}));

const handle=createHandler(root);
const get=(u,headers={},method='GET')=>handle(new Request('http://game/'+u,{method,headers}));

test('첫 화면과 물음표 뒤 값',async()=>{
  for(const u of ['','index.html','index.html?cdn=off']){const r=await get(u);assert.equal(r.status,200,u);assert.match(r.headers.get('content-type'),/^text\/html/);assert.equal(await r.text(),'<title>t</title>');}
});
test('파일 종류를 알맞게 알려 준다',async()=>{
  const want={'m.js':'text/javascript','m.glb':'model/gltf-binary','m.woff2':'font/woff2','m.ogg':'audio/ogg','m.mp4':'video/mp4','m.json':'application/json','m.png':'image/png','m.svg':'image/svg+xml','v.mp3':'audio/mpeg'};
  for(const [f,t] of Object.entries(want))assert.ok((await get(f)).headers.get('content-type').startsWith(t),f);
});
test('빈칸·한글 이름',async()=>{const r=await get(encodeURIComponent('a b')+'/'+encodeURIComponent('그림.webp'));assert.equal(r.status,200);assert.equal(await r.text(),'img');});
test('없는 파일·폴더는 404',async()=>{for(const u of ['none.png','a%20b','a%20b/'])assert.equal((await get(u)).status,404,u);});
test('게임 폴더 밖은 절대 내주지 않는다',async()=>{
  for(const u of ['..%2fsecret.txt','%2e%2e%2fsecret.txt','a%20b/..%2f..%2fsecret.txt','..%5csecret.txt','..%2fgame-secret%2fx.txt','%2fetc%2fpasswd','C:%5cWindows%5cwin.ini','index.html%00.png','%E0%A4%A'])
    {const r=await get(u);assert.ok([400,403,404].includes(r.status),u+' '+r.status);assert.notEqual(await r.text(),'secret');}
});
test('읽기만 받는다',async()=>{assert.equal((await get('v.mp3',{},'POST')).status,405);const h=await get('v.mp3',{},'HEAD');assert.equal(h.status,200);assert.equal(h.headers.get('content-length'),'10');assert.equal(await h.text(),'');});
test('소리·영상 구간 요청',async()=>{
  const cases=[['bytes=0-3','0123','bytes 0-3/10'],['bytes=9-','9','bytes 9-9/10'],['bytes=-3','789','bytes 7-9/10'],['bytes=5-999','56789','bytes 5-9/10'],['bytes=0-','0123456789','bytes 0-9/10'],['bytes=-99','0123456789','bytes 0-9/10']];
  for(const [range,body,cr] of cases){const r=await get('v.mp3',{range});assert.equal(r.status,206,range);assert.equal(r.headers.get('content-range'),cr);assert.equal(r.headers.get('content-length'),String(body.length));assert.equal(await r.text(),body);}
  for(const range of ['bytes=10-','bytes=5-2','bytes=-0']){const r=await get('v.mp3',{range});assert.equal(r.status,416,range);assert.equal(r.headers.get('content-range'),'bytes */10');}
  for(const range of ['items=0-1','bytes=0-1,3-4','bytes=-']){const r=await get('v.mp3',{range});assert.equal(r.status,200,range);assert.equal(await r.text(),'0123456789');}
});
test('빈 파일',async()=>{const r=await get('empty.json');assert.equal(r.status,200);assert.equal(await r.text(),'');assert.equal((await get('empty.json',{range:'bytes=0-'})).status,416);});
