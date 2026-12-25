"""뱀 원화 다섯 장: 고리(RG, 앞 준비 그림) · 꼬리(TL, 뒤 치는 그림) · 다문 목(NC, 콘셉트) · 벌린 목(NO, 옆 치는 그림) 과 그 거울(NCm, NOm). 몸 원화가 바뀌어도 뱀은 늘 이 한 벌이라 끊기지 않는다."""
import sys;sys.path[:0]=['/tmp/b2/lib','/tmp/pup']
import numpy as np,cv2
from PIL import Image
D='/tmp/b2/20/art/'
def rd(n):return np.asarray(Image.open(D+n+'.png').convert('RGBA')).astype(np.float32)
def poly(P):m=np.zeros((1024,1024),np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],255,cv2.LINE_AA,4);return m>127
def green(a,t=126.2,s=2.2):
    L=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);al=(a[...,3]>60).astype(np.float32);A=cv2.GaussianBlur(L[...,1]*al,(0,0),s)/np.maximum(cv2.GaussianBlur(al,(0,0),s),1e-3);return (A<t)&(al>0)
def lab(x):return cv2.cvtColor(np.clip(x,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
def close(m,r):k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));return cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,k)>0
def big(m):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));return l==1+s[1:,4].argmax()
def fit(a,m,ref):
    """비늘 빛깔을 고리(ref: LAB 값들)에 맞춘다: 밝기·색의 백분위를 그대로 옮긴다"""
    A=lab(a[...,:3]);qs=np.linspace(1,99,40);o=A.copy()
    for i in range(3):p=np.percentile(A[m][:,i],qs)+np.arange(40)*1e-4;q=np.percentile(ref[:,i],qs);o[...,i]=np.interp(A[...,i],p,q,left=None,right=None)+np.clip(A[...,i]-p[-1],0,60)*.6-np.clip(p[0]-A[...,i],0,60)*.8
    b=a.copy();b[...,:3]=cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);return b
def save(n,a,m,soft=1.):
    b=a.copy();k=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8);b[...,3]=a[...,3]*np.clip(k*1.3-.15,0,1);Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(D+n+'.png');return b
def dn(L,d=.5):
    P=np.array(L,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        p0,p1,p2,p3=Q[i-1:i+3];n=max(2,int(np.linalg.norm(p2-p1)/d));t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    return np.vstack(o+[P[-1:]])
def ext(a,C,E,hw,per,dark=1.):
    """잘린 뿌리를 잇는다: 깨끗한 몸통의 비늘을 중심선을 따라 펴서 E(바깥으로 난 중심선)에 거울로 되풀이해 입힌다. C 와 E 는 같은 점에서 시작한다"""
    from scipy.spatial import cKDTree
    C,E=dn(C),dn(E);f=lambda P:np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];sC,sE=f(C),f(E)
    def nr(P):T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];return np.stack([-T[:,1],T[:,0]],1)
    nC,nE=nr(C),-nr(E);x0,y0=np.floor(E.min(0)-hw*1.6).astype(int);x1,y1=np.ceil(E.max(0)+hw*1.6).astype(int);x0,y0=max(x0,0),max(y0,0);yy,xx=np.mgrid[y0:min(y1,1024),x0:min(x1,1024)];p=np.stack([xx.ravel(),yy.ravel()],1).astype(float)
    d,i=cKDTree(E).query(p);dc,j=cKDTree(C).query(p);T=(E[4]-E[0])/np.linalg.norm(E[4]-E[0]);k=(((p-E[0])@T)>0)&(i<len(E)-1)&(d<hw*1.55)&(d<=dc+3.);r=((p-E[i])*nE[i]).sum(1);u=sE[i]%(2*per);u=np.where(u>per,2*per-u,u);q=np.stack([np.interp(u,sC,C[:,0])+np.interp(u,sC,nC[:,0])*r,np.interp(u,sC,C[:,1])+np.interp(u,sC,nC[:,1])*r],1)
    m=np.dstack([a[...,:3]*a[...,3:]/255,a[...,3]]).astype(np.float32);z=cv2.remap(m,q[:,0].astype(np.float32).reshape(yy.shape),q[:,1].astype(np.float32).reshape(yy.shape),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).reshape(-1,4);al=np.clip(z[:,3:],0,255);rgb=np.clip(z[:,:3]/np.maximum(al,1)*255,0,255)*dark
    o=a.copy();Y,X=np.mgrid[0:1024,0:1024];cut=((X-E[0][0])*T[0]+(Y-E[0][1])*T[1]>0)&((X-E[0][0])**2+(Y-E[0][1])**2<(hw*4)**2);dd,_=cKDTree(C).query(np.stack([X[cut],Y[cut]],1));w=np.where(cut);far=np.ones(len(w[0]),bool);o[w[0][far],w[1][far],3]=0
    ii=np.where(k)[0];o[yy.ravel()[ii],xx.ravel()[ii]]=np.concatenate([rgb,al],1)[ii];return o
