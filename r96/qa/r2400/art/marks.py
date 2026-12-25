"""R2410 기억사수 폭격 조준(16칸)과 헌터 분대의 불씨 자국·발밑 그을음(8칸씩 되풀이). 칸 규격은 halos.py 와 같다(256×152, 한 줄 8칸)
python3 marks.py <출력 폴더> [gunner,hunter,slayer]"""
import sys,math,os,time
from themes import *
from skills import gr,fit
W,H=256,152
COB=('#04081a','#17348f','#467cff','#dcebff'); EMB=('#0c0504','#7a1f08','#ff6028','#ffc070')
TOR=lambda x,y,z,ph,sd,c: noise(sd,x+.21*math.cos(ph),y+z+.21*math.sin(ph),c)-.5   # 되풀이되는 잡음(위상이 한 바퀴)
def aim(i,N=16):
    """기억 소거 폭격의 조준: 떨어질 한 점에서 뻗은 실금이 처음부터 이어져 있고, 푸른 불이 금을 타고 바깥에서 그 점으로 달려든다"""
    u=i/(N-1); x,y,r,t=gr(W,H,.5,.5,W*.46); C=Cell(W,H); R=np.random.default_rng(2410); n=noise(2411,x*.8+2,y*1.6+2,6)-.5; K=11
    C.over(hexc('#03050d'),smooth(.10+.30*u,.02,r+n*.25)*(.45+.4*u)); head=.70-.70*u**.9; ALL=[]; LIT=[]; HOT=[]
    def run(a,s0,s1,wid,p=None,seed=0,far=0.):   # 금 한 갈래: s0(안) → s1(바깥 끝, 뾰족)
        q=np.random.default_rng(seed); m=max(4,int((s1-s0)*17)); P=[p or (0.,0.)]; b=a
        for k in range(1,m+1):
            s=s0+(s1-s0)*k/m; b+=q.normal(0,.25)*(1 if k<m else .3); b+=(a-b)*.18; st=(s1-s0)/m; z=(P[-1][0]+math.cos(b)*st,P[-1][1]+math.sin(b)*st); w=wid*(.45+.55*(1-s))*(1-.34*smooth(.42,.08,s))*min(1,(s1-s)/.22+.3)
            e=(P[-1][0],P[-1][1]*.5,z[0],z[1]*.5,w); ALL.append(e); v=s+far
            if v>=head: LIT.append(e)
            if head-.02<=v<head+.16: HOT.append(e)
            P.append(z)
        return P,b
    for k in range(K):
        a=k/K*TAU+R.uniform(-.12,.12); end=R.uniform(.80,.94) if k%3 else R.uniform(.62,.74); P,_=run(a,0.,end,1.,seed=100+k)
        for f in range(2 if k%3 else 1):
            j=int(len(P)*R.uniform(.38,.62) if f==0 else len(P)*R.uniform(.66,.8)); s=j/(len(P)-1)*end; sg=1 if (k+f)%2 else -1; run(a+sg*R.uniform(.5,.85),s,min(.93,s+R.uniform(.2,.34)),.62,P[j],seed=200+k*7+f)
    def line(S,w):   # 굵기가 갈래마다 다르므로 갈래 굵기만큼 빼서 잰다
        if not S: return 0*x
        D=dist_segs(x,y,S); return smooth(w*1.35,w*.7,D)
    C.over(hexc(COB[0]),line(ALL,.019)*.92)
    L=line(LIT,.0105); C.over(ramp(np.clip(.75-.35*r+.25*u+n*.5,0,1),[(0,'#1a48ff'),(.6,'#2c66ff'),(1,'#5488ff')]),L)
    C.over(hexc('#a4c6ff'),line(HOT,.0085)*.95); C.over(hexc('#bcd6ff'),line(LIT,.0042)*np.clip(1.1-r*2.2,0,1)*u)
    if u>.8: k=(u-.8)/.2; q=np.hypot(x,y*1.8)+np.abs(n)*.10; C.over(hexc(COB[2]),smooth(.17*k+.02,.03,q)*.8*k); C.over(hexc('#e8f1ff'),smooth(.085*k+.012,.02,q)*k)   # 다 모인 순간 그 점이 한 번 밝아진다
    return C
def ember(i,N=8):
    """진 선: 사냥꾼과 분신을 잇는 불탄 금. 재가 갈라진 틈에서 불씨가 숨 쉬고 작은 불꽃이 인다(왼쪽 끝 → 오른쪽 끝)"""
    ph=i/N*TAU; x,y=gr(W,H,.5,.5,W*.5)[:2]; C=Cell(W,H); b=(noise(2431,x*.9+1,np.zeros_like(x)+.3,5)-.5)*.13; q=y-b; n=noise(2432,x*2.2,y*3,8)-.5; fl=TOR(x*1.6,y*1.2,0,ph,2433,6)
    end=smooth(1.,.9,np.abs(x)); w=(.05+.035*np.sin(x*7+1)+.03*n)*end; C.over(hexc('#0a0403'),smooth(w*1.7+.035,w*.5,np.abs(q)+np.abs(n)*.05)*.82*end)
    up=np.clip(-q,0,1); lick=smooth(.30,.0,up/np.maximum(.10+.30*np.clip(fl+.18,0,1),.02)-.2+np.abs(n)*.5)*(q<.02)*smooth(.02,.22,fl+.1+.35*n)*end
    C.over(ramp(np.clip(1.05-up*5+fl*.8,0,1),[(0,EMB[1]),(.55,EMB[2]),(1,EMB[3])]),lick*.9)
    c=np.exp(-(np.abs(q+n*.05)/(.010+.012*np.clip(fl+.5,0,1)))**2)*end*smooth(-.42,.05,fl+n*.5); C.over(hexc(EMB[2]),np.clip(c*1.3,0,1)); C.over(hexc(EMB[3]),smooth(.72,1.,c))
    R=np.random.default_rng(77)
    for k in range(11):
        z=(R.uniform(0,1)+i/N)%1; px=R.uniform(-.92,.92)+.03*math.sin(z*TAU+k); py=-.04-z*R.uniform(.18,.4); s=R.uniform(.010,.019)*(1-z*.6); d=np.hypot((x-px),(y-py)*.7); C.over(hexc(EMB[2]),smooth(s*1.6,s*.6,d)*(1-z)); C.over(hexc(EMB[3]),smooth(s*.8,s*.2,d)*(1-z))
    return C.grow(1.1,EMB[0],.6)
