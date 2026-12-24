# 검은 태양(일식): 하늘에 뜬 것이라 바닥 각도에 맞추지 않고 정면 원으로 그린다. 죽은 검은 원반 + 가늘게 새는 황금빛 테
import numpy as np,json,math
from PIL import Image,ImageDraw,ImageFilter
S=3;R=138;C=176;N=C*2;rs=np.random.RandomState(7)
im=Image.new('RGBA',(N*S,N*S),(0,0,0,0));d=ImageDraw.Draw(im)
def wisp(a,l,w,c,bend):
    P=[];Q=[];n=9
    for i in range(n+1):
        t=i/n;q=R-4+l*t;b=a+bend*t*t;h=w*(1-t)**.8/2/q;P.append((C+q*math.cos(b-h),C+q*math.sin(b-h)));Q.append((C+q*math.cos(b+h),C+q*math.sin(b+h)))
    d.polygon([(x*S,y*S) for x,y in P+Q[::-1]],fill=c)
def ln(a): return 9+15*abs(math.sin(a*1.5+.6))**3+7*abs(math.sin(a*4+1))**2   # 고르지 않은 테: 위 왼쪽·아래 오른쪽이 길다
for lay,(c,k,m) in enumerate((((96,58,22,255),1.25,150),((186,118,34,255),1.0,150),((250,196,92,255),.62,150))):
    for i in range(m): a=i/m*2*math.pi+rs.uniform(-.02,.02);wisp(a,ln(a)*k*rs.uniform(.65,1.2),rs.uniform(7,11),c,rs.uniform(-.10,.10))
d.ellipse([(C-R-2)*S,(C-R-2)*S,(C+R+2)*S,(C+R+2)*S],fill=(255,222,140,255));d.ellipse([(C-R+3)*S,(C-R+3)*S,(C+R-3)*S,(C+R-3)*S],fill=(120,70,26,255));d.ellipse([(C-R+7)*S,(C-R+7)*S,(C+R-7)*S,(C+R-7)*S],fill=(7,7,11,255))
im=im.resize((N,N),Image.LANCZOS);A=np.asarray(im).astype('f4');yy,xx=np.mgrid[0:N,0:N];q=np.hypot(xx-C,yy-C)
n=np.asarray(Image.fromarray((rs.rand(24,24)*255).astype('u1')).resize((N,N),3)).astype('f4')/255;n2=np.asarray(Image.fromarray((rs.rand(70,70)*255).astype('u1')).resize((N,N),3)).astype('f4')/255
m=np.clip((R-8-q)/3,0,1);lit=np.clip(1-np.hypot(xx-C+R*.42,yy-C+R*.46)/(R*1.15),0,1)
body=np.array((9,9,14))+(lit*.9+.35*(n*.6+n2*.4))[...,None]*np.array((20,21,30))+(np.clip((q-R*.80)/(R*.2),0,1)**2)[...,None]*np.array((44,25,8))
A[...,:3]=A[...,:3]*(1-m[...,None])+body*m[...,None]
im=Image.fromarray(np.clip(A,0,255).astype('u1'),'RGBA');b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();b=(b[0]-1,b[1]-1,b[2]+1,b[3]+1);im=im.crop(b)
o='/tmp/w/bl/fin/ra_blacksun_n';im.save(o+'.png');json.dump({'name':'ra_blacksun_n','k':2,'w':im.width,'h':im.height,'ox':C-b[0],'oy':im.height-2.0,'lo':[-1.4,-.1,0],'hi':[1.4,.1,2.8]},open(o+'.json','w'));print(im.size)