fr,ba,sa,c=rd('FR'),rd('BA'),rd('SA'),rd('S')
from piece import dense
def pd(P):return poly(dense(P,3.))
# 고리: 앞 준비 그림(손이 안 가림). 둘레선은 손으로 읽었다
RGP=[(347,457),(330,472),(312,489),(296,507),(283,528),(275,548),(276,568),(284,587),(298,604),(319,621),(346,635),(375,642),(411,645),(446,644),(480,638),(512,628),(540,612),(559,595),(570,572),(570,550),(562,527),(549,506),(533,490),(516,477),(507,477),(500,491),(498,506),(506,520),(517,533),(511,544),(495,558),(477,568),(453,577),(422,581),(391,576),(365,566),(347,554),(342,541),(346,527),(359,515),(365,503),(361,482),(355,467)]
rg=poly(RGP)&(fr[...,3]>60);ref=lab(fr[...,:3])[rg&green(fr)]
# 고리 왼쪽 아래의 검은 점과 끊긴 먹선을 이웃 비늘로 덮는다
g9=fr.copy();q9=np.clip(fr[...,:3],0,255).astype(np.uint8);z9=(lab(fr[...,:3])[...,0]<62)&rg&poly([(306,596),(330,606),(372,622),(400,630),(402,652),(340,650),(296,626)]);z9=cv2.dilate(z9.astype(np.uint8),np.ones((3,3),np.uint8));bg=q9.copy();bg[~rg]=np.array([64,92,74]);g9[...,:3]=cv2.inpaint(bg[...,::-1].copy(),z9,4,cv2.INPAINT_TELEA)[...,::-1];save('RG',g9,rg)
# 꼬리: 뒤 치는 그림(다리 앞을 지나 끝까지 다 보임)
TLP=[(720,645),(733,658),(753,679),(777,695),(805,707),(832,716),(859,724),(880,732),(900,745),(917,762),(929,779),(935,794),(934,809),(931,819),(929,809),(926,795),(919,783),(907,771),(890,759),(873,750),(852,744),(825,740),(798,737),(774,734),(750,727),(727,714),(706,693),(692,670),(684,648),(700,645)]
tl=poly(TLP)&(ba[...,3]>40);x=fit(ba,tl,ref);b=x.copy();b[...,3]*=cv2.GaussianBlur(tl.astype(np.float32),(0,0),.8);b=ext(b,[(716,669),(725.5,682),(746,701),(768,713.5),(790,721),(814,726),(845,735)],[(716,669),(705,652),(695,631),(687,608),(682,585),(679,560),(678,530)],27,62);Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(D+'TL.png')
# 다문 목: 콘셉트
NCP=[(565,146),(581,129),(602,116),(629,110),(656,113),(684,118),(709,132),(727,150),(736,173),(738,194),(735,217),(723,237),(702,252),(674,265),(642,275),(610,288),(584,299),(584,234),(592,231),(620,225),(656,216),(675,206),(684,191),(685,176),(681,163),(660,155),(635,146),(610,148),(574,153)]
nk=poly(NCP)&(c[...,3]>60);x=fit(c,nk,ref);nc=save('NC',x,nk);nc=ext(nc,[(606,260),(618,255.5),(648.6,245.5),(679,230.6),(702,212)],[(606,260),(593,265),(568.5,276),(545,287),(512,302),(470,322),(432,340),(396,357)],33,56);Image.fromarray(np.clip(nc,0,255).astype(np.uint8)).save(D+'NC.png');Image.fromarray(np.clip(nc[:,::-1],0,255).astype(np.uint8)).save(D+'NCm.png')
# 벌린 목: 옆 치는 그림
NOP=[(534,306),(543,302),(565,294),(591,286),(616,278),(642,270),(668,262),(697,255),(726,250),(755,251),(775,256),(784,263),(781,271),(766,275),(757,281),(760,292),(777,305),(774,311),(755,314),(733,311),(711,304),(682,303),(649,309),(616,318),(584,329),(554,342),(534,353)]
no=poly(NOP)&(sa[...,3]>50);x=fit(sa,no&green(sa),ref);mw=cv2.GaussianBlur(pd([(736,282),(757,275),(783,271),(768,279),(759,286),(762,296),(777,307),(766,304),(748,293)]).astype(np.float32),(0,0),1.6)[...,None];x=x*(1-mw)+np.clip(sa*1.12,0,255)*mw;x[...,3]=sa[...,3];n=save('NO',x,no);n=ext(n,[(556,319),(565,316),(609,300),(653,287),(689.5,280)],[(556,319),(540,325.5),(500,343),(452,364),(404,384),(357,404),(322,419)],24,84);Image.fromarray(np.clip(n,0,255).astype(np.uint8)).save(D+'NO.png');Image.fromarray(np.clip(n[::-1],0,255).astype(np.uint8)).save(D+'NOm.png')
def tone(n,g,skin=()):
    """뒤 공격 그림의 양복을 뒤 서기 그림의 밝기에 맞춘다(뱀·살갗은 그대로)"""
    a=rd(n);w=1-cv2.dilate(green(a).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32)
    for P in skin:w[poly(P)]=0
    w=cv2.GaussianBlur(w,(0,0),1.5)[...,None];b=a.copy();b[...,:3]=a[...,:3]*(1-w*(1-g));Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(D+n+'t.png')
