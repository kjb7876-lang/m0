"""소환진 검은기둥의 불·불티·연기·재: 모두 이 보스 원화에서 뜬 낱장이다. 꼭대기 불길은 au3, 손끝에서 솟는 불은 as3 의 불꽃 그림, 튀는 돌은 id0 의 용암 금 조각, 연기는 ad5, 밑동 더미는 id0. 움직임은 게임의 불 셰이더가 만든다."""
from paths28 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import numpy as np,cv2,math
from PIL import Image
from scipy.ndimage import gaussian_filter,label,binary_fill_holes
A={}
def art(n):
    if n not in A:A[n]=np.asarray(Image.open(ART9+f'/{n}.png').convert('RGBA')).astype(np.float32)
    return A[n]
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
def poly(P,x0,y0,x1,y1,soft=1.,ss=4):
    m=np.zeros(((y1-y0)*ss,(x1-x0)*ss),np.uint8);cv2.fillPoly(m,[np.round((np.array(P,float)-[x0,y0])*ss).astype(np.int32)],255);m=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).astype(np.float32)/255;return gaussian_filter(m,soft) if soft else m
def lav(k):
    """용암 줄의 색 차례: 붉은빛 → 붉은 주황 → 주황 → 노랑. 옅게 겹쳐도 살구빛으로 뜨지 않게 푸른 기를 뺀다"""
    s=np.array([0,.22,.45,.70,1.]);C=np.array([[204,26,8],[240,50,10],[255,92,14],[255,148,22],[255,212,60.]]);return np.stack([np.interp(k,s,C[:,i]) for i in range(3)],-1)
def flame(n,P,up=1.5,drop=(),k0=(38,214),tip=.26,base=.06,lift=0.,wide=0.,pad=0.):
    """원화의 불꽃 한 덩어리. 불빛인 점만 골라 구멍(튀는 돌)을 메우고, 붓질의 밝고 어두움은 그대로 둔 채 색만 용암 줄의 차례로 다시 칠한다"""
    P=np.array(P,float);x0,y0=np.maximum(np.floor(P.min(0)).astype(int)-3,0);x1,y1=np.ceil(P.max(0)).astype(int)+4;im=art(n)[y0:y1,x0:x1].copy();r,g,b=im[...,0],im[...,1],im[...,2];pm=poly(P,x0,y0,x1,y1,0.)>.5
    for D in drop:pm&=~(poly(D,x0,y0,x1,y1,0.)>.5)
    E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k));m=(sm(30,70,r-b)*sm(86,140,r)*sm(-12,8,r-g)>.45)&pm;m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,E(7));m=binary_fill_holes(m);m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,E(3));L,_=label(m);z=np.bincount(L.ravel());m=L==1+np.argmax(z[1:])
    on=(r>g+6)&(r>110)&m;w=on.astype(np.float32);K=np.where(on,g,0.)
    for s in(1.2,2.5,5.,9.,20.):q=gaussian_filter(np.where(on,g,0.),s)/np.maximum(gaussian_filter(w,s),1e-4);K=np.where((~on)&(K==0)&(gaussian_filter(w,s)>.12),q,K)
    K=cv2.medianBlur(K.astype(np.float32),3);a=cv2.resize(gaussian_filter(m.astype(np.float32),1.1),None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC);a=sm(.36,.62,gaussian_filter(a,.5*up));K=cv2.resize(K,None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC);K=K+.6*(K-cv2.GaussianBlur(K,(0,0),up));k=np.clip((K-k0[0])/(k0[1]-k0[0]),0,1)+lift
    if wide:      # 뿌리를 넓힌다: 분화구에서 좁게 솟던 불길을 꼭대기 바위 폭만큼 벌린다
        H,W=a.shape;t=1-np.linspace(0,1,H);q=1+wide*(1-sm(0,.44,t));c=(a*np.arange(W)[None]).sum(1)/np.maximum(a.sum(1),1e-3);c=np.where(a.sum(1)>1,c,np.nan);i=np.arange(H);c=np.interp(i,i[np.isfinite(c)],c[np.isfinite(c)]);c=gaussian_filter(c,H*.05);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);mx=(c[:,None]+(xx-c[:,None])/q[:,None]).astype(np.float32);a=np.clip(cv2.remap(a.astype(np.float32),mx,yy,cv2.INTER_CUBIC),0,1);k=cv2.remap(k.astype(np.float32),mx,yy,cv2.INTER_CUBIC)
    y=np.linspace(0,1,a.shape[0])[:,None];e=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);k=k*(1-tip*(1-y)**1.3)-.14*(1-sm(0,3.5*up,e));im=np.dstack([lav(np.clip(k,0,1)),a*sm(0,base,1-y)*255]).astype(np.float32)
    if pad:      # 게임의 불은 낱장 좌우 13% 를 세로로 흐려 지운다. 불길이 거기 닿으면 옆이 칼로 자른 듯 보이므로 빈 자리를 둔다
        q=round(im.shape[1]*pad);im=np.pad(im,((0,0),(q,q),(0,0)),mode='edge');im[:,:q,3]=0;im[:,-q:,3]=0
    return dict(im=im)
