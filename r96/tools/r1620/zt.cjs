// 짧게: 구역 이름·방·정본 문장(중복 없이)
const {T,Z}=require('/tmp/w/zones.cjs');const G=JSON.parse(require('fs').readFileSync('/tmp/w/geo/all.json','utf8'));
const rows=R=>{const s=T[R.key];if(!s)return[];const all=s.blocks.flatMap(b=>b.paras.map(t=>({t,n:b.narrator})));let at=Number.isInteger(R.i)&&all[R.i]&&all[R.i].t.startsWith(R.sub)?R.i:all.findIndex(v=>v.t.startsWith(R.sub));if(at<0)at=all.findIndex(v=>v.t.includes(R.sub));return at<0?[]:all.slice(at,at+Math.max(1,R.n||1)).map((v,i)=>[R.key+at+i,v.t]);};
const pick=new RegExp(process.argv[2]),max=+process.argv[3]||420;
for(const[k,l]of Object.entries(Z.chapters))for(const z of l){if(!pick.test(z.id)||/^sz1(62|73)/.test(z.id))continue;const g=G[z.id];
 console.log(`\n### ${z.id.slice(6)} ${z.title} | ${z.kind}${z.mode?'/'+z.mode:''} ${z.tpl||'hand'} ${z.style}${z.outdoor?' 실외:'+z.outdoor.family:''}${z.boss?' 보스:'+z.boss.name:''} cells ${g.cells.length}`);
 console.log(' 방: '+g.rooms.filter(r=>!/corridor|stair/.test(r.kind)).map(r=>`${r.name}(${r.x},${r.y} ${r.w}x${r.h})`).slice(0,12).join(' / '));
 const seen=new Set();const say=(tag,R)=>{for(const[i,t]of rows(R)){if(seen.has(i))continue;seen.add(i);console.log(' '+tag+' '+t.slice(0,max));}};
 for(const n of['cue'])for(const c of z[n]||[])say('·',c);for(const c of z.clues||[])say('?',c);for(const c of z.solve?.statements||[])say('=',c);for(const c of z.after||[])say('>',c);}
