"""환수검 모조체 조각: 겹침 순서와 볼록함만 적으면 ext.py 가 관절 속까지 만든다. 칼·고리·늘어진 쇠사슬은 master.py 에서 따로 만든다.
뼈 팔은 가늘어서 저절로 메우면 덩어리가 된다 → 어깨·팔꿈치 속은 뼈 굵기의 띠(band)로만 잇는다."""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b70']
import seg as SG
from ext import *
from joints import V as JV,RAW
PX={v:j['PX'] for v,j in JV.items()}
class Ext7(Ext):
    """나눈 자리에서 고리의 푸른 빛이 묻은 칸을 뺀다(뼈와 갑옷은 모두 따뜻하거나 무채색이라 색으로 갈린다)"""
    LV={}
    def lav(s,v):
        if v not in s.LV:
            a=s.pic(v);c=a[...,:3];m=(c[...,2]-c[...,0]>13)&(c.max(-1)>88);m|=(c[...,2]-c[...,0]>7)&(c.min(-1)>150);m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8));s.LV[v]=cv2.dilate(m,np.ones((3,3),np.uint8))>0
        return s.LV[v]
    ORB=dict(S=(997.,637.,50.),F=(987.,651.,48.),B=(373.,633.,44.5))      # 구슬의 둥근 테: 뒤의 손목 조각에 묻은 붉은 테를 구슬에 돌려준다
    def own(s,v,n):
        a,l=s.lab(v);m=l==a.index(n)
        if v in s.ORB and n in('handL','mfL'):
            cx,cy,r=s.ORB[v];y,x=np.mgrid[0:l.shape[0],0:l.shape[1]];d=(l==a.index('mfL'))&(np.hypot(x-cx,y-cy)<r);m=m|d if n=='handL' else m&~d
        return m if n in('handL','fx') else m&~s.lav(v)
    def get(s,v,n):
        """원화 바깥 둘레는 원화의 부드러운 투명도를 그대로 쓴다(둘레에 톱니 같은 먹점이 남지 않게). 메운 속은 그대로"""
        p=super().get(v,n);y,x=p['y0'],p['x0'];h,w=p['im'].shape[:2];A=s.pic(v)[y:y+h,x:x+w,3];c=cv2.dilate(cv2.morphologyEx((p['u']>0).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),np.ones((3,3),np.uint8))>0;p['im'][...,3]=np.where(c,p['im'][...,3],np.minimum(p['im'][...,3],np.clip(A/255*1.2-.1,0,1)*255));return p
FAR_=['handL','foreL','armL','cloth','mhL','mfL','maL','mhR','mfR','maR','uhL','ufL','uaL','uhR','ufR','uaR','cUR','cMR','cUL','cOL','cML']
S_=['head','handR','wpn','foreR','pdR','armR','pdL','neck','low','torso','lum']+FAR_
D_=['head','handR','handL','wpn','foreR','foreL','pdR','armR','pdL','armL','neck','low','torso','lum','cloth']
B_=['neck','head','handR','wpn','foreR','pdR','pdL','armR','low','torso','lum']+FAR_
K_=['head','handR','wpn','foreR','pdR','pdL','armR','handL','foreL','armL','neck','torso','lum','low','cloth','uhL','ufL','uaL','mhR','mfR','maR','uhR','ufR','uaR']
ORDER={**{v:S_ for v in('S','SQ','SP','SA','SD','F','FP','FA')},'FD':D_,**{v:B_ for v in('B','BP','BA','BX')},'K0':K_,'K':K_}
OPT=dict(head=dict(R=62,D=.10,d=0,open=1),neck=dict(R=20,D=.03,d=26,over=['head']),torso=dict(R=74,D=.09,d=20,over=['head','neck','lum','low']),
 lum=dict(R=22,D=.04,d=0),low=dict(R=80,D=.08,d=12,over=['handR','foreR','wpn']),cloth=dict(R=80,D=.07,d=72,open=0),
 pdR=dict(R=44,D=.07,d=14,over=['head','foreR','handR']),pdL=dict(R=34,D=.055,d=14,over=['head']),
 handL=dict(R=46,D=.09,d=0,open=1),handR=dict(R=18,D=.035,d=0,open=0),wpn=dict(R=20,D=.03,d=0,open=0))
