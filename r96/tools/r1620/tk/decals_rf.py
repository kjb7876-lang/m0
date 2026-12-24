import math
# R-06 바닥 깔개: 흩어진 활자, 이름표 조각, 물감 깔개 천, 창빛
from decals_rg import *
from PIL import ImageDraw,ImageFilter
import sys;sys.path.insert(0,'/tmp/w/bl')
GL={'가':[((.08,.92),(.50,.92),(.16,.30)),((.76,1.0),(.76,.05)),((.76,.55),(.96,.55))],'너':[((.12,.95),(.12,.35),(.56,.40)),((.84,1.0),(.84,.05)),((.60,.66),(.84,.66))],'때':[((.10,.90),(.10,.25),(.44,.25)),((.10,.90),(.44,.90)),((.66,1.0),(.66,.05)),((.88,1.0),(.88,.05)),((.66,.55),(.88,.55))],
 '문':[((.20,.98),(.80,.98),(.80,.62),(.20,.62),(.20,.98)),((.04,.48),(.96,.48)),((.50,.48),(.50,.28)),((.20,.28),(.20,.02),(.84,.02))],'에':[((.26,.80),(.10,.55),(.26,.30),(.42,.55),(.26,.80)),((.44,.55),(.62,.55)),((.62,1.0),(.62,.05)),((.86,1.0),(.86,.05))],'은':[((.50,.98),(.26,.80),(.50,.62),(.74,.80),(.50,.98)),((.04,.46),(.96,.46)),((.22,.30),(.22,.02),(.84,.02))],'다':[((.52,.88),(.10,.88),(.10,.30),(.56,.34)),((.78,1.0),(.78,.05)),((.78,.55),(.97,.55))]}
def types(W=5,H=3.4,n=34,seed=4,name='types',turn=0):
    """핏방울이 굳은 활자: 붉은 자국이 검은 글자로 바뀌어 간다"""
    S=3;k=K*S;im=Image.new('L',(int(W*k),int(H*k)),0);bl=Image.new('L',im.size,0);d=ImageDraw.Draw(im);b=ImageDraw.Draw(bl);r=np.random.RandomState(seed);P=[]
    while len(P)<n:
        t=r.rand();x=.5+t*(W-1)+r.normal(0,.12);y=H*.5+math.sin(t*5.0)*H*.24+r.normal(0,.20+.30*t)
        if .35<x<W-.35 and .35<y<H-.35 and all(math.hypot(x-a,y-c)>.34 for a,c,_ in P): P.append((x,y,t))
    for i,(x,y,t) in enumerate(P):
        if t<.30: q=.05+.08*r.rand();b.ellipse(((x-q)*k,(y-q*.9)*k,(x+q)*k,(y+q*.9)*k),fill=255);continue
        s=.15+.25*r.rand()**1.5;a=r.uniform(-1.7,1.7);g=list(GL.values())[r.randint(len(GL))]
        for L in g:
            p=[((x+(u-.5)*s*math.cos(a)+(v-.5)*s*math.sin(a))*k,(y+(u-.5)*s*math.sin(a)-(v-.5)*s*math.cos(a))*k) for u,v in L];d.line(p,fill=255,width=int(.040*k),joint='curve')
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(1.5)).resize((int(W*K),int(H*K)),1)).astype('f4')/255;q=np.asarray(bl.filter(ImageFilter.GaussianBlur(2)).resize((int(W*K),int(H*K)),1)).astype('f4')/255
    rgb=np.zeros(m.shape+(3,));rgb[...]=(20,17,20);rgb+=(q*(1-m))[...,None]*np.array((165,6,2));al=np.maximum(m*.82,q*.78);rgb,al=(np.rot90(rgb,turn),np.rot90(al,turn)) if turn else (rgb,al);save(rgb.copy(),al.copy(),name)
def strips(W=5.4,H=3.6,n=30,seed=9,name='strips'):
    """떨어진 종이 조각과 이름표: 마지막 칸이 비었다"""
    S=3;k=K*S;im=Image.new('RGBA',(int(W*k),int(H*k)),(0,0,0,0));r=np.random.RandomState(seed);P=[]
    for i in range(n*6):
        if len(P)>=n:break
        x,y=r.uniform(.4,W-.4),r.uniform(.35,H-.35)
        if any(math.hypot(x-a,y-b)<.46 for a,b in P) or ((x-W/2)/(W/2))**2+((y-H/2)/(H/2))**2>.92: continue
        P.append((x,y));tag=len(P)%4==0;w,h=(.44,.17) if tag else (r.uniform(.14,.40),r.uniform(.10,.20));a=r.uniform(-1.2,1.2);R=lambda u,v:((x+u*math.cos(a)-v*math.sin(a))*k,(y+u*math.sin(a)+v*math.cos(a))*k)
        j=lambda:r.uniform(-.03,.03) if not tag else 0;Q=[(-w/2+j(),-h/2+j()),(w/2+j(),-h/2+j()),(w/2+j(),h/2+j()),(-w/2+j(),h/2+j())]
        sh=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(sh).polygon([(p[0]+.022*k,p[1]+.030*k) for p in (R(*q) for q in Q)],fill=(10,8,10,120));im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)));d=ImageDraw.Draw(im);c=int(r.uniform(176,212));d.polygon([R(*q) for q in Q],fill=(c,c-6,c-24,255))
        if tag:
            for u in(-w/6,w/6): d.line([R(u,-h/2),R(u,h/2)],fill=(112,30,26,255),width=int(.022*k))
            d.line([R(*q) for q in Q+Q[:1]],fill=(112,30,26,255),width=int(.022*k))
            for u0 in(-w/3,0):
                for L in list(GL.values())[r.randint(len(GL))]: d.line([R(u0+(p-.5)*.10,-(q-.5)*.11) for p,q in L],fill=(34,30,34,255),width=int(.020*k))
        elif w>.24:
            for v in(-.03,.03): d.line([R(-w*.34,v),R(w*.30,v)],fill=(120,112,104,255),width=int(.024*k))
    o=np.asarray(im.resize((int(W*K),int(H*K)),1)).astype('f4');save(o[...,:3],o[...,3]/255*.94,name)
