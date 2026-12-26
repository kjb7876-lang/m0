"""R2990 이펙트 시트 석 장(qa/r2400/art/lib.py 의 잡음·거리장 도구, 외부 그림 없음)과 보물함 묶기.
   purge.webp  정화 폭주 때 쓰러진 몹이 터지는 청록 결정(12칸, 192)
   bloom.webp  보물함이 열리거나 폭주가 시작될 때 솟는 금빛 먹 꽃(14칸, 256)
   gift.webp   함에서 나와 영웅에게 날아드는 보석(세 줄 × 여덟 칸, 96)
   chest.webp  chest.py 가 찍은 열 칸(224)
   쓰기: python3 fx.py <chest 칸 폴더, 함은 그대로 두려면 -> <나올 폴더>"""
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../../r2400/art'))
from lib import *
from hits import shard,drops
src,out=sys.argv[1:3]
J=('#06231f','#1c7f74','#58d8c2','#f0fff8')
T=('#02302b','#06a08c','#2fe8cc','#c9fff3')
def purge(i,N=12,W=192):
    # 심사 뒤 다시: 처음 네 칸(0.2초)은 진한 청록 불길 덩어리와 큰 결정, 뒤로는 회색으로 옅어지지 않고 청록인 채 작아진다
    u=(i+.6)/N;x,y=grid(W,W);C=Cell(W,W);R=np.random.default_rng(29);g=1-(1-min(1,u/.17))**3;br=smooth(.30,.95,u);fade=1-smooth(.84,1.,u)
    r=np.hypot(x,y*1.1);t=np.arctan2(y*1.1,x);nn=noise(3,t/TAU*3+.1*u,r*.5-u*.3,6);n2=noise(8,x*.8,y*.8-u*.35,6)
    # 청록 불길: 가장자리가 찢긴 덩어리가 커지며 속부터 비어 간다
    R0=.72*g+.10*br;edge=R0*(.74+.62*(nn-.5)+.20*np.cos(t*7+1.3));hole=.86*smooth(.12,.55,u);m=smooth(.05,-.05,r-edge)*smooth(-.10,.06,r-hole*(.8+.5*(n2-.5)))*(1-smooth(.46,.70,u))
    C.over(ramp(np.clip(.98-r/np.maximum(edge,.05)*.72+(n2-.5)*.5,0,1),[(0,T[0]),(.30,T[1]),(.66,T[2]),(1,T[3])]),m*.94)
    # 찢긴 고리
    rr=.20+.68*(1-(1-u)**2.4);wd=.075*(1-u)**1.1+.012
    C.over(ramp(np.clip(1-np.abs(r-rr)/wd,0,1),[(0,T[1]),(.6,T[2]),(1,T[3])]),smooth(wd,wd*.25,np.abs(r-rr)+(nn-.42)*wd*2.6)*(1-smooth(.5,.9,u)))
    for j in range(13):
        a=j/13*TAU+R.uniform(-.2,.2);big=j%3==0;l=R.uniform(.70,.92) if big else R.uniform(.38,.60);w=.105 if big else .062;off=br*R.uniform(.22,.46)+.06*g
        shard(C,x,y,np.cos(a)*off,np.sin(a)*off*.92+br*br*.10,a+br*R.uniform(-.7,.7),l0:=(.05+.12*g)*(1-.7*br),max(l0+.05,l*g*(1-.74*br)),w*(1-.62*br),T,fade,j)
    core=smooth(.30*(1-u*1.8),.02,r+(noise(6,x,y,6)-.5)*.16)*(1-smooth(.10,.32,u));C.over(ramp(core,[(0,T[2]),(1,T[3])]),core)
    drops(C,x,y,np.random.default_rng(12),18,u,T,.6,1.02,.036,3.2,.18,1.7)
    return C.grow(2.2,T[0],.85).image()
