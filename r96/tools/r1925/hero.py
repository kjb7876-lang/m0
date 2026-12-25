"""이 보스의 얼굴인 조각들: 가슴 보행 신호(켜짐·꺼짐), 뒤에서 본 두건. 원화의 모양을 그대로 쓰고 계단진 가장자리만 고르게 한다"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b72']
import math
from piece import *
import pcs as PCS
from joints import SHIFT as SHIFTED
UP=4
FR=dict(W=[(780,458),(785,451.5),(833,456),(841,463),(838.5,541),(833,548),(784,544.5),(775.5,537)],F=[(670,607),(676,600.5),(735,600.5),(741,607),(741,665),(735,671.5),(676,671.5),(669.5,665)])
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def zoomed(p,k):
    """가운데를 지키며 k 배로 키운다(그림판에는 또렷한 hi 를 따로 싣는다)"""
    h,w=p['im'].shape[:2];W,H=round(w*k),round(h*k);q=dict(p);q['im']=cv2.resize(p['im'],(W,H),interpolation=cv2.INTER_CUBIC).clip(0,255);q['h']=cv2.resize(p['h'],(W,H));q['u']=cv2.resize(p['u'],(W,H));q['x0']=p['x0']+(w-W)/2;q['y0']=p['y0']+(h-H)/2;return q
def signal(v,on=True,k=1.2):
    a=PCS.X.pic(v);P=np.array(FR[v],float);x0,y0=np.floor(P.min(0)-3).astype(int);x1,y1=np.ceil(P.max(0)+3).astype(int);c=np.clip(a[y0:y1,x0:x1,:3],0,255).astype(np.float32);h,w=c.shape[:2];C=cv2.resize(c,(w*UP,h*UP),interpolation=cv2.INTER_CUBIC).clip(0,255)
    C=cv2.GaussianBlur(C,(0,0),1.6 if v=='F' else .8);q=dense((P-[x0,y0])*UP,2.) if False else (P-[x0,y0])*UP;m=np.zeros(C.shape[:2],np.float32);m=poly(q,m.shape);m=cv2.GaussianBlur(m,(0,0),2.2);al=ss(m,.38,.62)
    g=C[...,1]-.25*C[...,0];lo,hi=(82,128) if v=='W' else (92,150);man=ss(cv2.GaussianBlur(g,(0,0),1.2 if v=='W' else 2.6),lo,hi);yy,xx=np.mgrid[0:h*UP,0:w*UP];u,z=xx/(w*UP),yy/(h*UP);ins=(u>.2)&(u<.8)&(z>.13)&(z<.84);man=man*ins
    base=cv2.inpaint(C.astype(np.uint8),(cv2.dilate((man>.12).astype(np.uint8),np.ones((13,13),np.uint8))),7,cv2.INPAINT_TELEA).astype(np.float32);inn=ss(cv2.GaussianBlur(((u>.17)&(u<.83)&(z>.11)&(z<.87)).astype(np.float32),(0,0),5.),.35,.65)[...,None]
    pan=base.mean(-1,keepdims=True);frame=np.clip(C*1.22+4,0,255);b1=cv2.GaussianBlur(man,(0,0),7.);b2=cv2.GaussianBlur(man,(0,0),20.)
    if on:
        pc=pan*np.array([.34,.92,.98])+np.array([6,24,27]);pc=pc+b1[...,None]*np.array([16,128,138])*.95+b2[...,None]*np.array([8,86,96])*1.2;i9=ss(cv2.GaussianBlur(man,(0,0),4.),.45,.98)[...,None];mc=np.array([150,244,246])*(1-i9)+np.array([236,255,253])*i9
    else:pc=pan*np.array([.46,.52,.54])+np.array([3,4,5]);mc=np.array([62,74,76])*np.ones_like(C)
    o=frame*(1-inn)+pc*inn;o=o*(1-man[...,None])+mc*man[...,None];d=edt(al>.5);rim=np.clip(1-d/6.,0,1)[...,None]*.75;o=o*(1-rim)+INK*rim;hi_=np.dstack([np.clip(o,0,255),al*255]).astype(np.float32)
    im=cv2.resize(hi_,(w,h),interpolation=cv2.INTER_AREA);d=edt(im[...,3]>127);hh=np.sqrt(np.clip(1-(1-np.clip(d/12,0,1))**2,0,1))*.03;p=dict(n='sig',PX=PCS.PX[v],x0=int(x0),y0=int(y0),im=im,h=gaussian_filter(hh,1.5).astype(np.float32),u=np.zeros((h,w),np.float32),A=None,B=None);p=zoomed(p,k);p['hi']=hi_;return p
def tone(im,m,ref):
    """im 의 m 자리 빛깔(LAB 평균·폭)을 ref 화소들에 맞춘다"""
    q=lambda x:cv2.cvtColor(np.clip(x[None],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,R=q(im[m]),q(ref);ink=lambda z:z[z[:,0]>26];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(R).mean(0),ink(R).std(0);w=np.clip((A[:,:1]-10)/24,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.6)+m1;N=A*(1-w)+N*w;o=im.copy();o[m]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0];return o
def up(t,g=.72):
    """큰 원화의 깊은 그늘을 들어 올린다(새까만 구멍처럼 보이지 않게)"""
    return 255*np.power(np.clip(t,0,255)/255,g)
def eyelid(D,v):
    """꺼진 눈: 두건 속 두 눈빛 자리만 둘레의 어둠으로 덮는 작은 조각(쓰러질 때만 쓴다)"""
    p=D[f'head_{v}'];im=p['im'];e=((im[...,1]-im[...,0]>14)&(im[...,3]>127)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(e);e=np.isin(l,[i for i in range(1,n) if st[i,4]>30]).astype(np.uint8);K=lambda q:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(q,q));m=cv2.dilate(cv2.morphologyEx(cv2.dilate(e,K(7)),cv2.MORPH_CLOSE,K(31)),K(5));c=cv2.inpaint(im[...,:3].clip(0,255).astype(np.uint8),cv2.dilate(e,K(9)),4,cv2.INPAINT_TELEA).astype(np.float32)
    ys,xs=np.nonzero(m);y0,y1,x0,x1=ys.min()-3,ys.max()+4,xs.min()-3,xs.max()+4;a=ss(cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2),.3,.7)*255;q=dict(p);q.update(n='lid',x0=p['x0']+int(x0),y0=p['y0']+int(y0),im=np.dstack([c,a])[y0:y1,x0:x1].astype(np.float32),h=p['h'][y0:y1,x0:x1].copy(),u=np.zeros((y1-y0,x1-x0),np.float32),A=None,B=None);return q
def coat(v):return PCS.X.pic(v)[PCS.X.own(v,'tB')][:,:3]
def sheetof(p):
    """조각 그림을 바깥까지 가장 가까운 색으로 늘린 천 한 장(옮겨 심을 때 가장자리에 바탕이 비치지 않게)"""
    from scipy.ndimage import distance_transform_edt as DT
    im=p['im'];m=cv2.erode((im[...,3]>200).astype(np.uint8),np.ones((5,5),np.uint8))>0;_,(iy,ix)=DT(~m,return_indices=True);return im[...,:3][iy,ix].astype(np.float32)
def aff(X,Y,P,Q):
    """세 점 P → Q 로 가는 판 위의 자리"""
    A=cv2.getAffineTransform(np.array(P,np.float32),np.array(Q,np.float32));return (A[0,0]*X+A[0,1]*Y+A[0,2]).astype(np.float32),(A[1,0]*X+A[1,1]*Y+A[1,2]).astype(np.float32)
def backhood(D):
    """뒤에서 본 두건(짐을 벗어 든 순간에만 드러난다). 원화에 없는 자리라 원화의 진짜 천 세 겹으로 짓는다: 정수리는 앞 원화 두건의 정수리, 그 밑은 뒤 원화 뒷자락(tB)의 비스듬한 겹자락, 맨 밑은 뒤 원화 치마폭(sk)의 해진 끝단.
    천을 좌우 거울로 붙이거나 크게 늘리면 얼굴 무늬·매끈한 투구처럼 보이므로 거울 없이, 붓 자국이 이웃 망토와 같은 크기가 되게 옮긴다"""
    hd=D['head_F'];k=4;X0,X1,Y0,Y1=628,800,424,620;W,H=X1-X0,Y1-Y0;w,h=W*k,H*k;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=X0+xx/k;Y=Y0+yy/k
    hw=np.interp(Y[:,0],[428,431,436,444,456,470,486,505,530,555,580,612],[3,13,25,36,46,54,60,64,66,65,64,60])[:,None];c0=713+np.interp(Y[:,0],[428,470,612],[0,1.5,0])[:,None];u=(X-c0)/hw;ph=np.arcsin(np.clip(u,-1,1))/(math.pi/2);r=np.hypot(X-713,Y-430)
    A=PCS.X.pic('B')[...,:3].astype(np.float32);own=lambda n:PCS.X.own('B',n).astype(np.float32);S=lambda im,x,y:cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);ref=near('B','cA',coat('B'));al1=np.ones((h,w),bool);T=lambda im:tone(im.clip(0,255),al1,ref)
    d=np.radians(17.-25.*ph);rr=-12+1.22*r;sx,sy=655-np.sin(d)*rr,783+np.cos(d)*rr;lo=T(S(A,sx,sy));la=ss(cv2.GaussianBlur(S(own('sk'),sx,sy),(0,0),1.6),.35,.65)
    tx,ty=aff(X,Y,[(650,512),(780,545),(716,462)],[(655,706),(786,788),(757,694)]);mi=T(S(A,tx,ty));ma=ss(cv2.GaussianBlur(S(own('tB'),tx,ty),(0,0),1.6),.35,.65)
    arc=np.interp(X,[640,655,665,675,685,695,705,718,730,742,752,760,768,785],[535,522,509,497,482,474,469,466,469,475,489,505,522,535])-6;hs=T(S(sheetof(hd),X-hd['x0'],Y-hd['y0']));nz=cv2.resize(np.random.RandomState(5).rand(12,11).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);wt=ss((arc-Y)/12.+.9*(nz-.5),0,1)[...,None]
    hem=np.interp(X[0],[640,649.5,658.5,670,680.4,694.6,712,719.2,725,736,745.7,752.7,766,778.5,800],[513,516.9,521.5,529.8,534.4,537.8,543,545.3,540.,536.7,541.6,539,546,553,560])[None]   # 가운데 겹의 해진 끝단
    b=ss(cv2.GaussianBlur((Y<hem+2.4).astype(np.float32),(0,0),1.6),.35,.65)*np.where(Y<470,1,ma);lo=lo*(1-HS*np.exp(-(np.clip(Y-hem-2,0,99)/5.5)**1.3)*(Y>hem-3))[...,None];im=lo*(1-b[...,None])+mi*b[...,None];im=im*(1-wt)+hs*wt
    im=im*(np.interp(ph,[-1,-.75,-.3,.15,.6,.85,1],[.62,.90,1.06,1.08,.92,.74,.50])*np.interp(Y,[428,470,540,612],[1.20,1.10,.99,.88]))[...,None]
    bo=ss(cv2.GaussianBlur((((Y<hem+2.4)|(la>.5))&(np.abs(u)<=1)&(Y>429.6)).astype(np.float32),(0,0),2.4),.35,.65);c=cv2.morphologyEx((bo>.5).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9*k+1,9*k+1)));c=cv2.dilate(c,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1)));n,l,st,_=cv2.connectedComponentsWithStats(c)
    m=bo*ss(cv2.GaussianBlur((l==1+np.argmax(st[1:,4])).astype(np.float32),(0,0),1.6),.35,.65);e=edt(m>.5)/k;rim=np.clip(1-e/2.,0,1)[...,None]*.85;im=np.clip(im,0,245)*(1-rim)+INK*rim;hi_=np.dstack([im,m*255]).astype(np.float32)
    sm9=cv2.resize(hi_,(W,H),interpolation=cv2.INTER_AREA);d=edt(sm9[...,3]>127);hh=np.sqrt(np.clip(1-(1-np.clip(d/42,0,1))**2,0,1))*.06
    return dict(n='hood',PX=PCS.PX['F'],x0=float(X0),y0=float(Y0),im=sm9,h=gaussian_filter(hh,2.5).astype(np.float32),u=np.zeros((H,W),np.float32),A=None,B=None,hi=hi_)
HS=.62   # 겹자락 밑 그늘의 세기
def borrow(D,q,src,P,Q,dark=1.,box=None,near=0):
    """조각 q 의 메운 속에 조각 src 의 진짜 천을 옮겨 온다: 세 점 P(q 의 1280 좌표) → Q(src 의 1280 좌표). near 를 주면 원화와 맞닿은 near 칸은 이미 메운 결을 남기고 서서히 넘어간다"""
    p=dict(D[q]);s9=D[src];C=sheetof(s9);f=p['u']>.5;im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);A=cv2.getAffineTransform(np.array(P,np.float32),np.array(Q,np.float32));X=xx+p['x0'];Y=yy+p['y0']
    if box:f=f&(X>=box[0])&(Y>=box[1])&(X<=box[2])&(Y<=box[3])
    t=cv2.remap(C,(A[0,0]*X+A[0,1]*Y+A[0,2]-s9['x0']).astype(np.float32),(A[1,0]*X+A[1,1]*Y+A[1,2]-s9['y0']).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);own=(p['u']<=.5)&(im[...,3]>200);t=tone(up(t),f,im[own][:,:3])*dark;g=(ss(edt(~own),near*.25,near) if near else np.clip(edt(f)/1.6,0,1))[...,None]*f[...,None];z=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.85;t=t*(1-z)+INK*z;im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p
def backcloth(D,v,nk):
    """등짐 밑에 가려졌던 등: 되풀이 무늬 대신 큰 원화 뒷자락의 주름(목에서 부챗살로 퍼지는 천)을 옮겨 온다. nk 목 자리"""
    q=f'torso_{v}'
    if q not in D:return
    p=dict(D[q]);im=p['im'].copy();h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);k=528./PCS.PX[v]/1.35;dx=(xx+p['x0']-nk[0]);dy=(yy+p['y0']-nk[1]);s=np.where(dx<0,1.,-1.);ax=-np.abs(dx)*k;ay=dy*k;a=PCS.X.pic('W')[...,:3].astype(np.float32)
    ay=np.maximum(ay,0);sx=604+.87*ax-.45*ay;sy=800+.103*ax+.92*ay;t=cv2.remap(a,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,255);f=p['u']>.5;own=(~f)&(im[...,3]>200);t=tone(up(t),f,im[own][:,:3] if own.sum()>400 else coat('B'));e=edt(f);g=np.clip(e/1.6,0,1)[...,None]*f[...,None];A=im[...,3]>127;r=np.clip(1-edt(A)/3.,0,1)[...,None]*.85;t=t*np.where(dx<0,.95,.78)[...,None];t=t*(1-r)+INK*r;im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p
def near(v,n,ref):
    """조각 n 의 원화 화소들(없으면 ref)"""
    try:q=PCS.X.own(v,n)
    except ValueError:return ref
    return PCS.X.pic(v)[q][:,:3] if q.sum()>200 else ref
def sleeve(D):
    """소매 밑에 가려졌던 팔: 되풀이 무늬 대신 큰 원화의 진짜 소매를 마디 방향에 맞춰 옮겨 온다(어깨→팔꿈치, 팔꿈치→손목)"""
    a=PCS.X.pic('W')[...,:3].astype(np.float32);J=PCS.JV;c=lambda q:complex(*q)
    for v in J:
        for s in 'RL':
            for n,A,B9,sa,sb in (('arm','sh','el',(604,462) if s=='R' else (590,462),(486,588)),('fore','el','wr',(528,476),(466,640))):
                q=f'{n}{s}_{v}'
                if q not in D:continue
                p=dict(D[q]);f=p['u']>.5
                if f.sum()<40:continue
                if n=='arm' and v+s in BASEARM:   # 바탕 메움은 그대로 두되, 망토 밑으로 갈수록 명암 차를 줄이고 그늘지게(어깨 밖으로 조금 드러날 때 줄무늬처럼 튀지 않게)
                    im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);P0=c(J[v][A+s]);P1=c(J[v][B9+s]);z=(xx+p['x0']+1j*(yy+p['y0'])-P0)/(P1-P0);m9=im[f][:,:3].mean(0);w9=np.abs(z.imag);q9=np.interp(z.real,[.1,.75],[.42,.80])[...,None];t=(m9+(im[...,:3]-m9)*q9)*(np.interp(w9/max(np.percentile(w9[f],97),.1),[0,.5,1],[1,.95,.68])*np.interp(z.real,[-.2,.3,.7],[.74,.86,.98]))[...,None];g=np.clip(edt(f)/1.6,0,1)[...,None]*f[...,None];im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p;continue
                im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);P0=c(J[v][A+s]);P1=c(J[v][B9+s])
                if (v,q.rsplit('_',1)[0]) in SHIFTED:P0-=complex(*SHIFTED[(v,q.rsplit('_',1)[0])]);P1-=complex(*SHIFTED[(v,q.rsplit('_',1)[0])])
                z=(xx+p['x0']+1j*(yy+p['y0'])-P0)/(P1-P0);raw=z.copy();mirror=(s=='L')!=(v[0]=='B' and False)
                if mirror:z=np.conj(z)
                x9=np.where(z.real<0,-z.real*.6,z.real);z=x9+1j*np.clip(z.imag,-.40 if n=='arm' else -.5,.40 if n=='arm' else .5)
                S=c(sa)+z*(c(sb)-c(sa));t=cv2.remap(a,S.real.astype(np.float32),S.imag.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,255);own=(~f)&(im[...,3]>200);ref=im[own][:,:3]
                if n=='arm' and v in('F','FP','B','BP','BA'):t=armcloth(D,raw,abs(P1-P0),f,P1-P0,v)
                if n=='fore' and v!='W':t=bandage(D,raw,abs(P1-P0),P1-P0,v)
                if n=='fore':
                    ref=near(v,'arm'+s,ref)
                t=tone(up(t),f,ref)
                if n=='arm' and s=='R' and v in('S','W','SP','SA'):   # 어깨 위 둥근 끝: 팔을 치켜들면 겨드랑이로 드러난다 → 이 조각에 그려진 소매 주름을 이어 붙이고 가장자리로 갈수록 그늘지게
                    q9=.50-raw.real*1.05+1j*np.clip(raw.imag,-.24,.24);S9=P0+q9*(P1-P0);mx=(S9.real-p['x0']).astype(np.float32);my=(S9.imag-p['y0']).astype(np.float32);t9=cv2.remap(im[...,:3].astype(np.float32),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);o9=cv2.GaussianBlur(cv2.remap(own.astype(np.float32),mx,my,cv2.INTER_LINEAR),(0,0),2.5);w9=(np.clip(o9*1.6-.5,0,1)*(1-ss(raw.real,.05,.30)))[...,None];t=t*(1-w9)+t9*.86*w9
                    t=t*(1-(1-ss(edt(im[...,3]>127),0,26))*(1-ss(raw.real,.0,.25))*.45)[...,None]
                e=edt(f);g=np.clip(e/1.6,0,1)[...,None]*f[...,None];r=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.85
                if n=='arm' and v in('F','FP','B','BP','BA'):w9=np.abs(raw.imag);t=t*(.90*np.interp(w9/max(np.percentile(w9[f],97),.1),[0,.5,1],[1,.95,.66]))[...,None];t=np.where(t>112,112+(t-112)*.5,t)
                elif n=='fore' and v!='W':t=t*(.88*np.interp(np.abs(raw.imag)*abs(P1-P0)*PCS.PX['S']/PCS.PX[v],[0,14,30],[1,.95,.70]))[...,None];t=np.where(t>120,120+(t-120)*.5,t)
                else:t=t*(.92 if n=='arm' else .84);t=np.where(t>96,96+(t-96)*.45,t)
                t=t*(1-r)+INK*r;im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p
fold=lambda z,m:m-np.abs(np.mod(z,2*m)-m)
BASEARM=('FR','FL','FPL','BR','BL','BPL','BAL')   # 이 보기·쪽의 위팔은 바탕 메움(그 소매에 그려진 붓결을 이어 붙인 것)이 이웃과 가장 잘 이어진다
def armcloth(D,z,L,f,ax,v):
    """시트 붓결로 그려진 진짜 소매(SA 원화, 어깨→팔꿈치로 흐르는 주름)를 팔 방향에 맞춰 편다. z 는 팔 위의 자리(0 어깨, 1 팔꿈치). 가장자리로 갈수록 그늘지게 해 둥근 팔로 읽힌다"""
    k=PCS.PX['SA']/PCS.PX[v];s9=D['armR_SA'];C=sheetof(s9);r=z.imag*L;up9=1. if (ax*1j).imag<0 else -1.;hw=max(np.percentile(np.abs(r[f]),97),12.);q=fold(np.abs(z.real)*L*k+14,146.);x=604-q;y=np.interp(x,[452,480,520,560,604],[622,614,609,624,641]);g9=max(.62*k,min(k,30./hw));r9=(fold(r*up9*g9+26,52.)-26)/23.
    return cv2.remap(C,(x-s9['x0']).astype(np.float32),(y-r9*23-s9['y0']).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
def bandage(D,z,L,ax,v):
    """시트 붓결로 그려진 진짜 팔 붕대(S 원화의 둥근 띠)를 팔꿈치→손목으로 되풀이한다"""
    k=PCS.PX['S']/PCS.PX[v];s9=D['foreR_S'];C=sheetof(s9);A,B=complex(497,664),complex(517,700);u=(B-A)/abs(B-A);t=np.mod(z.real*L*k,abs(B-A));r=np.clip(z.imag*L*k,-27,27);r=r*(1 if (ax*1j).imag*(u*1j).imag>=0 else -1);S=A+u*t+u*1j*r
    return cv2.remap(C,(S.real-s9['x0']).astype(np.float32),(S.imag-s9['y0']).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
def tail(D,q,a0,a1,b0,b1):
    """뒷자락 q 의 메운 속: 큰 원화 뒷자락(b0→b1)의 천을 자락 방향(a0→a1)에 맞춰"""
    p=dict(D[q]);f=p['u']>.5;im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);c=lambda q:complex(*q);z=(xx+p['x0']+1j*(yy+p['y0'])-c(a0))/(c(a1)-c(a0));z=np.where(z.real<0,-z.real*.5,z.real)+1j*np.clip(z.imag,-.4,.4);S=c(b0)+z*(c(b1)-c(b0));t=cv2.remap(PCS.X.pic('W')[...,:3].astype(np.float32),S.real.astype(np.float32),S.imag.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,255);own=(~f)&(im[...,3]>200);t=tone(up(t),f,im[own][:,:3]);g=np.clip(edt(f)/1.6,0,1)[...,None]*f[...,None];r=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.85;t=t*.86;t=t*(1-r)+INK*r;im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p
def drape(D,q,a0,a1,far=.55):
    """뒷자락 q 가 팔 뒤로 어깨까지 이어지는 속: 이 자락에 그려진 붓결을 경계에서 거울처럼 되돌려, 폭을 넓혀 가며 등까지 잇는다(결이 끊기지 않고 큰 주름이 된다)"""
    p=dict(D[q]);f=p['u']>.5
    if f.sum()<60:return
    im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);d=np.array([a1[0]-a0[0],a1[1]-a0[1]],float);d/=np.linalg.norm(d);n=np.array([-d[1],d[0]]);n=n if n[1]>0 else -n;X=xx+p['x0']-a0[0];Y=yy+p['y0']-a0[1];r=X*d[0]+Y*d[1];c=X*n[0]+Y*n[1];own=(~f)&(im[...,3]>200);_,lb,st,_=cv2.connectedComponentsWithStats(own.astype(np.uint8));own=lb==1+st[1:,4].argmax()
    B9=np.arange(np.floor(r[f|own].min())-2,np.ceil(r[f|own].max())+3,3.);md=(B9[:-1]+B9[1:])/2
    def edge(m):
        a=[];b=[];g=[]
        for k in range(len(md)):
            z=c[m&(r>=B9[k])&(r<B9[k+1])]
            if len(z)>4:g.append(md[k]);a.append(np.percentile(z,2));b.append(np.percentile(z,98))
        sm=lambda v:gaussian_filter(np.array(v,float),2.);return np.array(g),sm(a),sm(b)
    gf,af,bf=edge(f);go,ao,bo=edge(own);R=lambda x,G,V:np.interp(x,G,V);q9=np.clip((c-R(r,gf,af))/np.maximum(R(r,gf,bf)-R(r,gf,af),6),0,1);rb=np.percentile(r[f&(cv2.dilate(own.astype(np.uint8),np.ones((7,7),np.uint8))>0)],50)
    r9=rb+6+np.clip(rb-r,0,None)*far+np.clip(r-rb,0,None)*.4;a9,b9=R(r9,go,ao),R(r9,go,bo);c9=a9+(b9-a9)*(.10+.78*q9);sx=a0[0]+d[0]*r9+n[0]*c9-p['x0'];sy=a0[1]+d[1]*r9+n[1]*c9-p['y0'];src=im[...,:3].astype(np.uint8);src=cv2.inpaint(src,(~cv2.erode(own.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&(cv2.dilate(own.astype(np.uint8),np.ones((15,15),np.uint8))>0)).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32)
    t=cv2.remap(src,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);t=t*np.interp(q9,[0,.25,.7,1],[.98,.94,.80,.62])[...,None];g=np.clip(edt(f)/1.6,0,1)[...,None]*f[...,None];z=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.85;t=t*(1-z)+INK*z;im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p
def chestcloth(D,v):
    """앞·옆 원화의 몸통에서 팔과 신호에 가려졌던 자리: 밧줄 줄무늬가 되풀이되지 않게 외투 자락의 부챗살 주름으로 채운다"""
    q=f'torso_{v}'
    if q not in D:return
    p=dict(D[q]);f=p['u']>.5
    if f.sum()<80:return
    im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);nk=PCS.JV[v]['neck'];ws=PCS.JV[v]['waist'];k=528./PCS.PX[v];d=np.array([ws[0]-nk[0],ws[1]-nk[1]],float);d/=np.linalg.norm(d);n=np.array([d[1],-d[0]]);X=xx+p['x0']-nk[0];Y=yy+p['y0']-nk[1];dy=(X*d[0]+Y*d[1])*k;dy-=dy[f].min();dx=(X*n[0]+Y*n[1])*k;fold=lambda z,m:m-np.abs(np.mod(z,2*m)-m)
    a9=fold(np.abs(dx+6),118);b9=fold(dy*.8+.25*a9,128);u9=a9/118;v9=b9/128;TL,TR,BR,BL=[np.array(q,float) for q in((512,806),(600,792),(576,902),(486,858))];P9=lambda i:((TR[i]*(1-u9)+TL[i]*u9)*(1-v9)+(BR[i]*(1-u9)+BL[i]*u9)*v9);sx=P9(0);sy=P9(1);t=cv2.remap(PCS.X.pic('W')[...,:3].astype(np.float32),sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,255);t=tone(up(t),f,coat(v));e=edt(f);g=np.clip(e/1.6,0,1)[...,None]*f[...,None];r=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.85;t=t*np.interp(e,[0,10,40],[.86,.76,.70])[...,None];t=t*(1-r)+INK*r;im[...,:3]=im[...,:3]*(1-g)+t*g;p['im']=im;D[q]=p
def trouser(D):
    """뒤 원화의 다리: 치마에 가려진 무릎 위를 옆으로 크게 내딛은 원화(SA)의 진짜 허벅지 천(다리를 따라 길게 흐르는 주름)으로 잇는다"""
    q9=D['thighL_SA'];C9=sheetof(q9);J=PCS.JV
    for v in('B','BP','BA'):
        for s in 'RL':
            q=f'shin{s}_{v}'
            if q not in D:continue
            p=dict(D[q]);f=p['u']>.5
            if f.sum()<40:continue
            im=p['im'].copy();h,w=f.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);K=np.array(J[v]['kn'+s],float);A=np.array(J[v]['an'+s],float);d=(A-K)/max(np.linalg.norm(A-K),1);n=np.array([-d[1],d[0]]);X=xx+p['x0']-K[0];Y=yy+p['y0']-K[1];t=(X*d[0]+Y*d[1]);r=(X*n[0]+Y*n[1])*(1 if s=='L' else -1);t0,t1=t[f].min(),t[f].max();t=np.clip((t-t0)/max(t1-t0,1),0,1);R=np.percentile(np.abs(r[f]),97)+2;r=np.clip(r/R,-1.05,1.05)
            l9=r*(1 if s=='L' else -1);sx=714+232*t-q9['x0'];sy=np.interp(t,[0,.5,1],[902,898,908])-l9*50-q9['y0'];c=cv2.remap(C9,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);own=(~f)&(im[...,3]>200);c=tone(up(c),f,im[own][:,:3]);c=c*np.interp(np.abs(r),[0,.55,1],[1.02,.94,.62])[...,None];g=np.clip(edt(f)/1.6,0,1)[...,None]*f[...,None];k=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.85;c=c*(1-k)+INK*k;im[...,:3]=im[...,:3]*(1-g)+c*g;p['im']=im;D[q]=p
def add(D):
    for v in 'WF':D[f'sigon_{v}']=signal(v);D[f'sigoff_{v}']=signal(v,False)
    for v in 'WF':D[f'lid_{v}']=eyelid(D,v)
    D['hood_F']=backhood(D)
    # 뒤에서 웅크린 어깨 망토: 얼룩무늬로 메워지던 속 → 위는 팔을 뻗은 뒤 원화(BA)의 같은 어깨 망토로, 아래는 뒤 원화 자락의 긴 주름으로
    borrow(D,'cB_BP','cB_BA',((660,545),(745,495),(850,585)),((668,440),(782,378),(880,470)),box=(636,480,870,642));borrow(D,'cB_BP','tB_B',((600,580),(710,585),(610,685)),((702,662),(786,700),(702,738)),box=(590,570,718,690),dark=.92)
    for v,n in (('B',(632,416)),('BP',(672,428)),('BA',(704,292))):backcloth(D,v,n)
    for v in('S','W','SP','SA','F','FP','FA'):chestcloth(D,v)
    sleeve(D);trouser(D)
    borrow(D,'armR_FP','armR_SA',((612,672),(549,642),(638,618)),((540,692),(513,624),(599,668)),box=(530,592,650,716),dark=.80)   # 팔꿈치 안쪽: 옆 원화(SA)의 진짜 소매 주름을 팔꿈치를 도는 방향에 맞춰
    borrow(D,'armR_FP','armR_SA',((505,672),(505,722),(488,700)),((470,640),(476,690),(453,668)),box=(470,664,514,730),dark=.70)
    p=dict(D['tA_FP']);im=p['im'].copy();h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=xx+p['x0'];Y=yy+p['y0'];C=sheetof(p);t=cv2.remap(C,xx+46,yy-6,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);t=t*.62;k=(ss(396-X,0,14)*ss(Y,744,750)*(Y<812))[...,None];d=np.clip(1-edt(im[...,3]>127)/3.,0,1)[...,None]*.6;t=t*(1-d)+INK*d;im[...,:3]=im[...,:3]*(1-k)+t*k;p['im']=im;D['tA_FP']=p   # 확대하며 밋밋한 밝은 색으로 번진 자락 끝: 옆 천의 결로 되돌린다(원본 시트에서는 어두운 끝)
    p=dict(D['armR_FP']);im=p['im'].copy();h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w];d=np.hypot(xx+p['x0']-608,(yy+p['y0']-668)*.8);k=np.where((p['u']>.5)&(yy+p['y0']>600)&(xx+p['x0']>530),.34+.66*ss(d,10,60),1.)[...,None];im[...,:3]*=k;p['im']=im;D['armR_FP']=p   # 접힌 팔꿈치 안쪽은 깊은 그늘
    for v,a,b in (('S',((520,560),(330,840)),((560,715),(330,880))),('W',((610,535),(250,700)),((600,690),(270,780))),('SP',((625,680),(300,850)),((640,820),(260,960))),('SA',((630,610),(200,665)),((610,760),(320,735)))):
        if f'tA_{v}' in D:drape(D,f'tA_{v}',*a)
        if f'tB_{v}' in D:tail(D,f'tB_{v}',*b,(540,690),(300,760))
    borrow(D,'tA_S','tB_B',((545,592),(470,735),(450,655)),((689,651),(803,765),(731,750)),near=26)   # 엎어질 때 가장 넓게 드러나는 등: 뒤 원화 자락의 긴 주름
    if 'tA_F' in D:tail(D,'tA_F',(560,760),(430,880),(545,755),(270,850))
    return D
if __name__=='__main__':
    D=add({});L=[]
    for n,p in D.items():
        q=dict(p)
        if 'hi' in p:q['im']=p['hi']
        else:q['im']=cv2.resize(p['im'],None,fx=2.4,fy=2.4,interpolation=cv2.INTER_CUBIC).clip(0,255)
        L.append((n,q))
    X=PCS.X.all(['F','W']);[L.append((n+' ref',dict(X[n],im=cv2.resize(X[n]['im'],None,fx=2.4,fy=2.4,interpolation=cv2.INTER_CUBIC).clip(0,255)))) for n in ('head_F','head_W','pk_W','pk_F')]
    sheet(L,'/tmp/b72/v/hero2.jpg',z=1.)
