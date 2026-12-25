'use strict';
// 실행 파일에 넣을 게임 파일 고르기 검사: CDN 에서 받던 것은 모두 들어가고, 공개판에서도 안 쓰는 것만 빠진다.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {unusedPrefixes,copyGame}=require('../pack.cjs');
const ROOT=path.resolve(__dirname,'../..'),read=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'r96',f),'utf8'));

test('CDN 폴더는 하나도 빼지 않는다',()=>{
  const cdn=read('asset-cdn.json').prefixes,out=unusedPrefixes(read('pages-exclude.json'),read('asset-cdn.json'));
  assert.ok(cdn.length>30&&out.length>5);
  for(const c of cdn)for(const o of out)assert.ok(!c.startsWith(o)&&!o.startsWith(c),c+' / '+o);
  assert.ok(out.includes('assets/story-narration/v1/audio/'));
  assert.ok(!out.includes('assets/r381/voice/'));
});
test('겹치는 폴더는 남긴다',()=>assert.deepEqual(unusedPrefixes({exclude:[{prefix:'a/'},{prefix:'b/x/'},{prefix:'c/'},{prefix:'d.png'}]},{prefixes:['a/sub/','b/']}),['c/','d.png']));
test('복사: 뺄 것만 빼고, 첫 화면이 없으면 멈춘다',()=>{
  const t=fs.mkdtempSync(path.join(os.tmpdir(),'sw-pack-'));
  try{
    const s=path.join(t,'s'),d=path.join(t,'d');
    for(const f of ['index.html','c/1.mp3','cc/2.mp3','d.png','d.png2','k/c/3.mp3']){fs.mkdirSync(path.dirname(path.join(s,f)),{recursive:true});fs.writeFileSync(path.join(s,f),'xx');}
    const r=copyGame(s,d,['c/','d.png']);
    assert.deepEqual(r,{files:4,bytes:8,skippedFiles:2,skippedBytes:4});
    assert.ok(!fs.existsSync(path.join(d,'c/1.mp3'))&&!fs.existsSync(path.join(d,'d.png')));
    for(const f of ['index.html','cc/2.mp3','d.png2','k/c/3.mp3'])assert.ok(fs.existsSync(path.join(d,f)),f);
    fs.rmSync(path.join(s,'index.html'));assert.throws(()=>copyGame(s,path.join(t,'e'),[]),/build-r96/);
  }finally{fs.rmSync(t,{recursive:true,force:true});}
});