def dropcloth(W=9,H=5.4):
    """물감 받이 광목: 접었던 자국이 남은 네모난 천. 가장자리 박음질, 말린 귀퉁이, 여섯 빛깔 방울 몇 점"""
    w,h=int(W*K),int(H*K);y,x=np.mgrid[0:h,0:w].astype('f4')/K;f=noise(w,h,26,8)
    # 네모난 천: 변은 아주 조금만 굽고, 한 귀퉁이는 접혀 넘어갔다
    e0=.22+.045*np.sin(x*1.1+.6);e1=.24+.04*np.sin(x*.9+2.0);s0=.24+.045*np.sin(y*1.3+.4);s1=.22+.05*np.sin(y*1.2+2.4)
    d=np.minimum(np.minimum(y-e0,H-e1-y),np.minimum(x-s0,W-s1-x));fold=(W-x)+(H-y)*1.0-1.42;d=np.minimum(d,fold*.7071);al=np.clip(d/.035,0,1)
    L=1+(f-.5)*.05
    for c in(W/3,2*W/3): u=x-c-.02*np.sin(y*3);L+=-.13*np.exp(-(u/.030)**2)+.075*np.exp(-((u-.075)/.055)**2)          # 접은 자국: 그늘과 그 옆의 볕
    for c in(H/2,): u=y-c-.02*np.sin(x*2);L+=-.13*np.exp(-(u/.030)**2)+.075*np.exp(-((u-.075)/.055)**2)
    for (ax,ay,bx,by,q) in((.6,1.2,2.5,1.9,.05),(3.6,3.9,5.4,4.5,.06),(6.6,.9,8.2,1.7,.05),(4.0,1.0,5.3,.7,.04),(.9,4.3,2.2,3.6,.05)):      # 몇 줄뿐인 구김
        l=math.hypot(bx-ax,by-ay);t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l**2,0,1);v=((x-ax)*(by-ay)-(y-ay)*(bx-ax))/l;z=np.sin(np.pi*t);L+=z*(-.10*np.exp(-(v/q)**2)+.07*np.exp(-((v-q*1.7)/q)**2))
    L-=.10*np.exp(-((d-.10)/.014)**2);rgb=np.array((150,142,125))*L[...,None]                                              # 박음질 줄
    # 접혀 넘어온 귀퉁이(안쪽 면): 조금 어둡고, 접힌 모서리에 그늘
    g=np.clip((1.0-np.abs(fold*.7071-.36)/.36)*9,0,1)*(np.abs((W-x)-(H-y))<np.clip(1.42-.0-fold,.0,1.42)*.92);rgb=rgb*(1-g[...,None])+np.array((118,111,98))*(1+(f-.5)*.05)[...,None]*g[...,None]
    r=np.random.RandomState(12);S=3;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));dr=ImageDraw.Draw(im);C=[(214,150,40),(176,48,40),(56,96,176),(200,170,92),(56,138,100),(124,72,150)]
    for i in range(34):
        cx,cy=(r.normal(3.2,1.1),r.normal(1.9,.8)) if i%3 else (r.normal(6.1,1.2),r.normal(3.4,.7));q=.022+.055*r.rand()**2;c=C[i%6]
        if not(.6<cx<W-1.2 and .6<cy<H-.9):continue
        dr.ellipse(((cx-q)*K*S,(cy-q)*K*S,(cx+q)*K*S,(cy+q)*K*S),fill=c+(235,))
        if i%5==0: a=r.uniform(0,6.28);dr.line([(cx*K*S,cy*K*S),((cx+.24*math.cos(a))*K*S,(cy+.24*math.sin(a))*K*S)],fill=c+(235,),width=int(.024*K*S))
    o=np.asarray(im.resize((w,h),1)).astype('f4');a=o[...,3:]/255;rgb=rgb*(1-a)+o[...,:3]*a;save(rgb,al*.96,'dropcloth')
