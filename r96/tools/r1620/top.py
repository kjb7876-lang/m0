# 위에서 본 배치도: 바닥 칸·막힘·물건·쓰는 자리 → out/top.png
import json,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
QA='/home/user/m0/r96/qa/r1620'
D=json.loads(subprocess.run(['node',QA+'/r1620-cpu-check.cjs','--dump'],capture_output=True,text=True).stdout)
js="const{world,engine}=require('%s/lib.cjs');const W=world(),E=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,o={};for(const id of %s)o[id]={m:W.marks(id,W.layoutOf(id)),s:D.zone[id].solid||[],l:D.zone[id].lamp||[],line:D.zone[id].line||[]};console.log(JSON.stringify(o))"
ids=[a if a.startswith('sz') else 'sz115-'+a for a in sys.argv[2:]]
M=json.loads(subprocess.run(['node','-e',js%(QA,json.dumps(ids))],capture_output=True,text=True).stdout)
f=ImageFont.load_default(size=10);S=12;ims=[]
for id in ids:
    z=D['zone'][id];C=[tuple(c[:2]) for c in z['cells']];x0=min(c[0] for c in C)-1;y0=min(c[1] for c in C)-1;w=max(c[0] for c in C)-x0+2;h=max(c[1] for c in C)-y0+2
    im=Image.new('RGB',(w*S,h*S+14),(20,20,24));d=ImageDraw.Draw(im);T=lambda x,y:((x-x0)*S,(y-y0)*S+14)
    for x,y in C:d.rectangle((*T(x,y),T(x+1,y+1)[0]-1,T(x+1,y+1)[1]-1),fill=(70,72,78) if (x+y)%2 else (64,66,72))
    for l in M[id]['line']:d.line([T(l[3][i],l[3][i+1]) for i in range(0,len(l[3]),2)],fill=(150,130,90),width=2)
    for b in M[id]['s']:d.rectangle((*T(b[0],b[1]),*T(b[2],b[3])),outline=(220,80,80))
    for m in M[id]['m']:
        x,y=T(m['x'],m['y']);r=m['r']*S;d.ellipse((x-r,y-r,x+r,y+r),outline={'단':(80,220,255),'기':(90,120,255)}.get(m['k'][0],(90,255,120)))
    for l in M[id]['l']:x,y=T(l[0],l[1]);d.ellipse((x-3,y-3,x+3,y+3),outline=(255,200,60))
    for p in z['rows']:
        x,y=T(p['x'],p['y']);d.rectangle((x-1,y-1,x+1,y+1),fill=(255,255,255));d.text((x+3,y-5),p['k'].replace('rg_','').replace('g_door_','D:')[:11],fill=(255,240,150) if p['wall'] else (255,255,255),font=f)
    d.text((2,1),id+' '+str((x0,y0)),fill=(255,255,255),font=f);ims.append(im)
W=sum(i.width for i in ims)+8*len(ims);H=max(i.height for i in ims);c=Image.new('RGB',(W,H));x=0
for i in ims:c.paste(i,(x,0));x+=i.width+8
c.save('/tmp/w/out/'+sys.argv[1]);print(c.size)
