"""주사기 한 자루: 콘셉트 그림(1024)의 비스듬한 주사기를 축 방향으로 펴서, 손에 가렸던 자리를 같은 놋쇠 결로 잇고 네 겹으로 나눈다.
syb 몸통(빈 유리·앞 고리·바늘) < plg 밀대(고리 손잡이·자루·밀판) < liq 약물 < col 뒤쪽 굵은 고리. 밀대를 밀면 밀판이 약물을 바늘 쪽으로 눌러 줄인다.
칸: x = s + SX, y = t + SY (s 축을 따라 바늘 쪽 +, t 축에서 아래 +). s=0 은 뒤 고리의 뒷면"""
from paths24 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from piece import *
J0=np.array([428.,465.]);SL=.478;U0=np.array([1,SL])/np.hypot(1,SL);N0=np.array([-U0[1],U0[0]]);SX,SY=230,90;W,H=720,180;TH=1.5   # TH: 바늘 굵기(멀리서 끊겨 보이지 않게)
C_=([-400,-125,-100,-40,0,50,120,200,270,300,458,500],[16,15,7.5,4,-1.5,-2,-4.5,-1,3.5,5,25,30])   # 그림에서 살짝 휜 축
def rect(a):
    y,x=np.mgrid[0:H,0:W].astype(np.float32);s=x-SX;t=(y-SY)/np.interp(s,[262,300,458],[1.,TH,TH*1.12])+np.interp(s,*C_);X=J0[0]+s*U0[0]+t*N0[0];Y=J0[1]+s*U0[1]+t*N0[1];p=a.copy();p[...,:3]*=p[...,3:]/255
    r=cv2.remap(p,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderValue=(0,0,0,0));r[...,:3]/=np.maximum(r[...,3:]/255,1e-3);return np.clip(r,0,255)
def P9(L):   # (s,t: 펴기 전 칸) → 펴진 칸
    return [(s+SX,t-float(np.interp(s,*C_))+SY) for s,t in L]