CROWN=[(256,100),(258,88),(272,84),(282,100),(290,112),(296,92),(302,84),(312,88),(318,72),(322,48),(330,26),(334,8),(340,0),(356,0),(350,18),(342,34),(346,56),(350,58),(350,42),(356,22),(368,12),(380,12),(384,20),(374,34),(366,48),(366,62),(378,78),(392,86),(410,74),(426,62),(432,66),(424,82),(420,100),(406,124),(388,134),(378,150),(370,170),(362,196),(330,196),(324,178),(306,168),(292,160),(280,146),(274,124),(262,116)]
CROWNX=[[(254,82),(276,82),(284,100),(300,110),(292,124),(280,112),(262,100)]]      # 불길에서 떨어져 나온 노란 불티 둘
BURST=[(196,99),(204,58),(214,56),(222,74),(232,82),(246,62),(244,30),(258,24),(276,8),(286,20),(292,54),(300,42),(306,12),(318,10),(332,36),(338,42),(352,36),(362,70),(374,72),(374,84),(364,100),(352,124),(336,134),(322,152),(312,172),(302,190),(276,190),(268,172),(258,158),(250,138),(236,130),(224,140),(212,124)]
BURSTX=[[(226,10),(262,10),(262,64),(226,66)],[(346,30),(360,30),(360,66),(346,66)],[(196,50),(222,50),(214,72),(196,76)]]
def flake(w,h,P,seed):
    """불티 한 점: 뾰족한 붓자국. 가운데가 노랗고 둘레로 갈수록 붉다"""
    s=8;m=np.zeros((h*s,w*s),np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*[w*s,h*s]).astype(np.int32)],255);e=cv2.distanceTransform(m,cv2.DIST_L2,5);e=e/max(e.max(),1);a=cv2.resize(gaussian_filter(m/255.,2.2*s/4).astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);k=cv2.resize(e.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);k=gaussian_filter(k,.8);k/=max(k.max(),1e-3);r=np.random.RandomState(seed);n=gaussian_filter(r.rand(h,w),2.);n=(n-n.mean())/n.std()*.06;return dict(im=np.dstack([lav(np.clip(.30+.78*k+n,0,1)),np.clip(a*1.25,0,1)*255]).astype(np.float32))
SMK=[(165,577),(154,552),(152,527),(163,512),(176,500),(162,488),(140,481),(119,470),(124,455),(140,441),(163,438),(172,421),(184,424),(183,441),(166,456),(166,470),(190,478),(203,488),(206,506),(200,520),(182,524),(181,545),(184,560),(181,577)]
def smoke():
    x0,y0,x1,y1=108,410,216,584;im=art('ad5')[y0:y1,x0:x1];a=im[...,3]/255*poly(SMK,x0,y0,x1,y1,5.);l=gaussian_filter(im[...,:3].mean(-1),2.);c=np.clip(64+(l-70)*.30,48,112)[...,None]*np.array([1.03,.96,.95]);return dict(im=np.dstack([c,np.clip(gaussian_filter(a,1.6)*1.1,0,1)*255]))
def mound():
    """재가 된 밑동 더미: 앞 원화의 더미를 잿빛으로"""
    x0,y0,x1,y1=60,826,790,992;im=art('id0')[y0:y1,x0:x1];c=im[...,:3];l=c@np.array([.3,.59,.11],np.float32);top=[(60,926),(96,908),(150,892),(196,868),(232,858),(300,852),(352,842),(410,850),(470,842),(520,856),(590,864),(640,872),(690,890),(752,908),(790,926),(790,992),(60,992)];a=im[...,3]/255*poly(top,x0,y0,x1,y1,4.);g=np.clip(20+l*.92,0,170);k=np.array([1.0,.965,.95]);o=g[...,None]*k;return dict(im=np.dstack([o,a*255]))