tone('BR',.86,[[(360,500),(462,500),(462,620),(360,620)],[(790,512),(842,512),(842,585),(790,585)]]);tone('BA',.78)
fa,br=rd('FA'),rd('BR');u=fa.copy();gA=green(fa);gA=cv2.dilate(close(gA,5).astype(np.uint8),np.ones((7,7),np.uint8))>0
ARM=poly([(296,428),(214,421),(180,360),(200,320),(230,280),(330,260),(352,330),(357,377),(372,384),(397,386),(414,395),(414,408),(419,414),(431,440),(436,472),(426,501),(406,521),(384,538),(356,560),(300,560),(290,470)]);TOR=poly(pd_:=dense([(352,378),(340,400),(334,430),(333,470),(336,510),(334,545),(330,585),(330,640),(530,640),(524,585),(512,560),(500,530),(488,480),(486,430),(486,380)],3.))
hid=TOR&(ARM|(gA&(np.mgrid[0:1024,0:1024][1]<440)));yy,xx=np.where(hid);sx=np.clip(600+(xx-334)*.98,596,760).astype(np.float32);sy=np.clip(404+(yy-384)*.62,396,556).astype(np.float32);t=cv2.remap(br[...,:3].astype(np.float32),sx[:,None],sy[:,None],cv2.INTER_LINEAR)[:,0]
e=cv2.distanceTransform(TOR.astype(np.uint8),cv2.DIST_L2,5)[hid];k=.74*np.clip(.45+e/14,0,1);u[...,3][ARM&~TOR]=0;u[hid,:3]=t*k[:,None]*np.array([1.,.97,.92]);u[hid,3]=255
w=cv2.GaussianBlur(hid.astype(np.float32),(0,0),1.2)[...,None];sm=cv2.GaussianBlur(u[...,:3],(0,0),1.4);ring_=(w[...,0]>.08)&(w[...,0]<.92)&TOR;u[ring_,:3]=sm[ring_,:3];Image.fromarray(np.clip(u,0,255).astype(np.uint8)).save(D+'FAu.png')
for n,k in (('RG',1.),('TL',1.10),('NC',1.20),('NCm',1.20),('NO',1.25),('NOm',1.25)):      # 지역 색 보정이 채도를 많이 빼므로 뱀만 조금 더 푸르게, 어두운 바탕 앞의 목·꼬리는 고리만큼 밝게 둔다
    a=rd(n);g=(a[...,:3]@np.array([.30,.59,.11],np.float32))[...,None];z=np.maximum(g+(a[...,:3]-g)*(1.22 if k==1 else 1.12),0)*k;a[...,:3]=np.where(z>190,190+(z-190)*.55,z).clip(0,255);Image.fromarray(a.astype(np.uint8)).save(D+n+'.png')
T=[]
for v,b in (('RG',(250,430,600,670)),('TL',(640,520,960,840)),('NC',(390,90,760,400)),('NO',(430,230,810,430)),('FAu',(300,330,560,660))):
    im=Image.open(D+v+'.png').crop(b);z=520/im.height;im=im.resize((int(im.width*z),520),Image.LANCZOS);o=Image.new('RGB',im.size,(118,122,130));o.paste(im,(0,0),im);T.append(o)
o=Image.new('RGB',(sum(t.width+6 for t in T),520));xx=0
for t in T:o.paste(t,(xx,0));xx+=t.width+6
o.save('/tmp/b2/look/20-snake.jpg',quality=90);print(o.size)
