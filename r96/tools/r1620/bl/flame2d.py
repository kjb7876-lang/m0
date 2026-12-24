# 불길 여섯 칸 그림(붓으로 그린 듯한 겹): python3 flame2d.py → fin/s5_fire<모양><칸>.png/json
import numpy as np,cv2,json,math
FIN='/tmp/w/bl/fin';K=2;U=41.64*K;SS=3;NF=6
def tile(px,py,seed,oct=3):
    """가로 px·세로 py 칸마다 되풀이되는 잡음(세로로 흘려도 이음매가 없다)"""
    r=np.random.RandomState(seed);H=[(r.rand(py*2**o,px*2**o),.5**o) for o in range(oct)]
    def f(u,v):
        s=0;w=0
        for g,a in H:
            h,k=g.shape;x=(u%1)*k;y=(v%1)*h;i,j=np.floor(x).astype(int)%k,np.floor(y).astype(int)%h;a_,b=x-np.floor(x),y-np.floor(y);a_=a_*a_*(3-2*a_);b=b*b*(3-2*b)
            s=s+a*((g[j,i]*(1-a_)+g[j,(i+1)%k]*a_)*(1-b)+(g[(j+1)%h,i]*(1-a_)+g[(j+1)%h,(i+1)%k]*a_)*b);w+=a
        return s/w
    return f
# 혀 = (밑자리, 높이, 반폭, 흔들림 위상, 휘는 쪽)
SHAPE={0:(1.45,2.05,[(-.36,1.00,.17,0.,-.10),(-.12,1.62,.23,1.3,.06),(.15,1.92,.25,2.6,-.05),(.40,1.22,.18,4.1,.12),(.02,.95,.30,5.0,0),(.55,.66,.12,.8,.10),(-.53,.60,.11,3.0,-.10)]),
       1:(1.15,1.50,[(-.26,.86,.15,.4,-.08),(0,1.38,.21,1.9,.05),(.25,.98,.16,3.3,.10),(-.02,.70,.26,4.6,0),(.40,.52,.10,2.2,.08)]),
       2:(1.05,.95,[(-.32,.60,.13,.2,-.06),(-.10,.84,.15,2.4,.05),(.14,.72,.16,3.9,-.04),(.35,.52,.12,5.2,.08),(0,.44,.30,1.1,0)])}
PAL=[(0.0,(120,26,12)),(.13,(188,48,14)),(.30,(226,88,18)),(.50,(244,136,30)),(.70,(252,190,72)),(.92,(255,226,146))]
def frame(kind,i):
    W,H,T=SHAPE[kind];w,h=int(W*34*math.sqrt(2)*K/1.0),int((H+.16)*U);w=int(W*U);X,Y=np.meshgrid((np.arange(w*SS)+.5)/SS/U-W/2,H+.02-(np.arange(h*SS)+.5)/SS/U);t=i/NF;n=tile(3,2,40+kind);n2=tile(6,3,60+kind)
    F=np.full(X.shape,-9.0);S=np.zeros_like(X);ph=2*math.pi*t
    R=max(abs(b)+w*.8 for b,_,w,_,_ in T);Y0=Y
    for j,(bx,hh,ww,p,lean) in enumerate([*T,(0,.34+.10*H if kind<3 else .17,R*.92,.7,0)]):   # 마지막은 밑을 하나로 잇는 낮고 넓은 불
        Y=Y0 if kind>2 else Y0-.13*(bx/R)**2-(.10*(X/R)**2 if j==len(T) else 0);hj=hh*(1+.09*math.sin(ph+p)+.05*math.sin(2*ph+p*2.3));s=np.clip(Y/hj,-.4,1.2);sv=np.clip(s,0,1)
        cx=bx*(1-.32*sv)+lean*sv**1.6+(.050+.03*hh)*np.sin(2*math.pi*(sv*1.15-t)+p)*sv**1.15+(n(X/W*.5+.13*j,Y/H*.9-t)-.5)*.30*sv
        half=ww*(np.sin(np.clip(sv*2.2+.80,0,math.pi/2)))*np.clip(1-sv,0,1)**.78*(1-.30*np.clip(sv-.35,0,1));half=np.where(Y<0,ww*.71*np.sqrt(np.clip(1-(Y/.085)**2,0,1)),half)
        f=(half-np.abs(X-cx))/np.maximum(ww,.05);f=np.where((s>1)|(Y<-.085),-1,f);k=.10;m=np.maximum(F,f);F=np.where(np.abs(F-f)<k,m+(k-np.abs(F-f))**2/(4*k),m);S=np.maximum(S,(1-sv)*(f>0))
    st=(n2(X/W,Y/H*1.1-t)-.5);Y=Y0;core=np.clip(F*1.05+st*.40,0,1.2)*(.40+.78*np.clip(1-np.abs(Y-.10*H)/(H*.80),0,1))
    a=np.clip((F-.010)*U*SS*.16/.9,0,1);rgb=np.zeros(X.shape+(3,),np.float32);q=np.array([p[0] for p in PAL]);c=np.array([p[1] for p in PAL],np.float32)
    # 붓 겹: 색띠의 경계를 조금만 풀어 면으로 읽히게 한다
    g=np.clip(core,0,.92);lv=np.floor(g/.115)*.115;fr=(g-lv)/.115;g=lv+.115*np.clip((fr-.5)*2.2+.5,0,1)
    for z in range(3): rgb[...,z]=np.interp(g,q,c[:,z])
    ink=np.clip(1-F*U*.24*.55,0,1)*np.clip(F*999,0,1);rgb=rgb*(1-ink[...,None]*.62)+np.array((74,16,10),np.float32)*ink[...,None]*.62
    A=a[...,None];p=cv2.resize(np.dstack([rgb*A,a*255]),(w,h),interpolation=cv2.INTER_AREA);al=np.maximum(p[...,3:]/255,1e-4);o=np.dstack([np.clip(p[...,:3]/al,0,255)[...,::-1],p[...,3:]]).astype(np.uint8);o[o[...,3]<10]=0
    return o,w/2,(H+.02)*U
def run():
    for kind in SHAPE:
        L=[frame(kind,i) for i in range(NF)];m=np.max([o[...,3] for o,_,_ in L],0);ys,xs=np.where(m>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1   # 여섯 칸을 같은 틀로 잘라 자리가 흔들리지 않게
        W,H,T=SHAPE[kind];r=max(abs(b)+w for b,_,w,_,_ in T)*.72
        for i,(o,ox,oy) in enumerate(L):
            n='s5_fire%d%s'%(kind,'abcdef'[i]);cv2.imwrite(f'{FIN}/{n}.png',o[y0:y1,x0:x1]);json.dump({'name':n,'k':K,'w':int(x1-x0),'h':int(y1-y0),'ox':round(float(ox-x0),2),'oy':round(float(oy-y0),2),'lo':[-r,-r*.5,0],'hi':[r,r*.5,H]},open(f'{FIN}/{n}.json','w'))
if __name__=='__main__': run()