RUB=[(306,985),(300,962),(318,940),(330,925),(356,918),(372,900),(392,908),(410,892),(432,905),(452,898),(470,912),(500,906),(520,926),(548,934),(566,952),(572,984)]
def rubble():
    """긁혀 솟은 돌무더기: 더미 앞줄의 돌과 뼈, 밑에서 붉은빛"""
    x0,y0,x1,y1=296,886,580,988;im=art('id0')[y0:y1,x0:x1];c=im[...,:3].copy();a=im[...,3]/255*poly(RUB,x0,y0,x1,y1,1.2);yy,xx=np.mgrid[0:y1-y0,0:x1-x0].astype(np.float32);k=np.exp(-((xx-142)/84.)**2)*sm(.95,.30,yy/(y1-y0));l=c.mean(-1,keepdims=True);v=np.clip((c[...,2:3]-c[...,1:2]-3)/10,0,1);c=c*(1-v)+l*.8*v;c=c*1.08+k[...,None]*np.array([70,20,6.])*np.clip(c.mean(-1,keepdims=True)/70.,.15,1.4);return dict(im=np.dstack([np.clip(c,0,255),a*255]))
# 튀는 돌: id0 의 용암 금을 물고 떨어져 나온 조각. (다각형, 높이 m). 한쪽 면이 벌겋게 달아 있어 어두운 기둥 앞에서도, 밝은 바닥 위에서도 돌로 읽힌다
CHIPS=dict(ch0=([(401,226),(417,207),(440,203),(447,223),(436,250),(428,269),(407,262),(396,247)],.165),ch1=([(424,541),(431,509),(449,503),(472,519),(466,548),(449,571),(436,563)],.135),ch2=([(405,697),(421,667),(451,660),(463,679),(447,702),(420,712)],.115),
 ch3=([(424,398),(433,371),(454,355),(470,366),(463,391),(443,412)],.135),ch4=([(389,452),(401,427),(423,436),(417,460),(400,470)],.090))
def chips():
    o={}
    for n,(P,h) in CHIPS.items():
        P=np.array(P,float);x0,y0=np.floor(P.min(0)).astype(int)-2;x1,y1=np.ceil(P.max(0)).astype(int)+3;c=art('id0')[y0:y1,x0:x1,:3];m=poly(P,x0,y0,x1,y1,.4);u=1.5;c=cv2.resize(c.astype(np.float32),None,fx=u,fy=u,interpolation=cv2.INTER_CUBIC);c=c+.5*(c-cv2.GaussianBlur(c,(0,0),1.4));m=cv2.resize(m.astype(np.float32),None,fx=u,fy=u,interpolation=cv2.INTER_CUBIC);e=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);q=sm(30,95,c[...,0]-c[...,2]);l=c@np.array([.30,.59,.11],np.float32)
        hot=lav(np.clip(.22+(c[...,1]-28)/150.,0,1));c=np.clip(l*1.45+8,0,190)[...,None]*np.array([1.03,.985,.96])*(1-q[...,None])+hot*q[...,None];k=(sm(0,2.8*u,e)*(1-q)+sm(0,1.3*u,e)*q)[...,None];c=c*k+np.array([15,13,14.])*(1-k);o[n]=(np.clip(c,0,255),sm(.35,.65,m),h)
    return o
def pieces():
    o=dict(fa=flame('au3',CROWN,1.5,CROWNX,wide=1.25,pad=.19),bu=flame('as3',BURST,1.35,BURSTX,tip=.12,lift=.04,pad=.17));o['bk']=rubble()
    o['sp0']=flake(18,42,[(.50,.0),(.72,.22),(.92,.52),(.80,.80),(.50,1.),(.24,.86),(.10,.58),(.30,.26)],3);o['sp1']=flake(18,30,[(.62,.10),(.86,.34),(.74,.62),(.46,.88),(.22,.66),(.30,.32)],8);o['sm']=smoke();o['md']=mound();return o
if __name__=='__main__':
    o=pieces();w=1500;O=Image.new('RGB',(w,900),(74,70,78));x=y=sh=0;Q={**o,**{n:dict(im=np.dstack([c,m*255])) for n,(c,m,h) in chips().items()}}
    for n,p in Q.items():
        im=Image.fromarray(np.clip(p['im'],0,255).astype(np.uint8))
        if im.width<80:im=im.resize((im.width*3,im.height*3))
        if x+im.width>w:x=0;y+=sh+8;sh=0
        O.paste(im,(x,y),im);x+=im.width+12;sh=max(sh,im.height);print(n,p['im'].shape)
    O.crop((0,0,w,y+sh+4)).save(OUT9+'/q3.jpg',quality=90)