def scorch(i,N=8):
    """분신의 발밑: 끊긴 그을음과 불씨 띠, 타다 만 깃털 셋. 닫힌 고리가 아니다"""
    ph=i/N*TAU; x,y,r,t=gr(W,H,.5,.5,W*.46); C=Cell(W,H); n=noise(2441,x*1.1+2,y*2.2+1,7)-.5; fl=TOR(t/TAU*3,r*.5,0,ph,2443,6)
    C.over(hexc('#0a0403'),smooth(.8,.2,r+n*.8)*.72*smooth(-.35,.1,n+.2))
    for k,(a0,L,w) in enumerate(((.7,.62,.11),(2.9,.5,.085),(4.75,.44,.075))):
        dl=(t-a0+np.pi)%TAU-np.pi; z=np.clip(dl/L,-1,1); tp=np.clip(1-np.abs(z)**1.8,0,1); R0=.72+n*.16; d=np.abs(r-R0)/np.maximum(w*tp,1e-3); m=smooth(1.,.45,d+np.abs(n)*.6)*(np.abs(dl)<L); C.over(hexc('#120605'),m*.9); g=smooth(.75,.1,d+n*.8-fl*.7)*(np.abs(dl)<L)*tp; C.over(ramp(np.clip(g,0,1),[(0,EMB[1]),(.6,EMB[2]),(1,EMB[3])]),smooth(.15,.6,g)*.95)
    for k,(px,py,th) in enumerate(((-.52,.10,.5),(.38,.24,-.4),(.22,-.27,2.5))):
        X=((x-px)*math.cos(th)+(y-py)*1.6*math.sin(th))/.19; Y=(-(x-px)*math.sin(th)+(y-py)*1.6*math.cos(th))/.19-.12*X*X+.06; w=.25*np.clip(1-X*X,0,1)**.6*(1-.25*X)-.06*smooth(.5,.95,np.abs(np.sin(X*11+np.abs(Y)*8))); m=smooth(0,.07,w-np.abs(Y)); C.over(ramp(np.clip(.35+.5*X+fl*.6-np.abs(Y),0,1),[(0,'#1c0a08'),(.5,'#5a1c12'),(.85,EMB[2]),(1,EMB[3])]),m)
    R=np.random.default_rng(91)
    for k in range(8):
        z=(R.uniform(0,1)+i/N)%1; a=R.uniform(0,TAU); px,py=math.cos(a)*.66,math.sin(a)*.33-z*.24; s=R.uniform(.012,.02)*(1-z*.6); d=np.hypot(x-px,(y-py)*.7); C.over(hexc(EMB[2]),smooth(s*1.6,s*.6,d)*(1-z)); C.over(hexc(EMB[3]),smooth(s*.8,s*.2,d)*(1-z))
    return C.grow(1.1,EMB[0],.6)
def sword():
    """슬레이어 성혈검우의 떨어지는 칼(assets/r947/slayer-sword-fall.webp, Dots) 둘레의 어두운 핏빛 테. 칼 몸 자리는 비워 두어 겹쳐 그려도 칼의 투명도가 오르지 않는다"""
    from PIL import Image,ImageFilter
    A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../runtime-text/assets/r947/slayer-sword-fall.webp'); al=Image.open(A).convert('RGBA').split()[3]; w,h=al.size; a=np.asarray(al,np.float32)/255
    big=al.resize((w*2,h*2),3); m=np.asarray(big.filter(ImageFilter.GaussianBlur(3.2)).resize((w,h),3),np.float32)/255; rim=smooth(.10,.34,m)*(1-a); return Image.fromarray((np.dstack([np.ones((h,w,3),np.float32)*hexc('#1c0206'),rim])*255+.5).astype(np.uint8))
SETS=dict(gunner=lambda:[aim(i) for i in range(16)],hunter=lambda:[ember(i) for i in range(8)]+[scorch(i) for i in range(8)])
if __name__=='__main__':
    if len(sys.argv)<3 or 'slayer' in sys.argv[2]: sword().save(f'{sys.argv[1]}/slayer-sword-rim.webp',quality=90,method=6)
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else SETS):
        if k not in SETS: continue
        t=time.time(); o=f'{sys.argv[1]}/{k}.webp'; fit([q.image() for q in SETS[k]()],8,o); print(k,os.path.getsize(o)//1024,'KB',round(time.time()-t),'s')