BONE=('armR','armL','uaR','uaL','maR','maL','foreR','foreL','ufR','ufL','mfR','mfL')
for a in BONE:OPT[a]=dict(R=15,D=.03,d=0,open=0,dark=.72)
for a in('uhR','uhL','mhR','mhL'):OPT[a]=dict(R=16,D=.03,d=0,open=0)
for a in('cUR','cMR','cUL','cOL','cML'):OPT[a]=dict(R=8,D=.012,d=0,open=0,q=0)
TRK=('low','cloth','wpn')
SK={f'{n}_{v}' for v in('S','SQ','SA','SD','F','FP','FA','FD','BP','BA','BX') for n in TRK}|{'wpn_SP','wpn_B','cML_F'}
SK|={f'{n}_{v}' for v in('SQ','SP','SA','SD') for n in('head','neck','torso','lum','pdL')}|{f'{n}_{v}' for v in('FP','FA','FD') for n in('neck','torso','lum','pdL')}|{f'{n}_{v}' for v in('BP','BA','BX') for n in('neck','torso','lum','pdL')}
EDIT={}
if os.path.exists('/tmp/b70/edit.py'):exec(open('/tmp/b70/edit.py').read())
X=Ext7(SG,'/tmp/b70/w',PX,ORDER,OPT,EDIT,skip=SK,tag='e70d')
# ---- 뼈 띠: 어깨 관절 → 보이는 뼈의 시작, 보이는 끝 → 팔꿈치·손목
def tube(p,q,w0,w1,n=6):
    """p→q 를 잇는 곧은 띠. 옆선을 여러 점으로 적어 둥글려도 굵기가 그대로다"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;L=max(np.linalg.norm(d),1e-6);d/=L;e=np.array([-d[1],d[0]]);t=np.linspace(0,1,n);return [tuple(p+(q-p)*u-e*(w0+(w1-w0)*u)) for u in t]+[tuple(p+(q-p)*u+e*(w0+(w1-w0)*u)) for u in t[::-1]]
def band(v,n):
    a,b=(np.array(q,float) for q in RAW[v][n]);k=PX[v]/390.;own=X.own(v,n);c,m,st,_=cv2.connectedComponentsWithStats(own.astype(np.uint8),connectivity=8)
    if c<2:return {}
    own=m==1+int(np.argmax(st[1:,4]));ys,xs=np.where(own);d=b-a;L=np.linalg.norm(d);d/=L;e=np.array([-d[1],d[0]]);P=np.stack([xs,ys],-1)-a;t=P@d;s=P@e;t0,t1=np.percentile(t,[2,98]);U=[];C=[]
    def end(x0,x1):
        z=s[(t>=x0)&(t<=x1)]
        return ((np.percentile(z,8)+np.percentile(z,92))/2,(np.percentile(z,92)-np.percentile(z,8))/2) if len(z)>8 else (0.,9*k)
    up=n[:3]=='arm' or n[1]=='a'
    if up and t0>6*k:
        c0,w0=end(t0+2*k,t0+12*k);w0=min(max(w0,8*k),12*k);U.append(tube(a,a+d*(t0+10*k)+e*c0,min(10*k,w0),w0*.94));C.append((a[0],a[1],12*k))
    if not up and t0>3*k:c0,w0=end(t0+2*k,t0+12*k);U.append(tube(a-d*2*k,a+d*(t0+9*k)+e*c0,min(w0,10*k),w0*.94))
    if t1<L+(6*k if not up else 1*k):c1,w1=end(t1-12*k,t1-2*k);w1=min(w1,10*k);U.append(tube(a+d*(t1-8*k)+e*c1,b+d*(9*k if not up else 3*k),w1*.94,w1*.85))
    return dict(under=U,caps=C)
for v in ORDER:
    ns=X.names(v)
    for n in BONE:
        if n in ns:q=band(v,n);z=EDIT.setdefault((v,n),{});z['under']=list(z.get('under',()))+q.get('under',[]);z['caps']=list(z.get('caps',()))+q.get('caps',[])
    if 'lum' in ns:   # 허리뼈: 갈비 속과 골반 속으로 뼈 기둥을 잇는다
        a,b=(np.array(q,float) for q in RAW[v]['spine']);k=PX[v]/390.;d=(b-a)/np.linalg.norm(b-a);z=EDIT.setdefault((v,'lum'),{});z.setdefault('under',[tube(a-d*34*k,b+d*46*k,20*k,20*k,8)])
    if 'neck' in ns and v not in('K0','K'):
        a,b=(np.array(q,float) for q in RAW[v]['neck']);k=PX[v]/390.;d=(b-a)/np.linalg.norm(b-a);z=EDIT.setdefault((v,'neck'),{});z.setdefault('under',[tube(b-d*10*k,b+d*24*k,15*k,15*k)])
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=X.all(vs);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