def mk(L):return poly(P9(L),(H,W))>.5
def layers():
    r=rect(np.asarray(Image.open(ART9+'/concept.png').convert('RGBA')).astype(np.float32));O={};rs=np.random.RandomState(3);c=lambda s:int(round(s+SX))
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);ss=xx-SX;tt=yy-SY
    ringR=[(57,-43),(48,-35),(42.5,-20),(40.5,0),(41.5,20),(46.5,31),(51,35)];ringF=[(196,-39),(190.5,-20),(187.5,0),(188.5,20),(193,35)]
    # --- 뒤 고리
    col=mk([(8,-38.5),(18,-34),(23,-39),(29,-46.5),(38,-49),(50,-46.5)]+ringR+[(47,41),(38,45.5),(28,44),(22,38.5),(14,37.5),(5,33),(-5,15),(-7,-5),(-3,-25)])
    O['col']=(r.copy(),col)
    # --- 유리와 약물
    gl=mk([(52,-41),(120,-39.5),(196,-37.5)]+ringF[1:]+[(120,32),(56,32)]+ringR[::-1][1:-1]);L=r.copy();O['liq']=(L,gl)
    # --- 몸통: 빈 유리 + 앞 고리 + 가려진 목 + 바늘
    b=r.copy();g=b[...,:3].mean(-1,keepdims=True);g9=cv2.GaussianBlur(g[...,0],(0,0),1.)[...,None];e=np.clip((g9-70)/120,0,1);v=np.array([44,43,38],np.float32)*(.55+.45*np.clip(1-(tt/40)**2,0,1))[...,None]+e*np.array([120,122,112],np.float32)+np.array([5,9,3],np.float32);b[...,:3]=np.where(gl[...,None],v,b[...,:3])
    f0,f1=190,211
    for s in range(f1,263):   # 손가락에 가렸던 앞 목: 앞 고리 결을 되접어 잇는다
        q=f0+(s-f0)%(f1-f0);b[:,c(s)]=r[:,c(q)]*(np.array([.90,.90,.90,1.]) if s>216 else 1.)
    neck=(ss>=f1)&(ss<262)&(np.abs(tt)<np.interp(ss,[f1,220,226,246,250,262],[36,34,31,31,27,21]));front=mk(ringF+[(200,38),(211,36),(211,-37),(204,-41)]);base=mk([(258,-16),(270,-17),(276,-16.5),(287,-11),(292,-6.5),(299,-5),(301,-1.5),(380,12.5),(458,25),(458,26),(380,20),(301,12),(296,15),(285,18),(276,24),(268,21),(258,20.5)])
    nd=(ss>=258)&(b[...,3]>110)&(np.abs(tt)<np.interp(ss,[258,263,266,272],[21,21.5,25,40]));O['syb']=(b,gl|front|neck|nd)
    # --- 밀대: 고리 손잡이 + 목 + 자루(늘임) + 밀판
    p=r.copy();a=[-106,-93];sh=np.stack([r[:,c(a[0]+(k%(2*(a[1]-a[0])) if k%(2*(a[1]-a[0]))<=a[1]-a[0] else 2*(a[1]-a[0])-k%(2*(a[1]-a[0]))))] for k in range(400)],1)
    sh=cv2.GaussianBlur(sh,(0,0),sigmaX=3.2,sigmaY=.4);nz=cv2.GaussianBlur(rs.rand(H,400).astype(np.float32),(0,0),sigmaX=9,sigmaY=1.2);nz=(nz-nz.mean())/nz.std();sh[...,:3]*=(1+.03*nz)[...,None]
    s0=-93;n=int(66-s0);x0=c(s0);p[:,x0:x0+n]=sh[:,:n];rod=(ss>=s0-14)&(ss<66)&(np.abs(tt+0.2)<14.6);al=sh[:,:1,3];p[...,3]=np.where(rod,255,p[...,3])
    bd=np.zeros((H,W),bool)
    for s in range(-88,-66):   # 가운데 굵은 테: 손에 가린 오른쪽 반은 왼쪽 반을 뒤집어 잇는다
        q=s if s<=-77 else s-11;m=np.abs(tt[:,0])<np.interp(s,[-88,-84,-78,-70,-66],[21,26,28,26,21]);m&=r[:,c(q),3]>150;p[m,c(s)]=r[m,c(q)];p[m,c(s),3]=255;bd[:,c(s)]=m
    band=bd
    k=np.interp(tt[:,0],[-31,31],[-37,35]);src=np.stack([cv2.remap(r[:,c(q)][:,None].astype(np.float32),np.zeros((H,1),np.float32),(k+SY)[:,None].astype(np.float32),cv2.INTER_LINEAR) for q in np.linspace(191,209,20)],1)[:,:,0]
    disc=(ss>=52)&(ss<72)&(np.abs(tt)<np.interp(ss,[52,55,68,72],[29,32,32,29]));xs=c(52);p[:,xs:xs+20,:3]=np.where(disc[:,xs:xs+20,None],src[...,:3]*np.array([.86,.82,.80]),p[:,xs:xs+20,:3]);p[disc,3]=255
    ring=(ss<-104)&(r[...,3]>120)&(tt>-52)&(tt<52)&~((ss>-122)&(np.abs(tt)>27))
    hand=mk([(-150,-75),(-100,-75),(-80,-10),(-104,-24),(-130,-34)]);ring&=~hand
    O['plg']=(p,ring|rod|band|disc);return O
PR=dict(syb=dict(R=34,D=.035),plg=dict(R=16,D=.02),liq=dict(R=36,D=.03),col=dict(R=40,D=.04))
def pieces():
    o={}
    for n,(a,m) in layers().items():
        a=a.copy();a[...,3]=np.where(m,255,0);p=make(a,m,PX=400.,name=n+'_Y',q=0,open=0,grow=1.7 if n!='liq' else .8,ink=.6 if n!='liq' else .3,**PR[n]);o[n+'_Y']=p
    return o
if __name__=='__main__':
    D=pieces();sheet([(n,p) for n,p in D.items()],OUT9+'/y.jpg',z=2.2,W=1500)
    def comp(d):   # 밀대를 d 칸 민 모습
        o=np.zeros((H,W,3),np.float32)+np.array([96,112,140]);q=[('syb_Y',0),('plg_Y',d),('liq_Y',None),('col_Y',0)]
        for n,k in q:
            p=D[n];im=p['im'];x,y=p['x0'],p['y0']
            if k is None:
                w=im.shape[1];f=(188-(72+d))/(188-42);w2=int(w*f);im=cv2.resize(im,(max(2,w2),im.shape[0]),interpolation=cv2.INTER_AREA);x=x+w-im.shape[1]
            else:x=x+k
            h,w=im.shape[:2];A=im[...,3:]/255;x=max(0,x);o[y:y+h,x:x+w]=o[y:y+h,x:x+w]*(1-A[:,:W-x])+im[:,:W-x,:3]*A[:,:W-x]
        return o
    Image.fromarray(np.clip(np.vstack([comp(0),comp(45),comp(95)]),0,255).astype(np.uint8)).resize((1440,1080),3).save(OUT9+'/y2.jpg',quality=92)
