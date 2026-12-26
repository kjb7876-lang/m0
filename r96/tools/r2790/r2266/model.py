"""R2266 꿰맨 아기 인형 — 게임 그림(r105/drive/prop-doll) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 그림 200 화소, 땅 y=488.
베를 꿰매 만든 커다란 머리, 짝이 맞지 않는 높이의 검은 단추 눈, 실로 꿰맨 입, 솜이 찬 뭉툭한 팔과 발. 그림은 앉아 있지만 몹이라 짧은 다리로 선다."""
from mini import *
C_=Cells('r105/drive/prop-doll.webp',259,381,1.2,383,112.5);F=C_(0);M=Model();pi=math.pi
F.layer('cloth',[[(252,268),(284,262),(276,298),(262,300),(250,290)]],soft=3,er=0).layer('head',[[(232,268),(262,254),(290,252),(320,268),(338,300),(334,330),(312,356),(280,362),(248,350),(230,320)]],soft=4,er=1)
F.layer('torso',[[(256,366),(300,366),(286,388),(262,416),(254,400)]],soft=3,er=0).layer('arm',[[(236,366),(248,364),(254,390),(254,420),(244,424),(230,414),(228,388)]],soft=3,er=1).layer('leg',[[(264,440),(298,442),(306,460),(290,476),(280,458)],[(226,428),(246,430),(240,452),(224,462)]],soft=3,er=1).layer('sole',[[(190,440),(204,434),(218,452),(220,466),(206,466),(192,454)],[(250,460),(270,452),(284,470),(278,484),(258,478)]],soft=3,er=1).layer('button',[[(292,320),(308,318),(310,336),(296,338)]],soft=2,er=0)
R=rig(hips=.250,spine=.330,chest=.420,neck=.630,top=1.180,arms={s:((.120,.585,.0),(.235,.445,.015),(.285,.300,.060)) for s in 'RL'},th=(.095,.230,0),kn=(.110,.145,.020),an=(.115,.075,-.005),toe=(.135,0,.11),weapon=(-.300,.240,.075))
HD={'head':1.};WT=w_torso(R);hc=V(0,.885,.0);hr=V(.312,.292,.285);TH=math.radians(18.2);cs,sn=math.cos(TH),math.sin(TH)
def fx(P,N=None,t=None,a=None):
    u=P[...,0]*200;v=-(P[...,1]-(hc[1]-.045))*200;return 270.5+u*cs-v*sn,317+u*sn+v*cs
def on(th,ph,o=0.):   # 머리 겉면의 자리와 바깥 방향: th = 옆으로 도는 각, ph = 위로 드는 각
    d=V(math.sin(th)*math.cos(ph),math.sin(ph),math.cos(th)*math.cos(ph));n=nz(d/hr);return hc+d*hr+n*o,n
q=np.linspace(-1,1,11)
tri=lambda v:np.abs((v%2.)-1.)*2-1   # 베의 올은 원화 크기 그대로 두고 거울처럼 이어 붙인다
cl=lambda P,N,t,a:(267+7*tri((P[...,0]+P[...,2]*1.3)*200/14),280+9*tri(P[...,1]*200/18));dk=lambda P,N,t,a:np.clip(.16-N[...,1]*.62-N[...,2]*.10,0,.80)   # 아래와 뒤로 갈수록 그늘진 베
CL=[(F,'cloth',cl,lambda P,N,t,a:1-dk(P,N,t,a)),(F,'leg',lambda P,N,t,a:(289+5*tri(P[...,0]*20+P[...,2]*26),455+6*tri(P[...,1]*16)),dk)]
shell(M,[hc+Y*hr[1]*math.sin(-v*pi/2) for v in q],[max(.012,hr[0]*math.cos(v*pi/2)**.94) for v in q],[max(.012,hr[2]*math.cos(v*pi/2)**.94) for v in q],HD,CL,nu=40,nv=26,g=.90,ao=.75,top=.6,tint=(1.02,.97,.91),tag="head",dens=2.2)
THR=lambda P,r=.007,W=HD:tb(M,P,[r]*len(P),W,F,'button',(299,324),(303,332),g=.55,nu=5,nv=max(4,len(P)*2),hw=2,tag='thread',tip=None,dens=1.2)
# 단추 눈: 굵은 테, 오목한 가운데, 열십자 실
for th,ph in ((-.555,-.125),(.560,-.135)):
    p,n=on(th,ph,-.004);disc(M,p,n,Y,.054,[(0,.018),(.52,.016),(.66,.034),(.86,.036),(1,0)],HD,F,'button',(301,328),(8,8),g=1.15,nu=20,tag='button',back=0,dens=2.4)
    x=nz(np.cross(Y,n));y=np.cross(n,x)
    for s in (-1,1):THR([p+n*.022+(x*s+y)*-.017,p+n*.030,p+n*.022+(x*s+y)*.017],.0065)
