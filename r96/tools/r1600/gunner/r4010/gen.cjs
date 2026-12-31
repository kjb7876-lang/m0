// gen.cjs fit.json out.json overrides : Face Lab surface with the fitted controls -> plain arrays (units: half face width)
const {lab,save}=require('/home/user/toyxyz/anime-character-ai-guide/Face_Lab/Engine/face.cjs'),fs=require('fs');
const [,,f,o,ov]=process.argv,j=JSON.parse(fs.readFileSync(f)),p={...j.parameters,...JSON.parse(ov||'{}')},q=lab.limit(p),m=lab.build(q,5);
const out={objs:m.objs.map(a=>({name:a.name||a.id||a.kind,mat:a.mat||a.material,v:Array.from(a.v,x=>Array.from(x)),f:Array.from(a.f,x=>Array.from(x)),uv:a.uv&&Array.from(a.uv,x=>Array.from(x))})),rims:m.rims};
console.log(out.objs.map(a=>[a.name,a.mat,a.v.length,a.f.length].join(':')).join(' '),Object.keys(m).join());
for(const k in p)if(typeof p[k]==='number'&&Math.abs(p[k]-q[k])>1e-3)console.log('limited',k,p[k],'->',q[k]);
fs.writeFileSync(o,JSON.stringify(out));