# 함에서 튀어나와 영웅에게 날아드는 보석: 도는 팔면체. 줄마다 금(영웅 강화)·청록(정화 코어)·붉은 자개(성유물)
G3=(('#3a1a05','#b06a16','#f4bd4c','#fff4cf'),('#03302b','#0b9583','#45e6cc','#e4fff8'),('#3a0610','#a3182c','#f06a5e','#ffe9dc'))
def gem(k,i,N=8,W=96,S=5):
    from PIL import ImageDraw
    pal=[hexc(q) for q in G3[k]];n=W*S;im=Image.new('RGBA',(n,n));d=ImageDraw.Draw(im);a=(i+.35)/N*np.pi/2*1.0;ti=.32
    V=[np.array(v,float) for v in ((0,1.12,0),(0,-1.12,0))]+[np.array((np.cos(a+q*np.pi/2)*.66,0,np.sin(a+q*np.pi/2)*.66)) for q in range(4)]
    X=np.array([[1,0,0],[0,np.cos(ti),-np.sin(ti)],[0,np.sin(ti),np.cos(ti)]]);V=[X@v for v in V];P=[(n/2+v[0]*n*.36,n/2-v[1]*n*.36) for v in V];F=[]
    for q in range(4):
        for top in (0,1):
            f=(top,2+q,2+(q+1)%4);A,B,D=(V[z] for z in f);nr=np.cross(B-A,D-A);nr/=np.linalg.norm(nr);c=(A+B+D)/3;nr=nr if nr@c>0 else -nr;F.append((c[2],f,nr))
    L=np.array((-.45,.72,.53))
    for z,f,nr in sorted(F,key=lambda q:q[0]):
        if nr[2]<=0:continue
        v=float(np.clip(.30+.72*max(0,nr@L),0,1));c=ramp(np.array([[v]]),[(0,G3[k][0]),(.36,G3[k][1]),(.70,G3[k][2]),(1,G3[k][3])])[0,0];d.polygon([P[z] for z in f],fill=tuple(int(q*255) for q in c)+(255,))
    for z,f,nr in F:
        if nr[2]>0:d.line([P[f[0]],P[f[1]],P[f[2]],P[f[0]]],fill=tuple(int(q*255) for q in pal[3])+(210,),width=int(S*1.1))
    im=im.resize((W,W),Image.LANCZOS);al=im.getchannel('A');o=al.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7));gl=al.filter(ImageFilter.GaussianBlur(5))
    out=Image.new('RGBA',(W,W),tuple(int(q*255) for q in pal[2])+(0,));out.putalpha(gl.point(lambda q:int(q*.42)));e=Image.new('RGBA',(W,W),tuple(int(q*255) for q in pal[0])+(0,));e.putalpha(o);return Image.alpha_composite(Image.alpha_composite(out,e),im)
A=('#1b0d05','#9a5a12','#f0b84a','#fff6d8')
def bloom(i,N=14,W=256):
    u=(i+.6)/N;x,y=grid(W,W,cy=.74);C=Cell(W,W);R=np.random.default_rng(71);g=1-(1-min(1,u/.34))**3;fade=1-smooth(.62,1.,u)
    # 피안화처럼 휘어 솟는 금빛 꽃잎(밑은 굵고 끝은 말린다)
    for j in range(15):
        a=-np.pi/2+(j-7)/7*1.42+R.uniform(-.07,.07);L=(R.uniform(.92,1.12) if j%2 else R.uniform(.68,.88))*g;k=np.linspace(0,1,15);curl=(1 if a>-np.pi/2 else -1)*(.55+.9*smooth(.2,1.,u))
        th=a+curl*k**2.2;px=np.cumsum(np.cos(th))/15*L;py=np.cumsum(np.sin(th))/15*L+.22*smooth(.45,1,u)*k**2;tail=smooth(.40,1.0,u)
        S=[(px[q],py[q],px[q+1],py[q+1],max(.15,1-.78*k[q])) for q in range(14) if k[q]>=tail*.92]
        if not S:continue
        d=dist_segs(x,y,S);w=.034*(1-.45*u);C.over(ramp(np.clip(1.05-d/w,0,1),[(0,A[1]),(.45,A[2]),(1,A[3])]),smooth(w*1.05,w*.55,d)*fade)
    b=smooth(.42*g*(1-.8*smooth(.2,.7,u)),.02,np.hypot(x,y*1.9)+(noise(8,x*.7,y*.7-u*.3,6)-.5)*.22);C.over(ramp(b,[(0,A[2]),(1,A[3])]),b*(1-smooth(.18,.6,u)))
    drops(C,x,y+.12,np.random.default_rng(5),26,u,A,.5,.98,.026,3.2,.10,1.5)
    return C.grow(2.0,A[0],.72).image()
sheet([purge(i) for i in range(12)],4,out+'/purge.webp');sheet([bloom(i) for i in range(14)],5,out+'/bloom.webp',86)
sheet([gem(k,i) for k in range(3) for i in range(8)],8,out+'/gift.webp')
if src=='-':sys.exit()  # 보물함 칸은 그대로 둘 때
L=[]
for i in range(10):
    im=Image.open(f'{src}/{i}.png').convert('RGBA').resize((224,224),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255;m=im.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6));m=np.asarray(m,np.float32)/255*.85
    al=a[...,3];o=al+m*(1-al);rgb=(a[...,:3]*al[...,None]+hexc('#0a0608')*(m*(1-al))[...,None])/np.maximum(o,1e-4)[...,None];L.append(Image.fromarray((np.concatenate([rgb,o[...,None]],-1).clip(0,1)*255+.5).astype(np.uint8),'RGBA'))
sheet(L,5,out+'/chest.webp')
