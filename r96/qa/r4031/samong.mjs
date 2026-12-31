// R4031 사몽·무한생존에서 한 장만 받는지(가상 시계 도구 r1700). LITE=on|off SCN=samong:P-2,survival:8 SW_URL=…
import {open} from '../r1700/lib.mjs';const E=process.env;
for(const q of E.SCN.split(',')){const S=await open({MOB3D:'on',VIEW:'640x360',NULLGL:'0',LS:JSON.stringify({'storyworld.r4031.lite':E.LITE||'on'})});
if(!q.startsWith('survival'))await S.boot();await S.go(q);await S.pilot();await S.A(()=>window.__vt.run(120));
 console.log(E.LITE||'on',q,JSON.stringify(await S.A(()=>{const A=__STORYWORLD_MOB_DIR_ART_R1377__,M=__STORYWORLD_MOB3D_R1410__,B=__STORYWORLD_BOSS3D_R1590__,P=new Set(),n={};for(const e of room.enemies){const D=A.entryOf(e);for(const s of Object.values(D?.sheets||{}))P.add(s.path);if(e.hp>0){const k=M.body3d(e)+'/'+B.body3d(e);n[k]=(n[k]||0)+1;}}const s=A.inspect();
  return {room:room.id,mobs:room.enemies.length,sheets:P.size,got:[...P].filter(p=>imageCache.has(p)).length,n,lite:s.stats.lite31|0,filled:s.stats.filled31|0,shown:M.inspect().shown,err:s.lastError,errs:__errs.slice(0,2)};})));
 await S.b.close();}
