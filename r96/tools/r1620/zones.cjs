const fs=require('fs'),vm=require('vm');const D='/home/user/m0/r96/client-source/';
const w={};const ctx={window:w,localStorage:{getItem(){return null},setItem(){}},console,document:{getElementById(){return null}}};w.window=w;vm.createContext(ctx);
for(const f of['samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js'])vm.runInContext(fs.readFileSync(D+f,'utf8'),ctx,{filename:f});
const T=w.__STORYWORLD_SAMONG_TEXT_R103__.sections,Z=w.__STORYWORLD_SAMONG_ZONES_R115__;
module.exports={T,Z,w};
const rows=R=>{const s=T[R.key];if(!s)return[];const all=s.blocks.flatMap(b=>b.paras.map(t=>({t,n:b.narrator})));let at=Number.isInteger(R.i)&&all[R.i]&&all[R.i].t.startsWith(R.sub)?R.i:all.findIndex(v=>v.t.startsWith(R.sub));if(at<0)at=all.findIndex(v=>v.t.includes(R.sub));return at<0?[]:all.slice(at,at+Math.max(1,R.n||1)).map((v,i)=>[at+i,v.t]);};
if(require.main===module){const pick=process.argv[2]?new RegExp(process.argv[2]):/./;
for(const[k,l]of Object.entries(Z.chapters))for(const z of l){if(!pick.test(z.id))continue;if(/^sz1(62|73)/.test(z.id)&&!process.argv[3])continue;
 console.log(`\n### ${z.id} [${k}] ${z.title} | ${z.kind}${z.mode?'/'+z.mode:''} ${z.tpl||'hand'} ${z.style}${z.outdoor?' outdoor:'+z.outdoor.family:''}${z.dark?' DARK':''} goal=${JSON.stringify(z.goal||null)}`);
 console.log(' 방:',z.rooms.filter(r=>r.kind!=='corridor'||z.rooms.length<12).map(r=>`${r.name}(${r.kind} ${r.x},${r.y} ${r.w}x${r.h})`).slice(0,14).join(' / '));
 console.log(' 소품:',JSON.stringify(z.props||[]),z.boss?'보스:'+z.boss.name:'');
 for(const c of z.clues||[])console.log('  단서',c.label,c.prop||'',JSON.stringify(rows(c).map(r=>r[0]+':'+r[1])));
 for(const n of['cue','after'])for(const c of z[n]||[])console.log('  '+n,JSON.stringify(rows(c).map(r=>r[0]+':'+r[1])));
 for(const c of z.solve?.statements||[])console.log('  표식',c.label,JSON.stringify(rows(c).map(r=>r[0]+':'+r[1])));
}}
