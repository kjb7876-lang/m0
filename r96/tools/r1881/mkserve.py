"""dserve2.mjs → dserve3.mjs: 일반 몹 키 기준(N)을 두 화면에서 같게 못 박고(크기 비교용, 시험 화면에서만), 켤 때 화면 크기를 고른다"""
s=open('/tmp/w/dserve2.mjs').read()
a="const p=await ctx.newPage(),errs=[];"
assert s.count(a)==1
s=s.replace(a,a+"""if(process.env.ZN)await p.route(/mob-dir-art-r1377\\.js/,async r=>{const q=await r.fetch(),t=await q.text();const u=t.replace('function noteNormal(key,h){','function noteNormal(key,h){return;');if(u===t)console.log('N 고정 실패');await r.fulfill({response:q,body:u});});""")
open('/tmp/w/dserve3.mjs','w').write(s)
