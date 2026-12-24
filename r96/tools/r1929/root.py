"""칩 제단 방화벽 — 원화 조각 인형(카드, 떠 있는 몸). 묶음 1 S 닫힌 옆, 2 SA 열린 옆, 3 F 닫힌 앞, 4 FA 열린 앞, 5 B 닫힌 뒤, 6 BA 열린 뒤, 7 SC·8 FC·9 BC 빛이 꺼진 열린 원화(쓰러질 때).
꽃잎 하나 = 뼈 하나(통짜 무게). 눈알(eye)과 눈동자(pup)는 따로."""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b76']
from rig import *
import pcs as PCS
from joints import V as JV,PAR,ZN,PET,ST,BASE,K as JK
from clean import OFF
t0=time.time();D=PCS.X.all();print('조각',len(D),round(time.time()-t0,1),'초')
# ---- 메운 속 다듬기: 바위 제 밝기의 .7 배로 맞추고(너무 검으면 구멍처럼 보인다), 꽃잎이 돌 때 밖으로 비어져 나올 자리는 미리 깎는다
def grid_xy(p,v):
    """조각 칸마다 자른 그림의 x y"""
    h,w=p['im'].shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);return x+p['x0']-OFF[v][0],y+p['y0']-OFF[v][1]
for n,p in list(D.items()):
    a9,v=n.rsplit('_',1)
    if a9=='eye':continue
    p=D[n]=dict(p);im=p['im']=p['im'].copy();X,Y=grid_xy(p,v);cap=p['u']>0;A=im[...,3]>120;own=A&~cap;ty=BASE[v][1];cut=np.zeros(cap.shape,bool)
    if a9 in PET:
        q=own&(Y>ty-16)&(Y<ty+6)
        if q.sum()>40:x0,x1=X[q].min(),X[q].max();m0,m1=dict(S=(75,10),SA=(40,10)).get(v,(44,44));xc=(x0+m0+x1-m1)/2;hw=max((x1-m1-x0-m0)/2,20);cut|=cap&(Y>ty+2)&(Y>ty+2+34*np.sqrt(np.clip(1-((X-xc)/hw)**2,0,1)));cut|=cap&(Y>ty-16)&((X<x0-1)|(X>x1+1))      # 밑동은 둥글게(돌 뒤에 숨는 만큼만)
    r9,g9,b9=(im[...,i] for i in range(3));fl=cap&(np.abs(r9/np.maximum(g9,1)-1.122)<.035)&(np.abs(g9/np.maximum(b9,1)-1.126)<.045)&(r9>50)&(r9<66)      # 식힌 회로 자리가 납작한 잿빛으로 남는다: 둘레 돌빛과 결로 다시 메운다
    if fl.sum()>30:
        fm=cv2.dilate(fl.astype(np.uint8),np.ones((5,5),np.uint8))>0;ok=(A&~fm&((r9-b9)<45)).astype(np.float32);bl=lambda a,s9:cv2.GaussianBlur(a*ok[...,None],(0,0),s9)/np.maximum(cv2.GaussianBlur(ok,(0,0),s9),1e-3)[...,None];lo=bl(im[...,:3],16.);hf=(im[...,:3]-bl(im[...,:3],7.))*ok[...,None];hf=np.roll(hf,(31,43),(0,1));w9=cv2.GaussianBlur(fm.astype(np.float32),(0,0),1.5)[...,None];im[...,:3]=np.clip(im[...,:3]*(1-w9)+(lo+hf*.8)*w9,0,255)
    if n in('pUL_B','pUR_B'):cut|=cap&(Y<612)&(np.abs(X-403)<60)
    if n=='pT_S':cut|=cap&((X>528-np.clip(Y-250,0,99)*.3)|(X<78))
    if n=='pT_B':cut|=cap&((X>668)|(X<112))
    if n=='pUL_SA':cut|=cap&(Y<268)
    if a9 in ST:      # 받침 돌 사이의 메움이 아래로 비어져 나오지 않게
        U=np.zeros(im.shape[:2],bool);h9,w9_=U.shape
        for s9 in ST:m9=PCS.X.own(v,s9);U|=m9[p['y0']:p['y0']+h9,p['x0']:p['x0']+w9_]>0
        yy=np.arange(h9)[:,None];bt=np.where(U.any(0),(U*yy).max(0),0);bt=cv2.erode(bt.astype(np.float32)[None],np.ones((1,25)))[0];cut|=cap&(yy>bt[None]-16)
    if n=='pT_F':cut|=cap&(X>622)
    if n=='core_S':cut|=cap&(X<52)&(Y<560)
    if n=='pUR_F':cut|=cap&(Y<163+(X-222)*.9)
    if n=='pUR_S':cut|=cap&(X<175)&(Y>684)
    if n=='core_SA':cut|=cap&(((X<178)&(Y<668))|((X>556)&(Y>578)))
    if n=='pUR_FA':cut|=(cap&(X>385)&(Y<390))|((X>350)&(Y<440)&(X>350+(440-Y)*.10))
    if n=='pT_FA':cut|=cap&(X>716)
    if n=='core_F':cut|=cap      # 앞 닫힌 원화의 테는 제 그림만 쓰고, 틈으로는 뒤에 깐 열린 원화의 속(back_F)이 보인다
    k=1-np.clip(cv2.GaussianBlur(cut.astype(np.float32),(0,0),1.6)*1.8-.4,0,1);im[...,3]*=k
    ln=(im[...,3]>20).astype(np.uint8);ln=cv2.dilate(cv2.morphologyEx(ln,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)),np.ones((5,5),np.uint8));im[...,3]*=np.where(cap|cut,ln,1)      # 깎은 가장자리에 실처럼 남은 줄을 지운다
    if a9 in PET:      # 깎고 남은 외딴 부스러기를 지운다
        nn,lb,st9,_=cv2.connectedComponentsWithStats((im[...,3]>40).astype(np.uint8));m9=1+int(st9[1:,4].argmax());rm=(lb>0)&(lb!=m9)&(st9[lb,4]<900)
        if rm.any():im[...,3]*=1-cv2.dilate(rm.astype(np.uint8),np.ones((5,5),np.uint8))
    c=im[...,:3];L=c.mean(-1);sel=cap&A&~cut
    if a9!='core' and sel.sum()>200 and own.sum()>200:
        rk=own&((c[...,0]-c[...,2])<60);g=float(np.clip(dict(pT_F=.40,pUL_SA=.8).get(n,.60)*L[rk].mean()/max(L[sel].mean(),1),.75,2.4));e=cv2.distanceTransform(cap.astype(np.uint8),cv2.DIST_L2,3);f=(1+(g-1)*np.clip(e/14,0,1)*np.clip(1.25-e/150,.45,1)*np.clip((ty-6-Y)/20,0,1))[...,None];u=np.clip(cv2.GaussianBlur(cap.astype(np.float32),(0,0),1.5),0,1)[...,None];im[...,:3]=np.clip(c*(1-u)+c*f*u,0,235)
    if a9=='core':lt=own&(L>70)&((c[...,0]-c[...,2])<85)&(n=='core_FA')&(X>688)&(X<722)&(Y>318)&(Y<372);lt=cv2.GaussianBlur(cv2.dilate(lt.astype(np.float32),np.ones((5,5))),(0,0),1.2)[...,None];c=im[...,:3]=c*(1-lt*.72);u=np.clip(cv2.GaussianBlur(cap.astype(np.float32),(0,0),2.),0,1)[...,None];d=cv2.GaussianBlur(c,(0,0),5.);dl=np.minimum(d.mean(-1,keepdims=True),30)*np.array([1.12,.98,.86],np.float32);im[...,:3]=c*(1-u)+(dl+(c-d)*.18)*u      # 테의 속은 결이 거의 없는 어둠으로
