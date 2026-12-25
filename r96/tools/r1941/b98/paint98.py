"""미카엘라 보스의 옷: 영웅 그림판을 그대로 바탕으로 두고, 3D 자리로 되짚어 재투성이 상아빛·마른 장미 얼룩·찢긴 밑단·가죽 띠로 다시 칠한다."""
import sys,math,numpy as np,cv2;sys.path[:0]=['/tmp/s98','/tmp/kn4']
from uvmap import *
from PIL import Image
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def ramp(l,stops):
    x=np.array([s[0] for s in stops],np.float32);c=np.array([s[1] for s in stops],np.float32);return np.stack([np.interp(l,x,c[:,k]) for k in range(3)],-1).astype(np.float32)
def hem(P,Y0,HB=.255):
    """밑단의 찢긴 선: 둘레 각마다 다른 깊이의 갈래. 돌려주는 값 > 0 이면 천이 남는다(미터)"""
    a=np.arctan2(P[...,0],-(P[...,2]+.02));s=a/np.pi*11.;i=np.floor(s).astype(int);f=s-i;R=np.random.RandomState(5).uniform(0,1,64)
    d=R[i%64];tip=np.abs(f-(.35+.3*R[(i+17)%64]))/.65;d=d**1.25*(1+.45*(R[(i+31)%64]>.72))          # 갈래 끝은 길고 사이는 깊게 팬다
    cut=(.030+.300*d)*tip**1.05+.030*np.abs(noise3(P*np.array([1,.25,1],np.float32),26.,3))+.012*np.abs(noise3(P,80.,4))
    return P[...,1]-(Y0+cut)
def lo(fn,P):
    q=fn(P[::2,::2]);return cv2.resize(q.astype(np.float32),(P.shape[1],P.shape[0]),interpolation=cv2.INTER_LINEAR)
