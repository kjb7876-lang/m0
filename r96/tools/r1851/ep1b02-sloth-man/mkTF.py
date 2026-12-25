"""앞왕좌 그림 TF: F 에서 남자를 빼고(등받이 누빔·뿌리로 채움) 왼쪽 팔걸이는 FR 의 온전한 것으로 잇는다. 흰 바탕이 남은 점은 원화 결로 지운다."""
import sys;sys.path[:0]=['/tmp/b2/18','/tmp/pup','/tmp/b2/lib']
from mkT import *
import poly as Y
def specks(a,lo=168,name=''):
    """배경 빼기에서 남은 밝고 채도 없는 작은 점 → 둘레 결로 메운다"""
    s=np.clip(a[...,:3],0,255).astype(np.uint8);hsv=cv2.cvtColor(s,cv2.COLOR_RGB2HSV);L=s.astype(np.float32)@np.array([.3,.59,.11],np.float32);m=(L>lo)&(hsv[...,1]<62)&(a[...,3]>30);l,n=cc(m,np.ones((3,3)));z=np.bincount(l.ravel());k=np.zeros(m.shape,bool)
    for i in range(1,n+1):
        if 5<=z[i]<=700:
            ys,xs=np.where(l==i)
            k|=l==i
    if not k.any():return a
    k=cv2.dilate(k.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0;r=cv2.inpaint(s,k.astype(np.uint8),5,cv2.INPAINT_TELEA);o=a.copy();e=cv2.GaussianBlur(k.astype(np.float32),(0,0),1.2)[...,None];o[...,:3]=o[...,:3]*(1-e)+r*e*.92;print(name,'흰 점',int(k.sum()));return o
if __name__=='__main__':
    for v in('F','FA','FR','SA','SR','SW'):
        a=load(A+v+'.png');b=specks(a,name=v)
        # 얼굴·손의 밝은 점은 건드리지 않는다: 남자 안은 되돌린다
        P=getattr(Y,v+'_MAN');m=cv2.erode(pm(P).astype(np.uint8),np.ones((9,9)))>0;b[m]=a[m];Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(A+v+'.png')
    F=load(A+'F.png');B=load(A+'B.png');FR=load(A+'FR.png');_,L=labels(F,[('thr',None),('man',[Y.F_MAN])]);man=L==1;hole=cv2.dilate(man.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0
    IN=[(470,300),(600,300),(668,370),(700,450),(745,520),(782,580),(806,640),(812,760),(815,860),(800,962),(700,966),(512,968),(330,966),(240,950),(222,860),(222,760),(228,690),(238,620),(275,545),(330,470),(372,380)];inn=rough(pm(IN),9,3)
    yy,xx=np.mgrid[0:1024,0:1024]
    # 아래: 뿌리 더미 결을 어둡게, 위: 누빔 등받이 결
    R=warp(B,[(560,268),(330,900),(800,900)],[(520,430),(270,965),(770,965)]);B2=B.copy();B2[...,3][(np.mgrid[0:1024,0:1024][0]<560)&((np.mgrid[0:1024,0:1024][1]>685)|(np.mgrid[0:1024,0:1024][1]<330))]=0;R=warp(B2,[(560,268),(330,900),(800,900)],[(520,430),(270,965),(770,965)]);r=R[...,:3].copy();has=R[...,3]>=200
    for p,q_ in(([(600,340),(700,560),(560,620)],[(700,470),(810,700),(650,740)]),([(480,330),(330,600),(480,640)],[(330,480),(222,720),(350,740)]),([(560,268),(330,900),(800,900)],[(512,300),(200,980),(830,980)])):
        W=warp(B2,p,q_);k=(~has)&(W[...,3]>200);r[k]=W[...,:3][k]*1.12;has|=k
    r[~has]=np.array([40,31,25])
    qs=pm([(372,404),(430,396),(440,436),(404,468),(372,462)])|pm([(594,400),(646,400),(656,462),(636,468),(598,436)]);qs&=~cv2.dilate(man.astype(np.uint8),np.ones((9,9)))>0
    top=hole&(yy<720)&pm([(360,380),(670,380),(690,500),(700,720),(330,720),(345,480)])
    z=quilt(F[...,:3],qs,top,src=qs)
    print('누빔',None if z is None else z.shape)
    q=cv2.GaussianBlur((top&pm([(362,380),(668,380),(684,500),(684,640),(350,640),(350,480)])).astype(np.float32),(0,0),5)[...,None]
    sh=np.clip(.70-.22*np.clip((yy-560)/300,0,1),0,1)[...,None];base=r*sh*np.array([1.,.97,.93])
    if z is not None:g=np.clip(1.-.45*np.clip((yy-430)/200,0,1),0,1)[...,None];base=base*(1-q)+z*g*q
    m=cv2.GaussianBlur(hole.astype(np.float32),(0,0),3.)[...,None];m=np.clip(m*1.25,0,1);o=F[...,:3]*(1-m)+base*m;al=np.where(hole,np.where(inn,255,0),F[...,3]);al=cv2.GaussianBlur(al.astype(np.float32),(0,0),.8);al=np.where(~hole,F[...,3],al)
    fc=hole&pm([(492,335),(556,335),(560,372),(545,392),(508,392),(494,372)]);zz=quilt(F[...,:3],pm([(490,250),(560,250),(562,345),(488,345)])&~hole,fc,src=pm([(490,250),(560,250),(562,345),(488,345)])&~hole,b=18,step=7)
    if zz is not None:e=cv2.GaussianBlur(fc.astype(np.float32),(0,0),2.)[...,None];sd=np.clip(.92-.62*np.clip((yy-345)/44,0,1),0,1)[...,None];o=o*(1-e)+zz*sd*e;al=np.where(fc,255,al)
    # 왼쪽 팔걸이 앞머리: FR 에서
    W=warp(FR,[(323,601),(256,640),(390,640)],[(331,618),(270,653),(394,656)]);P=[(272,640),(290,624),(312,617),(335,615),(360,620),(382,632),(392,650),(388,668),(368,672),(352,668),(330,676),(300,684),(282,692),(270,690),(268,665)];k=cv2.GaussianBlur((pm(P)&(W[...,3]>200)).astype(np.float32),(0,0),1.2)[...,None];o=o*(1-k)+W[...,:3]*k;al=np.maximum(al,k[...,0]*255)
    # 오른쪽 팔걸이 앞머리: 왼쪽 것을 거울로(손에 가린 곳만)
    W2=warp(FR,[(323,601),(256,640),(390,640)],[(738,628),(800,663),(676,666)]);P=[(690,640),(706,630),(738,625),(770,632),(778,650),(772,676),(738,684),(704,678),(692,664)];k=cv2.GaussianBlur((pm(P)&hole&(W2[...,3]>200)).astype(np.float32),(0,0),1.6)[...,None];o=o*(1-k)+W2[...,:3]*k
    T=np.dstack([np.clip(o,0,255),np.clip(al,0,255)]).astype(np.uint8);Image.fromarray(T).save(A+'TF.png');bg=Image.new('RGB',(1024,1024),(118,122,130));t=Image.fromarray(T);bg.paste(t,(0,0),t);bg.crop((90,190,930,1000)).save('/tmp/b2/look/18-TF.jpg',quality=90)
