"""원화 고르기와 색 맞추기. 바랜 갈색 칸(공격 옆, 걷기 앞뒤)과 지나치게 붉은 칸(공격 뒤)을 걷기 옆 그림(walk_side6:0)의 색에 맞춘다.
등불(호박빛)과 흰 가면·손은 그대로 두고 옷·머리·띠만 맞춘다."""
import sys,os;sys.path[:0]=['/tmp/b2/lib']
from prep import *
N=23;c,name=B[N];O=f'/tmp/b2/{N}/art';os.makedirs(O,exist_ok=True)
C=dict(S0=('idle_side4',0),SW=('walk_side6',0),SW1=('walk_side6',1),SW2=('walk_side6',2),SW3=('walk_side6',3),SW4=('walk_side6',4),SR=('atk_side6',1),SA=('atk_side6',3),SM=('atk_side6',2),SH=('hit_side3',1),
 F=('atk_down6',0),FW=('walk_down4',0),FW1=('walk_down4',1),FW2=('walk_down4',2),FR=('atk_down6',1),FA=('atk_down6',3),B=('atk_up6',0),BW=('walk_up4',0),BW2=('walk_up4',2),BR=('atk_up6',2),BA=('atk_up6',3))
def cell(s,i):return Image.open(f'{RT}{c}-{name}/{s}.webp').convert('RGBA').crop((i*512,0,i*512+512,512))
def parts(a):
    """옷감인 자리: 등불(밝은 호박빛)과 흰 살·가면을 뺀 곳"""
    L=lab(a);l,A,q=L[...,0],L[...,1]-128,L[...,2]-128;amb=(q>30)&(l>120);pale=(l>150)&(np.hypot(A,q)<26);k=1-cv2.GaussianBlur((amb|pale).astype(np.float32),(0,0),2.2)*1.6;return np.clip(k,0,1)
def tone(a,ref,mx=(30,26,22)):
    m=(a[...,3]>200)&(parts(a)>.9);r=(ref[...,3]>200)&(parts(ref)>.9);A=lab(a);R=lab(ref);qs=np.linspace(2,98,33);o=A.copy();s=[]
    for i in range(3):
        x,y=A[m][:,i],R[r][:,i];p,q=np.percentile(x,qs),np.percentile(y,qs);d=np.clip(np.interp(A[...,i],p,q-p),-mx[i],mx[i]);o[...,i]=A[...,i]+d;s.append((x.mean(),y.mean()))
    k=parts(a)[...,None];o=A*(1-k)+o*k;b=a.copy();b[...,:3]=cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);return b,s
def warm(a,to=27.,w=.85):
    """자홍으로 치우친 띠와 안감을 기준 그림의 붉은 색상각으로 돌린다(살빛과 등불은 채도·색상각으로 가려 둔다)"""
    L=lab(a);x,y=L[...,1]-128,L[...,2]-128;c=np.hypot(x,y);h=np.degrees(np.arctan2(y,x));k=np.clip((c-9)/9,0,1)*np.clip((h+50)/14,0,1)*np.clip((to-h)/5,0,1);h2=np.radians(h+(to-h)*k*w);L=L.copy();L[...,1]=128+c*np.cos(h2);L[...,2]=128+c*np.sin(h2);b=a.copy();b[...,:3]=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);return b
def hue(a):
    L=lab(a);x,y=L[...,1]-128,L[...,2]-128;c=np.hypot(x,y);m=(a[...,3]>200)&(c>26);return np.percentile(np.degrees(np.arctan2(y,x))[m],[10,35,50,65,90]).round(0)
if __name__=='__main__':
    ref=up(cell('walk_side6',0));print('SW',hue(ref))
    for v,(s,i) in C.items():
        a=up(cell(s,i))
        if v not in('SW','SW1','SW2','SW3','SW4'):a,q=tone(a,ref);h0=hue(a);a=warm(a);print(v,h0,hue(a),' '.join(f'{x:.0f}→{y:.0f}' for x,y in q))
        Image.fromarray(a).save(f'{O}/{v}.png')
