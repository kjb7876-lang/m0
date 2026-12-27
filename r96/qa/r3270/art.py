"""R3270 페르소나 기본 공격·적중 시트. 외부 그림 없이 거리장과 잡음으로만 그린다(도구 r2400/art/lib.py).
사용자 2026-12-27 "조금더 간지나고 깔끔하게 … 반월에 뭔까 고챙이같은거 튀어나와서 번잡스러움"
 → 붉은 현·가면 조각을 모두 빼고, 날이 선 초승달 하나(핏빛 날 + 마른 붓 결의 먹빛 배)만 남긴다. 휘두름은 굵고 크게, 적중은 몸을 가르는 가는 날로 서로 다르게.
 python3 art.py <출력 폴더> [미리보기 폴더]"""
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','r2400','art'))
import numpy as np
from PIL import Image
from lib import TAU,smooth,noise,grid,hexc,ramp,Cell
EDGE=[(0,'#ffdcc9'),(.05,'#ffa488'),(.12,'#f04a35'),(.26,'#b3201b'),(.46,'#4d0c10'),(.7,'#16060a'),(1,'#0b0306')]
def blade(x,y,cx,R,A,wd,head,tail,seed,skew=.12,brush=1.):
    """초승달 하나. (cx,0) 이 배의 바깥 끝, +x 가 벤 쪽. head = 그은 만큼(0~1), tail = 꼬리부터 스러진 만큼(0~1).
    돌려주는 값 = 덮는 정도, 날에서 안쪽으로 들어온 정도(0 날 ~ 1 등)"""
    X=x-cx+R; r=np.hypot(X,y); s=np.arctan2(y,X)/A*.5+.5; k=np.clip(s,0,1); bell=np.clip(np.sin(np.pi*np.clip(k**(1+skew),0,1)),0,1)
    w=np.maximum(wd*bell**.85,1e-4); d=R-r; q=d/w                                   # d>0 안쪽
    n=noise(seed,k*.35,r*1.1,7,oct=3); body=smooth(-.012,.006,d)*smooth(1.,.45+.25*n,q)   # 바깥 날은 칼같이, 등은 부드럽게 풀린다
    inside=(s>0)&(s<1); run=smooth(head+.01,head-.34,k); gone=smooth(tail-.02,tail+.26,k+(n-.5)*.22) if tail>0 else 1.
    # 마른 붓: 배 쪽과 꼬리에서 결을 따라 먹이 갈라진다. 윤곽 안에서 옅어지기만 하므로 가닥이 밖으로 나오지 않는다
    st=noise(seed+5,k*.9,q*3.4,6,oct=3); dry=np.clip(smooth(.3,.95,q)*.85+smooth(.6,.12,bell)*.55*smooth(.12,.5,q),0,1)*brush
    return body*inside*run*gone*smooth(0,.05,bell)*(1-dry*smooth(.42,.66,st)),np.clip(q+smooth(.06,.3,q)*(st-.45)*.62*brush,0,1),k
def hit(i,N=12,W=192):
    """가는 날이 .1초 동안 몸을 비스듬히 가르고(가운데), 그다음 벤 쪽으로 빠지며 스러진다"""
    u=i/(N-1); x,y=grid(W,W,ss=3); C=Cell(W,W,3); c,s=np.cos(-.5),np.sin(-.5); X,Y=x*c+y*s,-x*s+y*c
    head=[.6,1.34][min(i,1)]; out=0 if i<3 else 1-(1-(i-2)/(N-3))**2.4; cx=.1+.4*out; tail=0 if i<4 else smooth(.24,1.,u)*1.12; f=1-smooth(.72,1.,u); thin=1-.6*smooth(.2,.9,u)
    m,q,k=blade(X,Y,cx,1.25,.74,.15*thin,head,tail,317,brush=.8); C.over(ramp(q,EDGE),m*f)
    return C.grow(.8,'#12050a',.5,1.).image()
def swing(i,N=10,W=256):
    """손끝에서 나와 앞으로 미끄러지며 커지는 큰 초승달. 칸의 왼쪽 가운데가 영웅"""
    u=i/(N-1); x,y=grid(W,W,ss=2); C=Cell(W,W,2); go=1-(1-min(1,u*1.15))**2.6; cx=-.46+1.26*go; R=.46+.46*go; A=1.12-.12*go; head=[.7,1.12][min(i,1)]; tail=0 if i<4 else smooth(.36,1.,u)*1.1; f=1-smooth(.62,1.,u); thin=1-.6*smooth(.2,.95,u)
    # 지나온 자리의 옅은 먹 바람. 가닥이 서지 않게 결을 굵게 하고, 날이 스러지기 전에 먼저 걷힌다
    r=np.hypot(x-cx+R,y); a=np.abs(np.arctan2(y,x-cx+R)); d=R-r; L=.55*go; v=noise(337,x*.14-u*.3,y*.5,6,oct=2); w=smooth(L,0.,d)*smooth(-.0,.08,d)*smooth(A*.8,A*.25,a)*smooth(.3,.8,v)*(x-cx+R>0)*(1-smooth(.3,.62,u)); C.over(ramp(np.clip(1-d/max(L,.05),0,1),[(0,'#16060a'),(1,'#5a1012')]),w*f*.36)
    m,q,k=blade(x,y,cx,R,A,(.17+.17*go)*thin,head,tail,347); n=noise(349,k*.5,q*.5,8,oct=3); C.over(ramp(np.clip(q*(1.+.25*(n-.5)),0,1),EDGE),m*f)
    return C.grow(.8,'#12050a',.5,1.).image()
def clear(im,i,W=192):
    """R2400 과 같은 약속: .1초까지는 다 보이고 .16초부터 몸 자리(가운데)는 .4 로 옅어진다"""
    k=[0,0,0,.5,.85][i] if i<5 else 1.; a=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:W,0:W]; r=np.hypot(x-W/2+.5,y-W/2+.5)/(W/2); a[...,3]*=1-k*.6*smooth(.74,.51,r); return Image.fromarray((a+.5).clip(0,255).astype(np.uint8),'RGBA')
def pack(c,cols,p):
    w,h=c[0].size; S=Image.new('RGBA',(w*cols,h*-(-len(c)//cols)))
    for i,m in enumerate(c): S.paste(m,(w*(i%cols),h*(i//cols)))
    S.save(p,quality=90,method=6,alpha_quality=95); return S
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); A=pack([clear(hit(i),i) for i in range(12)],6,out+'/hit-persona.webp'); B=pack([swing(i) for i in range(10)],5,out+'/swing-persona.webp')
    for n,S in (('hit',A),('swing',B)):
        print(n,S.size,os.path.getsize(f'{out}/{n}-persona.webp'))
        if len(sys.argv)>2:
            T=Image.new('RGB',(S.width,S.height*2))
            for j,bg in enumerate(((72,112,82),(38,32,40))): b=Image.new('RGBA',S.size,(*bg,255)); b.alpha_composite(S); T.paste(b.convert('RGB'),(0,S.height*j))
            T.save(f'{sys.argv[2]}/{n}.jpg',quality=92)
