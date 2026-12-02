// R1416 죽음 전수 보고: 새 2D 표(wants) 몹이 죽을 때 옛 그림(새 자산 경로가 아닌 몸 그림)을 그린 수.
const FX=/^assets\/(r1359\/death-ash|r976\/ash-flakes|r108\/eden\/smoke)/;
const fs=require('fs');const NEW=/^assets\/r(1377|1390|1391|1392|1394|1395)\//;
const rows=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>JSON.parse(l));const bad=[],tot={wants:0,newOnly:0,old:0,none:0};
for(const r of rows)for(const [id,d] of Object.entries(r.dead||{})){if(!d.wants)continue;if(!(d.dist<=6)){tot.offscreen=(tot.offscreen||0)+1;continue;}/* 화면 밖에서 죽은 몹(엔진이 제자리로 되돌린 몹)은 안 보이므로 뺀다 */tot.wants++;const ks=Object.keys(d.src);const old=ks.filter(k=>!NEW.test(k)&&!FX.test(k));
 if(!ks.length)tot.none++;else if(old.length){tot.old++;bad.push({zone:r.id,alive:d.alive||null,name:d.name,nid:d.nid,boss:d.boss,mid:d.mid,look:d.look,old})}else tot.newOnly++;}
console.log(JSON.stringify(tot));for(const x of bad)console.log(JSON.stringify(x));
