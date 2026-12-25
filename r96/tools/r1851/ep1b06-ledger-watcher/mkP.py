"""장부에서 뜯겨 나온 낱장(PG.png). 색과 결은 원화의 책장(F·S)에서 재고, 줄과 글씨는 먹빛으로 그린다. 세 가지: 펼친 장, 말린 장, 비스듬한 장"""
import sys;sys.path[:0]=['/tmp/b2/25']
from poly import *
from piece import curve,dense
rs=np.random.RandomState(7);f=load('/tmp/b2/25/art/F.png');n,l=label(f,layers('F'));pg=(l==n.index('bkL'))&(f[...,:3].mean(-1)>150);c=f[pg][:,:3];print('책장 빛깔',np.percentile(c,[10,50,90],axis=0).round())
lo,md,hi=np.percentile(c,[8,50,92],axis=0)
SS=4
def page(W,H,bend,curl,seed,torn=True):
    """W×H 칸 낱장. bend 세로로 휜 정도, curl 끝이 말린 정도 → RGBA"""
    rs=np.random.RandomState(seed);w,h=W*SS,H*SS;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);u=xx/w;v=yy/h
    g=np.zeros((h,w),np.float32)
    for s,k in((3,.30),(11,.5),(40,.7)):q=cv2.GaussianBlur(rs.randn(h,w).astype(np.float32),(0,0),s);g+=k*q/q.std()
    fib=cv2.GaussianBlur(rs.randn(h,w).astype(np.float32),(0,0),sigmaX=26,sigmaY=1.6);g+=.55*fib/fib.std();t=np.clip(.62+.13*g-.30*np.maximum(np.abs(u-.5)*2,np.abs(v-.5)*2)**5,0,1)[...,None];im=np.where(t<.5,lo+(md-lo)*t*2,md+(hi-md)*(t-.5)*2)
    ink=np.zeros((h,w),np.uint8);L=lambda a,b,r,k=255:cv2.line(ink,(int(a[0]*w),int(a[1]*h)),(int(b[0]*w),int(b[1]*h)),k,max(1,int(r*SS)),cv2.LINE_AA)
    L((.24,.06),(.24,.95),1.0,170);L((.74,.06),(.74,.95),1.0,170);L((.06,.13),(.94,.13),1.5,220)      # 장부의 칸
    for i in range(9):
        y=.21+.083*i;x=.28
        while x<.70:
            d=rs.uniform(.035,.085);P=np.array([[x+d*j/6,y+rs.uniform(-.012,.010)] for j in range(7)]);cv2.polylines(ink,[np.int32(P*[w,h])],False,235,max(1,int(1.55*SS)),cv2.LINE_AA);x+=d+rs.uniform(.014,.03)
        for a,b in((.09,.20),(.78,.91)):
            P=np.array([[a+(b-a)*j/4*rs.uniform(.92,1.),y+rs.uniform(-.013,.011)] for j in range(5)]);cv2.polylines(ink,[np.int32(P*[w,h])],False,225,max(1,int(1.5*SS)),cv2.LINE_AA)
    k=(cv2.GaussianBlur(ink,(0,0),1.1).astype(np.float32)/255)[...,None]*.86;im=im*(1-k)+np.array([44,30,24])*k
    m=np.zeros((h,w),np.float32);n_=26;E=[]
    for a,b,q in(((.03,.03),(.97,.03),.010),((.97,.03),(.97,.97),.016),((.97,.97),(.03,.97),.040 if torn else .012),((.03,.97),(.03,.03),.010)):
        for i in range(n_):t_=i/n_;E.append((a[0]+(b[0]-a[0])*t_+rs.uniform(-q,q)*.8,a[1]+(b[1]-a[1])*t_+rs.uniform(-q,q)))
    m=poly(np.array(E)*[w,h],(h,w));A=m
    d=edt(m>.5);rim=np.clip(1-d/(2.3*SS),0,1)[...,None];im=im*(1-.80*rim)+np.array([26,18,16])*.80*rim
    sh=1-.42*np.clip((u-.5)*bend*2.2,-.55,1)[...,None]-.18*np.sin(v*np.pi*1.2)[...,None]*abs(bend);im=im*sh      # 휜 면의 그늘
    o=np.dstack([im,A*255]);P=int(.45*max(w,h));O=np.zeros((h+2*P,w+2*P,4),np.float32);O[P:P+h,P:P+w]=o;pm=np.dstack([O[...,:3]*O[...,3:]/255,O[...,3:]]);Y,X=np.mgrid[0:O.shape[0],0:O.shape[1]].astype(np.float32);U=(X-P)/w;V=(Y-P)/h
    X2=X-bend*.30*w*np.sin(np.clip(V,0,1)*np.pi);Y2=Y-curl*.34*h*(np.clip(U,0,1)-.5)**2*4+curl*.10*h      # 휘고 말린다
    r=cv2.remap(pm,X2,Y2,cv2.INTER_LINEAR);r=cv2.resize(r,(r.shape[1]//SS,r.shape[0]//SS),interpolation=cv2.INTER_AREA);a=r[...,3:]/255;r[...,:3]=np.where(a>.02,r[...,:3]/np.maximum(a,.02),0);return np.clip(r,0,255)
im=np.zeros((1024,1024,4),np.uint8);B=[]
for (W,H,b,c_,s),(x,y) in zip([(118,152,.28,.34,3),(118,152,-.42,-.5,5),(66,152,.55,.62,9),(118,152,.05,.10,11)],[(20,20),(280,20),(540,20),(740,20)]):
    q=page(W,H,b,c_,s);al=q[...,3]>20;ys,xs=np.where(al);q=q[ys.min():ys.max()+1,xs.min():xs.max()+1];im[y:y+q.shape[0],x:x+q.shape[1]]=q.astype(np.uint8);B.append((x,y,x+q.shape[1],y+q.shape[0]))
Image.fromarray(im).save('/tmp/b2/25/art/PG.png');print(B)
