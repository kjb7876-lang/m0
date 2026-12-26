"""R2990 이펙트 시트 두 장(qa/r2400/art/lib.py 의 잡음·거리장 도구, 외부 그림 없음)과 보물함 묶기.
   purge.webp  정화 폭주 때 쓰러진 몹이 터지는 청록 결정(12칸, 192)
   bloom.webp  보물함이 열리거나 폭주가 시작될 때 솟는 금빛 먹 꽃(14칸, 256)
   chest.webp  chest.py 가 찍은 열 칸(224)
   쓰기: python3 fx.py <chest 칸 폴더> <나올 폴더>"""
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../../r2400/art'))
from lib import *
from hits import shard,drops
src,out=sys.argv[1:3]
J=('#06231f','#1c7f74','#58d8c2','#f0fff8')
def purge(i,N=12,W=192):
    u=(i+.6)/N;x,y=grid(W,W);C=Cell(W,W);R=np.random.default_rng(29);g=1-(1-min(1,u/.26))**3;br=smooth(.34,.95,u);fade=1-smooth(.62,.98,u)
    r=np.hypot(x,y*1.15);t=np.arctan2(y*1.15,x)
    # 갈라지는 핵: 찢긴 고리가 퍼지며 끊긴다
    nn=noise(3,t/TAU*3+.1*u,r*.5-u*.3,6);rr=.18+.66*(1-(1-u)**2.4);wd=.055*(1-u)**1.1+.012
    C.over(ramp(np.clip(1-np.abs(r-rr)/wd,0,1),[(0,J[1]),(.6,J[2]),(1,J[3])]),smooth(wd,wd*.25,np.abs(r-rr)+(nn-.42)*wd*2.6)*(1-smooth(.35,.8,u)))
    for j in range(13):
        a=j/13*TAU+R.uniform(-.2,.2);big=j%3==0;l=R.uniform(.62,.86) if big else R.uniform(.34,.55);w=.085 if big else .05;off=br*R.uniform(.22,.5)+.06*g
        shard(C,x,y,np.cos(a)*off,np.sin(a)*off*.92+br*br*.10,a+br*R.uniform(-.7,.7),.05+.12*g,l*g*(1-.62*br),w*(1-.55*br),J,fade,j)
    core=smooth(.26*(1-u*1.6),.02,r+(noise(6,x,y,6)-.5)*.16)*(1-smooth(.1,.4,u));C.over(ramp(core,[(0,J[2]),(1,J[3])]),core)
    drops(C,x,y,np.random.default_rng(12),16,u,J,.6,1.02,.030,3.2,.18,1.7)
    return C.grow(2.2,J[0],.8).image()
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
L=[]
for i in range(10):
    im=Image.open(f'{src}/{i}.png').convert('RGBA').resize((224,224),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255;m=im.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6));m=np.asarray(m,np.float32)/255*.85
    al=a[...,3];o=al+m*(1-al);rgb=(a[...,:3]*al[...,None]+hexc('#0a0608')*(m*(1-al))[...,None])/np.maximum(o,1e-4)[...,None];L.append(Image.fromarray((np.concatenate([rgb,o[...,None]],-1).clip(0,1)*255+.5).astype(np.uint8),'RGBA'))
sheet(L,5,out+'/chest.webp')
