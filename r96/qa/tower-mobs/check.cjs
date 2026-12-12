// Run from repo root. Load the real shade and directional selectors in script order.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=f=>fs.readFileSync('r96/runtime-text/'+f);
const sb={__STORYWORLD_STORY_COMBAT_R54__:{frameFor:()=>null},room:{samongR103:{}},time:2,
 localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,setInterval:()=>0,fetch:async()=>({ok:true,json:async()=>JSON.parse(read('assets/r200/shades/index.json'))})};
sb.window=sb;vm.createContext(sb);
for(const f of ['samong-shades-r200.js','mob-dir-art-r1377-data.js','samong-art-r1394-data.js','mob-dir-art-r1377.js'])vm.runInContext(read(f).toString(),sb);
setImmediate(()=>{
 const R=sb.__STORYWORLD_SAMONG_SHADES_R200__,M=sb.__STORYWORLD_MOB_DIR_ART_R1377__;
 const manifest=new Map(JSON.parse(fs.readFileSync('r96/runtime-manifest.json')).files.map(x=>[x.path,x]));
 let total=0,bytes=0;const seen=new Set();
 for(let i=1;i<=14;i++){
  const zone=sb.room.samongR103.zone='sz115-S04-'+i,k=String(i).padStart(2,'0');
  const spawn=()=>({id:'sm103:'+zone+':s:12',hp:33,name:'기존',samongR103:zone});
  for(const prop of ['boss','midboss','persona','r170Tower','r193Doll','r162Shard','objective','samongMidR162']){
   const e={...spawn(),[prop]:true};R.assign(e);assert.equal(e.name,'기존');
  }
  const e=spawn(),row=R.assign(e);assert.equal(row?.id,'tm'+k);
  assert.equal(R.assign(e),row);assert.equal(e.hp,33);
  const D=M.entryOf(e);assert.equal(D.name,e.name);
  assert.equal(M.deathSheet(e).n,6);
  assert.equal(Object.keys(D.sheets).length,9);
  for(const [key,S] of Object.entries(D.sheets)){
   assert.equal(S.path,'assets/r1463/tm/'+k+'/'+key+S.n+'.webp');
   assert.ok(!seen.has(S.path));seen.add(S.path);
   const f=read(S.path);assert.equal(crypto.createHash('sha256').update(f).digest('hex'),manifest.get(S.path).sha256);
   assert.equal(f.toString('ascii',12,16),'VP8X');assert.ok(f[20]&16);
   assert.equal(f.readUIntLE(24,3)+1,D.cell*S.n);assert.equal(f.readUIntLE(27,3)+1,D.cell);
   if(S.feet)assert.equal(S.feet.length,S.n);
   total+=S.n;bytes+=f.length;
  }
 }
 assert.equal(total,630);assert.equal(R.inspect().stats.errors,0);
 assert.ok(!M.entryOf({id:'sm103:S-04:m:1',hp:1,name:'규칙을 어기지 않는 마네킹'}).sheets.walk_side.path.includes('/tm/'));
 console.log({total,bytes,sheets:seen.size});
});
