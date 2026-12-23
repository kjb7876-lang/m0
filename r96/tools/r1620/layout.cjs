// 구역 지형을 노드에서: node layout.cjs '<regex>' → JSON(구역마다), 모듈로도 씀
const fs=require('fs'),path=require('path'),vm=require('vm');const SRC='/home/user/m0/r96/client-source';
const atlas={path:'a.webp',width:8,height:8,sha256:'0',styles:{garden:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]},domestic:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]},clinical:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]},forge:{floorRect:[0,0,1,1],wallRect:[0,0,1,1]}}};
const sb={console,Math,JSON,Date,Set,Map,WeakMap,Object,Array,Number,String,Boolean,Symbol,Error,Promise,performance:{now:()=>0},matchMedia:()=>({matches:false}),setTimeout,clearTimeout,StoryArtR74:{atlases:{materials:atlas}},document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},localStorage:{getItem:()=>null,setItem(){}}};sb.window=sb;vm.createContext(sb);
for(const f of['samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js','samong-r103.js','samong-wide-r355.js'])vm.runInContext(fs.readFileSync(path.join(SRC,f),'utf8'),sb,{filename:f});
const Z=sb.__STORYWORLD_SAMONG_ZONES_R115__,SM=sb.__STORYWORLD_SAMONG_R103__;
const all=Object.entries(Z.chapters).flatMap(([k,l])=>l.map(z=>[k,z]));
function layout(z,k){const ei=SM.episodes.findIndex(e=>e.key===k);return SM.layoutFor(ei,Z.stageOf(z),z.id);}
const r2=v=>+(+v).toFixed(2),P=q=>q&&Number.isFinite(q.x+q.y)?[r2(q.x),r2(q.y)]:null;
function dump(z,k){const L=layout(z,k),X=L.samongR103||{};return{id:z.id,title:z.title,ep:k,kind:z.kind,mode:z.mode||null,style:z.style,tpl:z.tpl||null,outdoor:z.outdoor||null,dark:!!z.dark,frag:!!z.r162Frag,boss:z.boss?.name||null,rooms:(X.rooms||L.worldR74.rooms).map(R=>({x:R.x,y:R.y,w:R.w,h:R.h,name:R.name,kind:R.kind,shape:R.shape,grid:R.grid})),entry:P(L.entry),exit:P(X.exit),save:P(X.save),dais:X.dais?[...P(X.dais),X.dais.r??null]:null,core:P(X.core),top:P(X.top),chests:(X.chests||[]).map(P),landings:(X.landings||[]).map(P),
  clues:(z.clues||[]).map(c=>{const R=z.rooms[c.room];return R&&c.at?[c.label,c.prop||'',r2(R.x+c.at[0]),r2(R.y+c.at[1])]:[c.label]}),stmts:(z.solve?.statements||[]).map(s=>s.label),patrol:z.patrol?.routes||null,cells:L.floorCells.map(([x,y])=>[x,y]),walls:L.walls.map(w=>[r2(w.x),r2(w.y),r2(w.width),r2(w.depth),r2(w.height),w.decorative?1:0])};}
module.exports={sb,Z,SM,all,layout,dump};
if(require.main===module){const re=new RegExp(process.argv[2]||'.');const out={};for(const[k,z]of all)if(re.test(z.id))out[z.id]=dump(z,k);process.stdout.write(JSON.stringify(out));}
