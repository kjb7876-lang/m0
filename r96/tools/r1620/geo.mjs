// 구역 지형 전부 받기: node geo.mjs K N
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');const K=+process.argv[2],N=+process.argv[3],OUT='/tmp/w/geo';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:480,height:300}});await c.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');});const p=await c.newPage();
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
await p.goto('http://127.0.0.1:4410/m0/');await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
const ids=await p.evaluate(()=>Object.values(window.__STORYWORLD_SAMONG_ZONES_R115__.chapters).flat().map(z=>z.id));
for(let i=0;i<ids.length;i++){if(i%N!==K)continue;const id=ids[i],f=`${OUT}/${id}.json`;if(fs.existsSync(f))continue;
 try{await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},id);await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
  await p.evaluate(()=>new Promise(r=>{const t=time,w=Date.now();const f=()=>time>t+.5||Date.now()-w>5000?r():setTimeout(f,40);f();}));await skip();
  const d=await p.evaluate(()=>{const L=room.exploration,X=L.samongR103||{},Z=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(L.samongR115?.zone||X.zone)||{},P=q=>q&&Number.isFinite(q.x+q.y)?[+q.x.toFixed(2),+q.y.toFixed(2)]:null,r2=v=>+(+v).toFixed(2);
   const cells=L.floorCells.map(k=>typeof k==='string'?k.split(':').map(Number):Array.isArray(k)?[k[0],k[1]]:[k.x,k.y]);
   return{id:Z.id,title:Z.title,ep:X.ep,kind:Z.kind,mode:Z.mode||null,style:Z.style,tpl:Z.tpl||null,outdoor:Z.outdoor||null,dark:!!Z.dark,frag:!!Z.r162Frag,donor:room.id,rooms:X.rooms||L.worldR74?.rooms||[],entry:P(L.entry),exit:P(X.exit),save:P(X.save),dais:X.dais?[...P(X.dais),X.dais.r??null]:null,core:P(X.core),top:P(X.top),chests:(X.chests||[]).map(P),landings:(X.landings||[]).map(P),stairs:X.stairs||null,XK:Object.keys(X),cells,
    walls:L.walls.map(w=>[r2(w.x),r2(w.y),r2(w.width??w.w??0),r2(w.depth??w.d??0),r2(w.height??0),w.orientation||w.dir||w.kind||'',w.decorative?1:0]),W0:L.walls[0]&&Object.fromEntries(Object.entries(L.walls[0]).filter(([,v])=>typeof v!=='object')),
    props:room.props.map(q=>[q.id,r2(q.x),r2(q.y),q.r74Prop||'',(q.path||q.r81NativeSkin?.path||'').split('/').slice(-2).join('/'),q.r303Hide||'',q.visible===false?1:0,['r115Prop','r115Hide','r115Clue','r105Record','samongR103','r123Deco','r299','r161Sculpture','r1441Wall','solid','r115Stmt','chestR103','growthR103','r169Hidden'].filter(k=>q[k]!=null&&q[k]!==false).join(',')]),clues:(Z.clues||[]).map(c=>[c.label,c.prop||'',c.room,c.at||null]),stmts:(Z.solve?.statements||[]).map(s=>s.label)};});
  fs.writeFileSync(f,JSON.stringify(d));}catch(e){fs.appendFileSync(OUT+'/err.txt',id+' '+String(e).slice(0,200)+'\n');}}
await b.close();console.log('DONE');