def winlight(W=4,H=5.2):
    """북창으로 든 밤빛: 창살 그림자가 진 엷은 빛 칸"""
    S=2;im=Image.new('L',(int(W*K*S),int(H*K*S)),0);d=ImageDraw.Draw(im);k=K*S;sh=.26
    for i in range(3):
        for j in range(4):
            x0=.55+i*.86;y0=.35+j*1.12;p=[(x0,y0),(x0+.74,y0),(x0+.74,y0+.98),(x0,y0+.98)];d.polygon([((x+(y-.35)*sh*.30)*k,y*k) for x,y in p],fill=255)
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(9)).resize((int(W*K),int(H*K)),1)).astype('f4')/255;y=np.mgrid[0:m.shape[0],0:m.shape[1]][0]/m.shape[0];rgb=np.zeros(m.shape+(3,));rgb[...]=(168,190,214);save(rgb,m*(.34*(1-y*.62)),'winlight')

def gardenpaths(k=36):
    """R-07-10 정원 오솔길 여섯: 밟혀 드러난 흙과 띄엄띄엄 놓인 납작한 돌. 구역 좌표 (5,20)~(47,51)"""
    X0,Y0,X1,Y1=5,20,47,51;w,h=int((X1-X0)*k),int((Y1-Y0)*k);sys.path.insert(0,'/tmp/w/sets');from setkit import cr
    sx,sy=25.0,29.5;G=[('n',13.0,21.2),('n',37.0,21.2),('w',6.6,27.0),('w',6.6,37.0),('w',6.6,47.0),('n',44.2,38.2)];y,x=np.mgrid[0:h,0:w].astype('f4')/k;x+=X0;y+=Y0
    D=np.full((h,w),9.,'f4');P=[]
    for sd,gx,gy in G:
        px,py=(gx,gy+1.4) if sd=='n' else (gx+1.4,gy);ex=sx+(-3.2 if gx<sx else 3.0);ey=sy+(-1.2 if gy<sy-4 else 1.4 if gy<34 else 3.2);mid=((px+ex)/2+(.8 if sd=='n' else 0),(py+ey)/2+(1.1 if sd=='w' else .6));p=cr([(px,py),mid,(ex,ey)],11);P.append(p)
        for (ax,ay),(bx,by) in zip(p,p[1:]):
            L=(bx-ax)**2+(by-ay)**2;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L,0,1);D=np.minimum(D,np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay)))
    n=noise(w,h,60,3);f=noise(w,h,14,6);g=noise(w,h,6,9);W=.62+.34*(n-.5)+.22*(f-.5);a=np.clip((W-D)/.30+.35*(g-.5),0,1)*(D<1.2);rgb=np.zeros((h,w,3));rgb[...]=(104,86,64);rgb*=(.82+.22*f+.20*g)[...,None]
    S=2;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.RandomState(5);q=k*S
    for p in P:
        s=0;nx=.7;i=0
        for (ax,ay),(bx,by) in zip(p,p[1:]):
            L=math.hypot(bx-ax,by-ay)
            while s+L>nx:
                t=(nx-s)/L;cx=ax+(bx-ax)*t+r.normal(0,.06)+(.13 if i%2 else -.13)*(by-ay)/L;cy=ay+(by-ay)*t+r.normal(0,.06)-(.13 if i%2 else -.13)*(bx-ax)/L;R=r.uniform(.25,.34);A=np.sort(r.uniform(0,6.283,9))
                o=[((cx+R*math.cos(u)*1.12*v-X0)*q,(cy+R*math.sin(u)*.92*v-Y0)*q) for u,v in zip(np.linspace(0,6.283,10)[:-1]+r.uniform(-.16,.16,9),r.uniform(.88,1.08,9))];c=int(r.uniform(112,138))
                d.polygon([(u+.05*q,v+.06*q) for u,v in o],fill=(38,32,26,200));d.polygon(o,fill=(c,c,c-8,255));m=[(cx-X0)*q,(cy-Y0)*q];d.polygon([(m[0]+(u-m[0])*.80-.02*q,m[1]+(v-m[1])*.80-.03*q) for u,v in o],fill=(c+13,c+13,c+3,255));nx+=r.uniform(.82,1.02);i+=1
            s+=L
    o=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)).resize((w,h),1)).astype('f4');b=o[...,3:]/255;st=o[...,:3]*(.90+.18*g)[...,None];al=a*.74;out=al*(1-b[...,0])+b[...,0]*.96;c=(rgb*(al*(1-b[...,0]))[...,None]+st*(b[...,0]*.96)[...,None])/np.maximum(out,1e-3)[...,None];save(c,out,'gardenpaths')
types2=lambda:types(4.2,4.8,40,11,'types2')
strips2=lambda:strips(6.4,3.0,24,21,'strips2')
strips3=lambda:strips(3.6,4.6,22,33,'strips3')
if __name__=='__main__': [globals()[n]() for n in (sys.argv[1:] or ('types','types2','strips','strips2','strips3','dropcloth','winlight','gardenpaths'))]
