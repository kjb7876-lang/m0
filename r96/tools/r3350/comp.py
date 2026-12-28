# slashfx 시트 여러 장을 '실제 크기' 기준으로 겹쳐 12칸 한 줄로 만든다. 층: 폴더:불투명도 배율:칸 목록 빼기
import sys,json,math,os,numpy as np
from PIL import Image
out,half,R=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);layers=[l.split(':') for l in sys.argv[4:]]
TIP=os.environ.get('TIP','').split(',');C=256;M=4.0;cx,cy=128,196  # 한 칸 4m, 부채 가운데 자리
acc=None;n=12
sheet=np.zeros((C,C*n,4))
yy,xx=np.mgrid[0:C,0:C];ang=np.degrees(np.arctan2(cy-yy,xx-cx));rad=np.hypot(xx-cx,yy-cy)*M/C;K=(rad-R)/(half*M/C);SM=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
def tip(end):
    lim=-1.15+1.5*(np.clip((end+58-ang)/58,0,1))**1.6
    return SM(lim-.10,lim+.12,K)*SM(end-4,end+10,ang)
ENDS=[62,40,34,33,33,33,33,33,33,33,33,33]
for d,boost,picks in layers:
    im=Image.open(d+'/flipbook.png').convert('RGBA');j=json.load(open(d+'/flipbook.json'));S=j['cell'][0];col=j['columns'];s=(C/M)/(S/j['metres'][0]);px,py=j['player'][0]*S,j['player'][1]*S
    for k,i in enumerate(int(x) for x in picks.split(',')):
        if i<0: continue
        c=im.crop(((i%col)*S,(i//col)*S,(i%col)*S+S,(i//col)*S+S));a=np.asarray(c).astype(float)/255;p=np.dstack([a[...,:3]*a[...,3:],a[...,3]])
        q=np.dstack([np.asarray(Image.fromarray(p[...,h].astype('float32')).transform((C,C),Image.AFFINE,(1/s,0,px-cx/s,0,1/s,py-cy/s),Image.BICUBIC)) for h in range(4)]).clip(0,1)
        al=np.minimum(1,q[...,3]*float(boost));f=al/np.maximum(q[...,3],1e-4);q=np.dstack([q[...,:3]*f[...,None],al])
        if d in TIP: q=q*tip(ENDS[k])[...,None]
        b=sheet[:,k*C:(k+1)*C];sheet[:,k*C:(k+1)*C]=q+b*(1-q[...,3:])
yy,xx=np.mgrid[0:C,0:C];ang=np.degrees(np.arctan2(cy-yy,xx-cx));rad=np.hypot(xx-cx,yy-cy)*M/C
sm=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
k=(rad-R)/(half*M/C);w=.22+.78*np.minimum(sm(172,118,ang),sm(4,58,ang));k=k/w;m=sm(170,150,ang)*sm(6,34,ang+k*8)*sm(1.0,.82,np.abs(k))  # 두 끝과 띠 가장자리를 붓끝처럼 가늘게
sheet*=np.tile(m,(1,n))[...,None]
rgb=sheet[...,:3]/np.maximum(sheet[...,3:],1e-4);o=Image.fromarray((np.dstack([rgb.clip(0,1),sheet[...,3].clip(0,1)])*255+.5).astype('uint8'),'RGBA');o.save(out+'.png');o.save(out+'.webp',quality=90,method=6)
r=R*C/M;line=[[round(cx+r*math.cos(math.radians(a)),1),round(cy-r*math.sin(math.radians(a)),1)] for a in range(168,11,-6)]
json.dump({'cells':n,'cell':C,'half':half,'line':line,'webp':os.path.getsize(out+'.webp'),'png':os.path.getsize(out+'.png'),'gpu':C*C*n*4},open(out+'.json','w'))