p=D['core_S'];cap=p['u']>0;h,w=cap.shape;t=cv2.resize(D['pUR_S']['im'][170:330,250:350,:3],(w,h),interpolation=cv2.INTER_CUBIC);t=np.minimum(t.mean(-1,keepdims=True),90)*np.array([.60,.49,.41],np.float32);u=np.clip(cv2.GaussianBlur(cap.astype(np.float32),(0,0),2.),0,1)[...,None];p['im'][...,:3]=p['im'][...,:3]*(1-u)+t*u      # 옆 속의 납작한 메움에 돌결
# ---- 눈 둘레 테는 가운데가 뚫려 있다: 눈알이 보이던 자리를 도려낸다(속 메움이 눈을 가리지 않게)
for v in('F','FA','SA'):
    p=D['core_'+v];y,x=p['y0'],p['x0'];h,w=p['im'].shape[:2];m=PCS.X.own(v,'eye')[y:y+h,x:x+w].astype(np.float32);D['hole_'+v]=p=dict(p);p['im']=p['im'].copy();p['im'][...,3]*=1-np.clip(cv2.GaussianBlur(m,(0,0),1.2)*1.6-.3,0,1)
# ---- 닫힌 앞 뒤에 까는 눈구멍 받침(back_F = core_FA): 꽃잎이 다 떨어지면 드러나므로, 납작한 메움에 돌결을 입히고 가장자리를 깨진 돌처럼 거칠게 한다
p=D['core_FA']=dict(D['core_FA']);im=p['im']=p['im'].copy();cap=p['u']>0;h,w=cap.shape;src9=D['pT_FA']['im'][70:190,150:270,:3];t=np.tile(np.hstack([np.vstack([src9,src9[::-1]]),np.vstack([src9,src9[::-1]])[:,::-1]]),(h//240+1,w//240+1,1))[:h,:w];u=np.clip(cv2.GaussianBlur(cap.astype(np.float32),(0,0),2.5),0,1)[...,None]
e9=cv2.distanceTransform((im[...,3]>120).astype(np.uint8),cv2.DIST_L2,5);r9=np.random.RandomState(7);N9=cv2.resize(r9.rand(h//22+2,w//22+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)+.35*cv2.resize(r9.rand(h//7+2,w//7+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR);lit=np.clip(1.25-e9/60,.55,1.25)[...,None];im[...,:3]=im[...,:3]*(1-u)+np.minimum(t.mean(-1,keepdims=True),100)*np.array([.74,.58,.47],np.float32)*lit*u;im[...,3]=np.where(cap,im[...,3]*np.clip((e9-20*N9)/1.6,0,1),im[...,3])
h9_=D['hole_FA'];a0=h9_['im'][...,3].copy();h9_['im']=im.copy();h9_['im'][...,3]=np.minimum(a0,im[...,3])      # 열린 앞 원화의 눈 둘레 테도 같은 돌결로
# ---- 눈: 눈동자를 떼어 따로 두고, 그 자리는 홍채 결을 안쪽으로 접어 메운다
def disk_xy(p,cx,cy):
    h,w=p['im'].shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);return x+p['x0']-cx,y+p['y0']-cy
def iris(n,c,r0,r1):
    """r0 안쪽을 r0~r1 의 결로 메운다"""
    p=D[n]=dict(D[n]);im=p['im']=p['im'].copy();ox,oy=OFF[n.split('_')[1]];cx,cy=c[0]+ox,c[1]+oy;X,Y=disk_xy(p,cx,cy);r=np.hypot(X,Y);th=np.arctan2(Y,X);q=r0+(r0-r)*(r1-r0)/r0;mx=(cx-p['x0']+q*np.cos(th)).astype(np.float32);my=(cy-p['y0']+q*np.sin(th)).astype(np.float32);g=cv2.remap(cv2.GaussianBlur(im[...,:3],(0,0),1.2),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);w=np.clip((r0+4-r)/8,0,1)[...,None];k=(.62+.38*np.clip(r/r0,0,1))[...,None];im[...,:3]=im[...,:3]*(1-w)+g*k*w
SPOT=dict(F=(404.5,430),FA=(571,487))
def calm():
    """닫힌 앞 원화의 눈에 뭉친 네모난 주황 얼룩을, 열린 원화의 같은 눈 결을 그 자리 밝기에 맞춰 옮겨 다듬는다"""
    p=D['eye_F']=dict(D['eye_F']);im=p['im']=p['im'].copy();q=D['eye_FA'];cx,cy=SPOT['F'][0]+OFF['F'][0],SPOT['F'][1]+OFF['F'][1];X,Y=disk_xy(p,cx,cy);r=np.hypot(X,Y);k=147/167.;mx=(SPOT['FA'][0]+OFF['FA'][0]+X*k-q['x0']).astype(np.float32);my=(SPOT['FA'][1]+OFF['FA'][1]+Y*k-q['y0']).astype(np.float32);g=cv2.remap(q['im'][...,:3],mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    c=im[...,:3];R,G,Bl=c[...,0],c[...,1],c[...,2];hot=((R>225)&(Bl<62)&(G<160)&(r<156)&(r>52)).astype(np.float32);hot=np.clip(cv2.GaussianBlur(cv2.dilate(hot,np.ones((5,5))),(0,0),5.)*2.2,0,1)
    ok=(hot<.05)&(r<156)&(r>52);kk=ok.astype(np.float32);b=lambda a:cv2.GaussianBlur(a*kk[...,None],(0,0),34.)/np.maximum(cv2.GaussianBlur(kk,(0,0),34.),1e-3)[...,None];g2=g*np.clip(b(c)/np.maximum(b(g),1),.5,1.6);w=np.maximum(hot,.38*(r<160)*(r>40))[...,None];im[...,:3]=c*(1-w)+np.clip(g2,0,250)*w
def round_eye():
    """옆 눈: 열린 옆 원화의 눈알을 둥근 테로 다듬어 닫힌 옆에도 같이 쓴다(메운 꼬리를 떼어 낸다)"""
    p=D['eye_SA']=dict(D['eye_SA']);X,Y=grid_xy(p,'SA');e=np.hypot((X-690)/85,(Y-527)/133);im=p['im']=p['im'].copy();c=im[...,:3];ok=(im[...,3]>200)&(p['u']<=0)&((c[...,0]-c[...,2])>70);i=cv2.distanceTransform((~ok).astype(np.uint8),cv2.DIST_L2,5);gx=np.zeros_like(c);sm=ok.astype(np.float32)
    for sg in(3.,8.,20.,60.):w=cv2.GaussianBlur(sm,(0,0),sg);f=cv2.GaussianBlur(c*sm[...,None],(0,0),sg)/np.maximum(w,1e-4)[...,None];m=(gx.sum(-1)==0)&(w>.04);gx[m]=f[m]
    k=np.clip(i/2.5,0,1)[...,None];c=c*(1-k)+gx*k;im[...,:3]=c*(1-.55*np.clip((e-.90)/.10,0,1))[...,None];im[...,3]=255*np.clip((1.0-e)*34,0,1)
def inner():
    """열린 앞 원화의 꽃잎 틈 뒤에 까는 어두운 속 한 겹(배경이 뚫려 보이지 않게)"""
    q=D['core_FA'];X,Y=grid_xy(q,'FA');rx,ry=288,212;h,w=2*ry+1,2*rx+1;y,x=np.mgrid[-ry:ry+1,-rx:rx+1].astype(np.float32);e=np.hypot(x/rx,y/ry);t=cv2.resize(D['pT_FA']['im'][60:200,120:300,:3],(w,h),interpolation=cv2.INTER_CUBIC);t=np.minimum(t.mean(-1,keepdims=True),70)*np.array([.44,.36,.30],np.float32);D['dark_FA']=dict(n='dark_FA',PX=400.,x0=571+OFF['FA'][0]-rx,y0=478+OFF['FA'][1]-ry,im=np.dstack([t,np.clip((1-e)*60,0,1)*255]).astype(np.float32),h=np.zeros((h,w),np.float32),u=np.zeros((h,w),np.float32),A=None,B=None)
def pupil():
    """눈동자: 열린 앞 원화의 둥근 눈동자를 떠서 네 원화에 단다. 옆에서는 눈알 앞 끝에 비스듬히 눌린 타원으로"""
    q=D['eye_FA'];ox,oy=OFF['FA'];cx,cy=571+ox-q['x0'],485+oy-q['y0'];r9=54;n=2*r9+1;Y,X=np.mgrid[-r9:r9+1,-r9:r9+1].astype(np.float32);c=cv2.remap(q['im'][...,:3],(X+cx).astype(np.float32),(Y+cy).astype(np.float32),cv2.INTER_LINEAR);r=np.hypot(X,Y);al=np.clip((44-r)/6,0,1);o={}
    for v,(px,py),kx,ky in (('F',JK['F']['pup'][0],1.10,1.10),('FA',JK['FA']['pup'][0],1.,1.),('S',JK['S']['pup'][0],.36,1.08),('SA',JK['SA']['pup'][0],.36,1.)):
        im=np.dstack([c*al[...,None],al*255]);im=cv2.resize(im,(max(6,round(n*kx)),round(n*ky)),interpolation=cv2.INTER_AREA);A=im[...,3:]/255;im[...,:3]/=np.maximum(A,.02);h,w=im.shape[:2];ox,oy=OFF[v];D['pup_'+v]=dict(n='pup_'+v,PX=400.,x0=px+ox-w/2,y0=py+oy-h/2,im=im.astype(np.float32),h=np.zeros((h,w),np.float32),u=np.zeros((h,w),np.float32),A=None,B=None)
pupil();calm();round_eye();inner();D.pop('eye_S');iris('eye_F',(405,430),56,96);iris('eye_FA',(571,485),45,84)
def back(v,c,rx,ry,src,sd):
    """옆·뒤 열린 원화 뒤에 까는 어두운 돌 속(꽃잎이 크게 벌어져도 배경이 뚫려 보이지 않게). 가장자리는 깨진 돌처럼 거칠게"""
    h,w=2*ry+1,2*rx+1;y,x=np.mgrid[-ry:ry+1,-rx:rx+1].astype(np.float32);r9=np.random.RandomState(sd);N9=cv2.resize(r9.rand(h//40+2,w//40+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)+.4*cv2.resize(r9.rand(h//11+2,w//11+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR);e=np.hypot(x/rx,y/ry)+.13*N9;t=cv2.resize(src,(w,h),interpolation=cv2.INTER_CUBIC);t=np.minimum(t.mean(-1,keepdims=True),84)*np.array([.52,.42,.34],np.float32)*np.clip(1.25-.75*e,.5,1.2)[...,None]
    D['dark_'+v]=dict(n='dark_'+v,PX=400.,x0=c[0]+OFF[v][0]-rx,y0=c[1]+OFF[v][1]-ry,im=np.dstack([t,np.clip((1-e)*50,0,1)*255]).astype(np.float32),h=np.zeros((h,w),np.float32),u=np.zeros((h,w),np.float32),A=None,B=None)
back('SA',(425,592),300,196,D['pT_FA']['im'][60:200,120:300,:3],3);back('BA',(600,745),300,170,D['pT_FA']['im'][60:200,120:300,:3],5)
# ---- 빛이 꺼진 한 벌(SC FC BC): 열린 원화의 회로와 눈을 식은 돌로 바꾼 것. 쓰러질 때 깜박이며 이쪽으로 넘어간다
COLD=dict(SA='SC',FA='FC',BA='BC')
def cold(n,p):
    a9=n.rsplit('_',1)[0];p=dict(p);im=p['im']=p['im'].copy();c=im[...,:3];r,g,b=c[...,0],c[...,1],c[...,2];L=c.mean(-1,keepdims=True)
    if a9 in('eye','pup'):
        d=L-cv2.GaussianBlur(L,(0,0),14.)[...,None];im[...,:3]=np.clip(L*.44+d*1.0,0,130)*np.array([1.06,.82,.61],np.float32)+np.array([8,5,4],np.float32);return p
    o=np.clip(((r-b)/np.maximum(r,1)-.60)/.12,0,1)*np.clip((r-92)/40,0,1);o=cv2.GaussianBlur(cv2.dilate(o,np.ones((3,3),np.uint8)),(0,0),1.)[...,None];im[...,:3]=(c*(1-o)+(np.minimum(L,130)*np.array([.52,.36,.27],np.float32)+np.array([8,4,3],np.float32))*o)*np.array([.90,.91,.93],np.float32);return p
def trim(p,sd):
    """떨어진 꽃잎: 원화 밖으로 메운 속은 조금만 남기고 깨진 돌처럼 거칠게 끊는다"""
    im=p['im'];own=((p['u']<=0)&(im[...,3]>120)).astype(np.uint8);h,w=own.shape;r9=np.random.RandomState(sd);N9=cv2.resize(r9.rand(h//16+2,w//16+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)+.4*cv2.resize(r9.rand(h//6+2,w//6+2).astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR);e=cv2.distanceTransform(1-own,cv2.DIST_L2,5);im[...,3]*=np.clip((6+16*N9-e)/1.6,0,1);return p
for n in list(D):
    a9,v=n.rsplit('_',1)
    if v in COLD and a9!='dark' and not(a9=='core' and v=='FA'):D[f'{a9}_{COLD[v]}']=trim(cold(n,D[n]),len(n)*7+ord(n[1])) if a9 in PET else cold(n,D[n])
for a,b in COLD.items():JV[b]=JV[a];ZN[b]=ZN[a];PCS.ORDER[b]=PCS.ORDER[a];OFF[b]=OFF[a]
JB=lambda j:{n:j[n] for n in PAR}
B=Boss('/tmp/b76',JV,D,PAR,JB,{});C=B.C
BIG=dict(eye=1.15,pup=1.3,core=.72,st1=.95,st2=1.,st3=.95)
BIG.update(hole=.95,dark=.3)
def scale(n):p,v=n.rsplit('_',1);return .74*BIG.get(p,1.)*(1.04 if len(v)==1 else 1.)*(.50 if v in('SC','FC','BC') else 1.)
FE=dict(fe0=chip(D,'st1_S',z=.42,h=.26),fe1=chip(D,'pLL_S',z=.40,h=.22),fe2=chip(D,'st3_F',z=.40,h=.20))
B.pack(scale,FE,g=.90,top=1.36)
KH=dict(eye=1.,core=1.);GS=dict(eye=24,pup=20,core=40,pT=34,pUR=34,pUL=34,pLR=32,pLL=30,st1=28,st2=28,st3=28)
def P(n,v,src=None,z=None,slot=None,name=None,**k):
    sv=src or v;q=f'{n}_{sv}';q=f'hole_{sv}' if n=='core' and not src and f'hole_{sv}' in D else q
    if q not in D:return
    b=n;C.plate(q,sv,B.SLOT[v] if slot is None else slot,ZN[v][n] if z is None else z,{b:1.},gs=GS[n]*1.05,kh=KH.get(n,1.),name=name or f'{n}_{v}',**k)
for v in JV:
    for n in PCS.ORDER[v]:P(n,v,src='SA' if (n,v)==('eye','S') else None)      # 닫힌 옆: 열린 옆의 눈알을 조금 키워 바위 앞으로 내민다(joints 의 S eye)
    P('pup',v)
C.plate('dark_SA','SA',B.SLOT['SA'],-.13,{'core':1.},gs=60,name='dark_SA');C.plate('dark_BA','BA',B.SLOT['BA'],-.13,{'core':1.},gs=60,name='dark_BA')
C.plate('dark_BA','BA',B.SLOT['B'],-.13,{'core':1.},gs=60,name='dark_B')
C.plate('dark_SA','SA',B.SLOT['SC'],-.13,{'core':1.},gs=60,name='dark_SC');C.plate('dark_BA','BA',B.SLOT['BC'],-.13,{'core':1.},gs=60,name='dark_BC')
C.plate('eye_FC','FC',B.SLOT['BC'],-.10,{'eye':1.},gs=28,name='eye_BC',tint=.80,off=(JV['BC']['eye'][0][0]-JV['FC']['eye'][0][0],JV['BC']['eye'][0][1]-JV['FC']['eye'][0][1]-(ZN['B']['eye']-ZN['F']['eye'])*0))      # 뒤에서 볼 때: 꽃잎이 다 떨어지면 드러나는 식은 눈알
# 빌려 온 것: 닫힌 옆에는 먼 쪽 위 꽃잎(열린 원화의 것)이 가까운 꽃잎 뒤에 숨어 있다가 벌어질 때 나온다. 닫힌 옆·앞의 속은 열린 원화의 테로 받친다
P('pUL','S',src='SA');P('core','S',src='SA',z=-.09,name='back_S',tint=.8,off=(48,-6));P('core','F',src='FA',z=-.075,name='back_F',tint=.85)
C.plate('dark_FA','FA',B.SLOT['FA'],-.16,{'core':1.},gs=60,name='dark_FA')
if __name__=='__main__':
    import boss_mo as MO
    A=[0,1,2];X=dict(card=dict(rest={v:{} for v in B.VIS},keep='^(hips)',aim=.30,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7),grow=['hips','eye','pup','core',*PET,*ST]),hover=dict(r=.46,a=.36,y=1.2),suns=dict(uv=[0,0,0,0],clips={}),
        shed=dict(atk1=[[.87,3,['pUR','pLR'],1,.7,A]],atk2=[[.87,6,['st1','st2','st3'],0,1.1,A]],cast=[[.99,4,['pUR','pUL'],0,1.1,A]],hit=[[.03,3,['pT','pUR'],-1,.7,A]],death=[[.05,3,['pT'],-1,.7,A],[.95,5,['st1','st3'],0,.9,A]]))
    B.save(MO,[],X,reach=(),kick=[('chest',-.4,14,.30)])
