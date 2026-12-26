"""R2412 윤서하 '겹친 시간'의 톱니: 언 땅에 반쯤 박혀 갈리는 검은 쇠 톱니 한 쌍과 꽂힌 시계 바늘. 8칸 되풀이(256×152, 한 줄)
python3 gears.py <출력 폴더>"""
import sys,math,os,time
from themes import *
from skills import gr,fit
W,H,N=256,152,8
ICE=('#050c14','#17405f','#4fa9dc','#d8f3ff')
A=(-.33,.03,.58,8,4); B=(.525,-.145,.38,6,3)   # 가운데 x,y(땅 위에 누운 화면 좌표) · 바깥 반지름 · 이 · 살
def gear(x,y,g,rot,sink):
    """톱니 한 장의 안쪽 깊이(안 +). 땅 좌표(세로 두 배)에서 잰다"""
    cx,cy,R,T,S=g; X=x-cx; Y=(y-cy)*2; r=np.hypot(X,Y); a=np.arctan2(Y,X)-rot
    tooth=np.abs(((a*T/TAU)%1)-.5)*2; w=.46+.0*r; edge=R*(.76+.24*smooth(.62,.38,tooth)); body=edge-r
    ring=np.minimum(body,r-R*.50); hub=R*.25-r; ph=((a*S/TAU+.5)%1-.5)*TAU/S; spoke=np.minimum(np.minimum(R*.115-np.abs(r*np.sin(np.clip(ph,-1.5,1.5))),R*.55-r),np.where(np.cos(ph)>0,1.,-1.)); d=np.maximum(np.maximum(ring,hub),spoke)
    return np.minimum(d,r-R*.07),r/R,a