def paint(m,im,L,sk,Y0,fold=None):
    """m = 자리 표, im = 바탕 그림, L = 면 부위, sk = {이름:자리}"""
    P=m['P'];N=m['N'];lab=L[m['id']];c=im.astype(np.float32);mx=c.max(-1);mn=c.min(-1);l=(c@np.array([.30,.59,.11],np.float32))/255;s=(mx-mn)/(mx+1e-3)
    hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);h=hsv[...,0].astype(np.float32)*2
    hairm=((lab==3)|((lab==2)&(h<32)&(s>.52)&(l<.52)));skin=(lab==2)&~hairm&(h<45)&(l>.30)&(s>.10)&(s<.62);pink=(h>285)&(h<345)&(s>.28);cyan=(h>165)&(h<225)&(s>.38)&(mx>90)
    hs=cv2.GaussianBlur(hairm.astype(np.float32),(0,0),1.2);ss=cv2.GaussianBlur((skin&~hairm).astype(np.float32),(0,0),1.2)
    # ---- 천과 갑옷: 밝기만 남겨 상아빛 띠로
    PS=P.copy();PS[...,0]=-np.abs(PS[...,0]);sy=sm(P[...,1],.90,1.0)*(P[...,2]<.03)   # 등 위쪽은 거울로 메운 자리와 이어지게 얼룩을 좌우 같게
    two=lambda fn:(lambda a,b:a*(1-sy)+b*sy)(lo(fn,P),lo(fn,PS))
    n1=two(lambda P:fbm(P,9.,11));n2=lo(lambda P:fbm(P,34.,21,3),P);n3=noise3(PS*np.array([1,.18,1],np.float32),90.,31);y=P[...,1]
    l0=l;l=np.where((lab!=0)&(lab!=2)&(lab!=3),np.clip((l-.52)*1.35+.49,0,1),l).astype(np.float32);w=ramp(np.clip(l*1.02+.020*n3*(l>.3),0,1),[(0,(20,17,18)),(.10,(34,29,30)),(.22,(56,48,47)),(.38,(96,85,79)),(.56,(146,133,121)),(.74,(190,177,161)),(.90,(220,208,191)),(1,(236,226,210))])
    grime=np.clip(.55*sm(n1,.02,.55)+.65*sm(.62-y+.10*n1,0,.42)+.35*sm(.30-y+.05*n2,0,.2),0,1)*(l>.24)          # 아래로 갈수록 재와 흙
    w=w*(1-grime[...,None]*np.array([.34,.40,.44],np.float32))
    rose=np.clip(sm(two(lambda P:fbm(P*np.array([1,.55,1],np.float32),7.,51,4))+.38*sm(.85-y,0,.5),.42,.74),0,1)*(lab==0)*(l>.3)*.55;w=w*(1-rose[...,None])+w*np.array([.86,.58,.56],np.float32)*rose[...,None]      # 마른 장미 얼룩
    # 가는 긁힘과 해진 올
    scr=sm(np.abs(noise3(P*np.array([1.,2.6,1.],np.float32),46.,61)),.0,.045);w*=(1-.15*(1-scr)*(l>.4)*(lab!=0)*sm(n1,-.05,.35))[...,None]
    if fold is not None:   # 주름 골은 짙은 숯빛, 등은 밝다. 자락은 위아래 세 겹이고 겹마다 해진 끝 아래에 그늘이 진다
        co9=(lab==0);k9=np.clip((1.0-y)/.22,0,1)*co9;f9=fold(P);g9=sm(-f9,-.35,.85)*k9;w*=(1+k9*.10*sm(f9,.4,1.)+.06*n3*k9)[...,None];w=w*(1-.80*g9[...,None])+np.array([36,28,30],np.float32)*(.80*g9)[...,None]
        for yt,sd in ((.735,3.),(.545,5.)):
            Q=P.copy();Q[...,0]=P[...,0]*math.cos(sd)-(P[...,2]+.02)*math.sin(sd);Q[...,2]=P[...,0]*math.sin(sd)+(P[...,2]+.02)*math.cos(sd)-.02;e=hem(Q,yt-.13);e=(e-(y-(yt-.13)))*.55+(y-(yt-.13));u9=(sm(-e,-.001,.004)*sm(.085+e,0,.085)*co9)[...,None];r9=(np.exp(-((e-.006)/.0045)**2)*co9)[...,None];w=w*(1-.66*u9);w=w*(1-.42*r9)+np.array([196,182,164],np.float32)*.42*r9
    w*=np.where(lab==0,.84,.80)[...,None]
    # ---- 분홍: 표식은 빛바랜 장미, 허리 병은 옅게 빛나는 분홍
    vial=(lab==4)|(lab==9);pk=cv2.GaussianBlur((pink&~vial&(lab!=2)).astype(np.float32),(0,0),1.)[...,None];pk=pk*(1-.85*sm(n2,-.05,.22))[...,None];w=w*(1-pk)+(np.array([158,118,142],np.float32)*(.62+.55*l[...,None]))*pk      # 붉은 십자로 읽히지 않게 바랜 연보라 분홍, 닳아 끊긴 자국
    vk=cv2.GaussianBlur((pink&vial).astype(np.float32),(0,0),1.)[...,None];w=w*(1-vk)+np.clip(np.array([236,150,170],np.float32)*(.62+.55*l[...,None]),0,255)*vk
    cy=cv2.GaussianBlur(cyan.astype(np.float32),(0,0),1.2)[...,None];w=w*(1-cy)+np.array([44,38,42],np.float32)*(.7+.6*l[...,None])*cy
    # ---- 가죽 띠: 위팔 셋, 아래팔 하나, 허벅지 둘, 정강이 하나
    def band(a,b,ts,hw,r,col=(48,37,35)):
        nonlocal w
        A=np.array(sk[a],np.float32);D=np.array(sk[b],np.float32)-A;Ln=float(np.linalg.norm(D));D/=Ln;q=P-A;t=(q@D);d=np.linalg.norm(q-t[...,None]*D,axis=-1);ok=(d<r)&(lab!=0)&(lab!=2)&(lab!=3)&~vial
        for tt in ts:
            e=np.abs(t-tt*Ln)+.0016*n2;k=(sm(hw+.0015-e,0,.0025)*ok)[...,None];rim=(sm(e,hw-.004,hw-.001)*ok)[...,None];st=(np.abs(np.sin(np.arctan2(q@np.cross(D,[0,0,1.]),q@np.cross(np.cross(D,[0,0,1.]),D))*26))>.86);bc=np.array(col,np.float32)*(.80+.55*l[...,None]+.25*n2[...,None]);bc=bc*(1-.45*rim)+rim*(e>hw-.0022)[...,None]*np.array([96,78,68],np.float32)*.5;bc=np.where((st&(np.abs(e-hw*.55)<.0016))[...,None],np.array([150,132,112],np.float32),bc);sh=(sm(hw+.010-e,0,.010)*ok)[...,None]*(1-k);w=w*(1-.38*sh);w=w*(1-k)+np.clip(bc,0,255)*k
    for k in 'LR':
        band('arm'+k,'fore'+k,(.42,.64,.86),.0115,.085);band('fore'+k,'hand'+k,(.22,.40),.0085,.075);band('th'+k,'si'+k,(.38,.52),.0125,.125);band('si'+k,'ft'+k,(.42,.58),.0100,.085)
    # ---- 머리카락: 재 섞인 갈색, 살: 핏기 없는 얼굴
    hl=np.clip(l*1.55,0,1);hr=ramp(hl,[(0,(22,15,15)),(.25,(56,38,35)),(.5,(98,70,62)),(.75,(142,108,95)),(1,(188,154,136))]);g=l[...,None]*255;sk_=c*.80+g*.20;sk_=sk_*np.array([.965,.95,.955],np.float32)
    hs=hs[...,None];ss=ss[...,None];w=w*(1-ss)+sk_*ss;w=w*(1-hs)+hr*hs
    other=((lab==2)&~hairm&~skin)[...,None];w=np.where(other,c*.92+g*.02,w)
    # ---- 밑단: 찢긴 자리는 비우고, 둘레는 어둡게 그을린 올
    a=np.full(P.shape[:2],255,np.uint8);co=lab==0;e=hem(P,Y0);low=co&(y<Y0+.30);k=(sm(.075-e,0,.075)*low)[...,None];w=w*(1-k*np.array([.62,.68,.68],np.float32));fr=(np.abs(e-.0035)<.0022)&low;w=np.where(fr[...,None],w*.6+np.array([168,154,140],np.float32)*.4,w);a[low&(e<0)]=0
    # ---- 고른 잿빛: 2D 처럼 흰 외투는 조금 가라앉히고 검은 안쪽은 조금 들어 올린다(살·머리·약병은 그대로)
    L9=w.mean(-1);q=sm(L9,28,140);k9=(1.32-.45*q)*L9+6*(1-q);keep=np.clip(np.maximum(hs[...,0],ss[...,0])+(vial|(lab==2)),0,1)[...,None];w=w*(keep+(1-keep)*(k9/np.maximum(L9,1))[...,None])
    return np.clip(w,0,255).astype(np.uint8),a
