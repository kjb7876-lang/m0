// R1416 죽음 전수 보고. 새 2D 표(wants) 몹이 화면 안(영웅에서 6칸 안)에서 죽을 때 죽음 그리기가 그린 '몸' 그림을 네 갈래로 센다(Dots 검수 2026-12-02 ①②):
//  same = 몸 그림이 모두 그 몹이 살아 있을 때 마지막으로 그린 새 시트와 같은 폴더(같은 배우) / old = 새 자산 경로가 아닌 몸(옛 그림·옛 Dots 죽음 시트)
//  other = 새 자산이지만 다른 배우 폴더 / none = 몸 없음(재·연기만 — 통과로 세지 않음). 재·연기·재 조각 시트(FX)는 몸에서 뺀다.
const fs=require('fs');const FX=/^assets\/(r1359\/death-ash|r976\/ash-flakes|r108\/eden\/smoke)/,NEW=/^assets\/r(1377|1390|1391|1392|1394|1395|1452|1454|1464|1466|1480|1410|1411|1412|1414|1425|1426|1427|1428)\//;
const dir=p=>String(p||'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0].replace(/\/[^/]*$/,'');
const rows=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>JSON.parse(l));const bad=[],tot={wants:0,same:0,old:0,other:0,none:0,offscreen:0};
for(const r of rows)for(const [id,d] of Object.entries(r.dead||{})){if(!d.wants)continue;if(!(d.dist<=6)){tot.offscreen++;continue;}tot.wants++;
 const body=Object.keys(d.src).filter(k=>!FX.test(k)),old=body.filter(k=>!NEW.test(k)),alive=d.alive?dir(d.alive):null;
 let k;if(!body.length)k='none';else if(old.length)k='old';else if(alive&&body.every(b=>dir(b)===alive))k='same';else k='other';tot[k]++;
 if(k!=='same')bad.push({k,zone:r.id,name:d.name,nid:d.nid,boss:d.boss,mid:d.mid,alive:d.alive||null,body});}
console.log(JSON.stringify(tot));for(const x of bad)console.log(JSON.stringify(x));
