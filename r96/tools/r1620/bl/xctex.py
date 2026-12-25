# 등굣길 교문 너머 새벽 하늘과 비탈길 그림
import numpy as np,cv2
W,H=560,500;r=np.random.RandomState(4);y=np.linspace(0,1,H)[:,None,None];st=[(0,(104,122,158)),(.35,(150,152,172)),(.62,(214,178,160)),(.80,(240,204,158)),(1,(238,206,164))]
a=np.stack([np.interp(y[:,0,0],[s[0] for s in st],[s[1][c] for s in st]) for c in range(3)],-1)[:,None,:].repeat(W,1).astype('f4')
def blob(mask,col,al): global a; a=a*(1-mask[...,None]*al)+np.array(col,'f4')*mask[...,None]*al
for k in range(16):
    m=np.zeros((H,W),'f4');cy=r.uniform(.08,.60)*H;cx=r.uniform(0,W);[cv2.ellipse(m,(int(cx+r.uniform(-90,90)),int(cy+r.uniform(-9,9))),(int(r.uniform(40,110)),int(r.uniform(4,12))),r.uniform(-4,4),0,360,1,-1,cv2.LINE_AA) for _ in range(4)];m=cv2.GaussianBlur(m,(0,0),5);blob(m,(250,222,196) if cy>.32*H else (184,178,190),.34)
def poly(P,c): global a; m=np.zeros((H,W),'f4');cv2.fillPoly(m,[np.int32([(x*W,y_*H) for x,y_ in P])],1,cv2.LINE_AA);blob(m,c,1)
poly([(0,.74),(.12,.70),(.3,.735),(.5,.69),(.72,.73),(.88,.68),(1,.71),(1,1),(0,1)],(126,122,138));x=0
while x<1:
    w=r.uniform(.05,.10);h=r.uniform(.03,.10)
    if not .40<x+w/2<.62: poly([(x,.86),(x,.80-h),(x+w/2,.775-h),(x+w,.80-h),(x+w,.86)],(96,92,106)); poly([(x+w*.35,.82-h*.4),(x+w*.6,.82-h*.4),(x+w*.6,.85-h*.4),(x+w*.35,.85-h*.4)],(236,196,132)) if r.rand()<.5 else None
    x+=w*1.02
poly([(0,.83),(.40,.80),(.62,.80),(1,.83),(1,1),(0,1)],(92,92,88));poly([(.10,1),(.90,1),(.585,.755),(.545,.700),(.515,.700),(.49,.755)],(196,180,160));[poly([(.49+.012*0-q*.004,.985-q*.075),(.515+q*.002,.985-q*.075),(.518,.955-q*.072),(.500,.955-q*.072)],(236,226,206)) for q in range(3)]
for x,s in((.13,1),(.86,1.1)):
    poly([(x-.010*s,1),(x+.010*s,1),(x+.006,.55),(x-.006,.55)],(62,54,54))
    for _ in range(80): u=r.normal(0,.05)*s;v=r.normal(0,.045)*s;m=np.zeros((H,W),'f4');cv2.ellipse(m,(int((x+u)*W),int((.56+v)*H)),(9,6),r.uniform(0,180),0,360,1,-1,cv2.LINE_AA);blob(m,((150,118,58),(184,146,72),(116,92,54))[r.randint(3)],.9)
a*=1+.035*cv2.GaussianBlur(r.randn(H,W).astype('f4'),(0,0),2)[...,None]*3
cv2.imwrite('/tmp/w/tex_ra/xcdawn.png',np.clip(a,0,255).astype('u1')[...,::-1])
