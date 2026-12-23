import json,re,os
Z=json.load(open('/tmp/r1640/art/zoneart.json'));OFF=dict(ranksgap=[-.35,-.35],threshold=[-.7,-.7],blindnook=[-.6,-.6],citygate=[-.75,-.75],sidewalk=[-.6,-.6],nameplates=[-.6,-.6])
p='/home/user/m0/r96/client-source/boss-gimmick-data-r1640.js';s=open(p).read();n=0;miss=[]
for z,a in Z.items():
    f='/tmp/r1640/art/sheets/%s.json'%a
    if not os.path.exists(f): miss.append(a);continue
    j=json.load(open(f));o=OFF.get(a);row=" %s:A('%s',%s,%s,%s,%s%s),\n"%(a,a,j['scale'],j['px'],j['py'],j['top'],',[%s,%s]'%tuple(str(v).replace('-0.','-.') for v in o) if o else '')
    old=re.search(r"\n %s:A\(.*\n"%a,s)
    if old: s=s.replace(old[0],'\n'+row,1)
    else: s=s.replace(" pool:Object.freeze(",row+" pool:Object.freeze(",1)
    n+=1
open(p,'w').write(s);print(n,'줄, 아직',miss)