# 꿰맨 입: 한 줄과 가로지르는 땀
mp=[on(th,ph,.004) for th,ph in zip(np.linspace(-.42,.36,9),(-.245,-.325,-.385,-.425,-.440,-.435,-.415,-.385,-.345))];THR([p for p,_ in mp],0.0070)
for i in (0,2,4,6,8):
    p,n=mp[i];d=nz(mp[min(i+1,8)][0]-mp[max(i-1,0)][0]);u=nz(np.cross(n,d));k=.032+.004*(i%3);THR([p-u*k+d*.006,p+n*.007,p+u*k-d*.006],0.0070)
# 머리 솔기: 이마 가운데에서 뒤통수까지, 귀를 지나는 테
def seam(pts,n,k=.017):
    THR([p for p,_ in pts],.0060)
    for i in range(1,len(pts)-1,n):
        p,o=pts[i];d=nz(pts[i+1][0]-pts[i-1][0]);u=nz(np.cross(o,d));THR([p-u*k,p+o*.005,p+u*k],.0055)
seam([on(0.,a,.003) if a<=pi/2 else on(pi,pi-a,.003) for a in np.linspace(.20,pi+.55,30)],3);seam([on(1.32 if a<pi/2 else -1.32,a if a<pi/2 else pi-a,.003) for a in np.linspace(-1.0,pi+1.0,37)],3)
# 몸통과 가운데 솔기
shell(M,[(0,.665,-.004),(0,.610,-.004),(0,.480,.004),(0,.350,.008),(0,.230,.004),(0,.165,.0)],[.085,.135,.170,.190,.175,.070],[.075,.115,.145,.165,.155,.060],WT,CL,nu=24,nv=16,g=.80,ao=.8,tint=(1.02,.97,.91),tag="torso",cap=(.01,.015),dens=1.8)
sp=[(V(0,y,z),nz(V(0,.1,1))) for y,z in ((.615,.113),(.560,.128),(.500,.146),(.440,.158),(.380,.170),(.320,.174),(.260,.164),(.210,.130))]
THR([p for p,_ in sp],.006,lambda t:WT(V(0,.615-.405*t,0),0,0))
for p,_ in sp[1:-1]:THR([p-X*.018,p+Z*.006,p+X*.018],.0055,WT(p,0,0))
# 솜이 찬 팔: 끝이 둥글고 손목에 솔기
for s in 'RL':
    a,e,w=R.AR[s];d=nz(w-e);m=V(SX[s],1,1);AW=w_slv(R,s)
    shell(M,[a+V(-.040,.030,0)*m,a*.55+e*.45,e,e*.4+w*.6,w+d*.04,w+d*.085],[.050,.070,.074,.080,.070,.018],[.054,.074,.078,.084,.074,.018],AW,CL,nu=16,nv=18,g=.86,ao=.7,tint=(1.02,.97,.91),tag="arm",cap=(.02,.006),dens=1.8)
    x=nz(np.cross(d,Y));y=np.cross(x,d);c=e*.35+w*.65;THR([c+(x*math.cos(t)*.082+y*math.sin(t)*.086) for t in np.linspace(0,2*pi,15)],.006,{'fore'+s:1.})
    for t in np.linspace(0,2*pi,6)[:-1]:o=x*math.cos(t)*.083+y*math.sin(t)*.087;THR([c+o-d*.016,c+o*1.05,c+o+d*.016],.0055,{'fore'+s:1.})
# 짧은 다리와 큰 발, 짙은 발바닥
for s in 'RL':
    h,k,c_,t=R.LG[s];seg(M,F,'leg',[h+Y*.05,h*.5+k*.5,k,c_],[(284,446,8),(288,452,9),(292,458,9),(292,464,8)],w_shin(R,s,.05),wide=[.082,.090,.088,.080],deep=[.086,.094,.092,.084],nu=16,nv=10,g=1.25,tag="leg",cap=(.02,0),dens=1.8)
    boot(M,R,s,{'S':(F,'leg',[(236,436,7),(234,440,8),(232,444,8),(230,450,8),(230,454,6)]),'F':(F,'sole',[(208,440,6),(206,446,8),(206,452,9),(206,458,8)])},w=.088,h=.150,back=.080,g=1.35,toe=.030,blunt=.9,dens=1.8)
    f=nz((t-c_)*V(1,0,1));p=V(c_[0],0,c_[2])+f*.155+Y*.068;disc(M,p,nz(f+Y*.25),Y,(.066,.054),[(0,.020),(.7,.016),(1,-.008)],{'ft'+s:1.},F,'sole',(206,450),(9,11),g=.95,nu=16,tag='sole',back=0,dens=2.)
if __name__=='__main__':print(M.tris(),len(M.parts))