def cell(i):
    C=Cell(W,H); x,y,r,t=gr(W,H,.5,.56,W/2); n=noise(2511,x*.9+2,y*1.8+1,6)-.5; f2=noise(2512,x*2.6,y*4.6,8)-.5; u=i/N
    C.over(hexc('#04080e'),smooth(1.02,.35,np.hypot(x*1.02,y*2.3)+n*.4)*.8)   # 갈려 나간 언 땅
    # 땅에 박힌 자리(칸이 바뀌어도 그대로): 앞쪽 아래가 묻힌다
    for g,dirn,sd in ((B,-1,2),(A,1,1)):
        cx,cy,R,T,S=g; rot=dirn*TAU/S*u+(.0 if sd==1 else .69); bury=y-cy-R*.30-n*.10-.02*np.sin(x*23)
        keep=smooth(.012,-.012,bury)
        C.over(hexc('#02050a'),smooth(R*.82,R*.70,np.hypot(x-cx,(y-cy)*2))*keep*.97)   # 톱니 밑은 까만 구덩이
        th=.06  # 두께: 아래로 밀어 그린 옆면
        for k in range(6,0,-1):
            d,_,_=gear(x,y-th*k/6,g,rot,0); m=smooth(-.008,.008,d)*keep; C.over(ramp(np.clip(.5-k*.07+n*.3,0,1),[(0,'#03060b'),(1,'#1b2c3d')]),m)
        d,q,a=gear(x,y,g,rot,0); m=smooth(-.008,.008,d)*keep; gx=np.gradient(d,axis=1); gy=np.gradient(d,axis=0); l=np.hypot(gx,gy)+1e-6; lit=(-(gx*.55+gy*.83)/l); bev=smooth(.045,.0,d)
        scr=noise(2520+sd,q*2.2,a/TAU*.0+.3,9)-.5; v=np.clip(.50+n*.14+f2*.10+scr*.06-(y-cy)*.9/R*.55+bev*np.where(lit<0,.62,-.40)*np.abs(lit),0,1)
        C.over(ramp(v,[(0,'#0a1522'),(.25,'#1f3650'),(.5,'#5683a6'),(.72,'#a9d8ee'),(1,'#fafeff')]),m)
        fr=smooth(.10,.34,f2*.9+n*.25+smooth(.06,0,d)*(.16+.34*(lit<0))-(y-cy)*.7-.03); C.over(ramp(np.clip(.5+f2*1.4,0,1),[(0,'#8fcdf0'),(1,'#f2fcff')]),fr*m*.3)   # 위쪽에 앉은 서리
        cr=np.abs(noise(2530+sd,x*1.2+1,y*2.4+3,5)-.5); C.over(hexc('#03070c'),smooth(.022,.006,cr)*m*.9); C.over(hexc(ICE[2]),smooth(.010,.0,cr)*m*.9)   # 금 사이로 새는 푸른 빛
        e=smooth(.035,.0,np.abs(bury+.005)+np.abs(f2)*.03)*smooth(.03,-.03,np.hypot(x-cx,(y-cy)*2)-R*1.0); C.over(hexc('#0a141d'),e*.9)
    # 맞물린 자리: 갈리며 이는 푸른 불티
    mx,my=A[0]+(A[2]*.93)*math.cos(-.355),A[1]+(A[2]*.93)*math.sin(-.355)*.5; q=np.hypot(x-mx,(y-my)*1.5)+np.abs(f2)*.05; fl=.75+.25*math.sin(u*TAU*3); C.over(hexc(ICE[1]),smooth(.17,.02,q)*.55*fl); C.over(hexc(ICE[2]),smooth(.075,.015,q)*.85*fl); C.over(hexc(ICE[3]),smooth(.032,.006,q)*fl)
    R=np.random.default_rng(41); S=[]; T_=[]
    for k in range(12):
        z=(R.uniform(0,1)+u*(1+k%2))%1; an=R.uniform(-2.6,-.5); L=.10+.32*z; px=mx+math.cos(an)*L; py=my+math.sin(an)*L*.7+.24*z*z; s=.045*(1-z)+.008; S.append((px,py,px-math.cos(an)*s,py-(math.sin(an)*.7+.5*z)*s,.0075*(1-z*.7)))
    D=dist_segs(x,y,S); C.over(hexc(ICE[2]),smooth(1.8,.6,D)*.95); C.over(hexc(ICE[3]),smooth(.8,.2,D))
    # 큰 톱니 축에 꽂힌 부러진 시계 바늘
    hx,hy,lean,hl=A[0],A[1],.24,.52; X=(x-hx)*math.cos(lean)+(y-hy)*math.sin(lean); Y=(x-hx)*math.sin(lean)-(y-hy)*math.cos(lean); k=np.clip(Y/hl,0,1); wd=np.where(k<.62,.020-.006*k,np.where(k<.74,.016+(k-.62)*.30,(1-k)*.2)); hol=np.hypot((X)/.02,(Y-hl*.735)/.035)-1; dd=np.where((Y>-.03)&(Y<hl),wd-np.abs(X+f2*.006),-1.); m=smooth(-.004,.006,dd)*smooth(-.2,.2,hol)
    C.over(hexc('#04080d'),smooth(-.016,.0,np.where((Y>-.04)&(Y<hl+.02),wd-np.abs(X),-1.))*.9); C.over(ramp(np.clip(np.where(X<0,.85,.35)+f2*.3,0,1),[(0,'#1c3044'),(.5,'#5d86a2'),(1,'#e6f8ff')]),m)
    # 앞쪽 묻힌 가장자리를 따라 무더기로 솟은 얼음(가운데가 크고 옆으로 눕는다)
    R=np.random.default_rng(57)
    for px0,by,sz,m_ in ((-.62,.215,.12,4),(-.16,.225,.15,5)):
        C.over(hexc('#060d15'),smooth(sz*1.5,sz*.5,np.hypot(x-px0,(y-by)*2.6)+n*sz*.8)*.85)
        for k in sorted(range(m_),key=lambda k:-abs(k-(m_-1)/2)):
            o=(k-(m_-1)/2)/((m_-1)/2); h=sz*(1.05-.55*abs(o))*R.uniform(.8,1.15); w=h*R.uniform(.17,.25); px=px0+o*sz*.75; base=by+.02*(1-abs(o))+R.uniform(-.008,.008); ln=o*.75+R.uniform(-.1,.1); Y=(base-y)/h; X=(x-px-ln*(base-y))/w; dd=np.minimum(1.-np.clip(Y,0,1),.55+Y*1.5)-np.abs(X); mm=smooth(0,.12,dd)*(Y>-.02)
            C.over(ramp(np.clip(np.where(X<-.1,.66,.2)+Y*.42+f2*.35,0,1),[(0,'#0a1824'),(.45,'#2a5c7c'),(.8,'#84c6e4'),(1,'#ecfaff')]),mm)
    return C.grow(1.7,'#02060c',.95)
if __name__=='__main__':
    t=time.time(); o=f'{sys.argv[1]}/seoha-gears.webp'; fit([cell(i).image() for i in range(N)],8,o); print(os.path.getsize(o)//1024,'KB',round(time.time()-t),'s')
