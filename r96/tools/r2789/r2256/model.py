"""R2256 죄책감 압축결정 — 2D 원화(r1392/21) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 땅 y=488.
청동녹이 슨 물방울 모양 돌알. 구멍은 실제로 깊게 패었고, 껍질은 옆의 금을 따라 앞(턱)과 뒤(뿔) 두 조각이라 공격할 때 벌어져 속의 연둣빛이 드러난다."""
from core import *
D_='r1392/21-guilt-compression-crystal';F,S,B,T=Art(D_,'walk_down6'),Art(D_,'walk_side6'),Art(D_,'walk_up6'),Art(D_,'atk_side6',4)
for A in (F,S,B,T):A.layer('all',None,soft=6,er=1)
M=Model();YS=[133,150,170,200,220,240,260,280,300,320,340,360,380,400,420,440,451]
SO=[(270,272),(262,275),(250,279),(225,295),(207,303),(203,315),(199,325),(191,332),(182,336),(177,336),(173,333),(175,331),(180,330),(190,322),(203,307),(230,290),(260,266)];FO=[(249,251),(246,259),(240,265),(222,280),(208,295),(200,308),(192,314),(180,322),(172,331),(169,338),(170,340),(173,338),(178,328),(188,320),(200,306),(228,285),(253,257)];BO=[(254,257),(251,261),(245,267),(224,288),(212,300),(203,311),(194,317),(187,324),(180,329),(175,335),(173,337),(174,336),(178,331),(188,323),(204,310),(232,282),(254,258)]
IY=lambda y,L,i:np.interp(y,YS,[q[i] for q in L]);HB={'hips':1.}
PH=math.radians(75);TC=lambda y:np.interp(y,[133,165,190,215,250,268,292,318,352,395,430,451],[.42,.50,.80,.86,.52,.70,1.22,1.42,1.62,1.92,2.12,2.15])   # 금: 앞에서 잰 각
def yth(u,A_,L,sg=1):return math.asin(max(-1,min(1,u)))
HF=[(260,209,10,17,.20),(214,258,16,26,-.35),(236,350,24,43,-.45),(320,282,12,24,.35),(312,360,9,17,0)];HS=[(230,259,22,28,-.45),(228,352,27,44,-.45),(309,310,11,21,0)];HK=[(223,251,11,13,-.3),(288,251,11,13,.3),(199,332,8,16,0),(312,326,8,16,0),(256,385,9,15,0)]
H_=[]
for K_,L_,kind in ((HF,FO,'F'),(HS,SO,'S'),(HK,BO,'B')):
    for x,y,rx,ry,t in K_:
        a,b=IY(y,L_,0),IY(y,L_,1);c,w=(a+b)/2,(b-a)/2;q=math.asin(np.clip((x-c)/w,-.97,.97));ra=rx/w/max(.55,math.cos(q))
        for th,tt in ([(q,t)] if kind=='F' else [(pi-q,-t)] if kind=='B' else [(-(PH-q),t),(PH-q,-t)]):H_.append((th,y,ra,ry,tt,.34 if ry>30 else .26))
CR=lambda y,s:s*TC(y)
def rad(th,y):
    """둘레 배율: 구멍은 깊게, 테두리는 도톰하게, 금 둘레는 살짝 들뜸"""
    k=1+.018*math.sin(th*3+y*.05)+.012*math.sin(th*7-y*.09)
    for a0,y0,ra,ry,t,dp in H_:
        a=(th-a0+pi)%(2*pi)-pi;a=a+t*(y-y0)/ry*ra*-1.;d=math.hypot(a/ra,(y-y0)/ry);k+=-dp*(1-float(smooth((d-.62)/.36)))+.045*math.exp(-((d-1.13)/.17)**2)
    return k
def surf(th,y,k=1.):
    fr=IY(y,SO,1)-256;bk=IY(y,SO,0)-256;c=(fr+bk)/2;d=(fr-bk)/2;w=(IY(y,FO,1)-IY(y,FO,0))/2;r=rad(th,y)*k;return V(math.sin(th)*w*r/KG,(488-y)/KG,(c+math.cos(th)*d*r)/KG)
def shell(tag,lo,hi,bone,nu,nv=46,y0=133.5,y1=450.5):
    ys=np.interp(np.linspace(0,1,nv),[0,.12,1],[y0,175,y1]);P=np.zeros((nv,nu+1,3));I_=np.zeros_like(P);O=np.zeros_like(P);G={k:np.zeros((nv,nu+1,2)) for k in 'FSB'};K={k:np.zeros((nv,nu+1)) for k in 'FSB'}
    for i,y in enumerate(ys):
        a,b=lo(y),hi(y);jz=.05*math.sin(i*2.3)+.04*math.sin(i*4.1);a+=jz*(i>2)*(i<nv-3)+.010;b-=jz*(i>2)*(i<nv-3)+.010   # 두 조각 사이의 실금
        for j,u in enumerate(np.linspace(0,1,nu+1)):
            th=a+(b-a)*u;P[i,j]=surf(th,y);I_[i,j]=surf(th,y,.80)*V(1,1,1);t=(th+pi)%(2*pi)-pi;O[i,j]=(math.sin(th),.15,math.cos(th))
            for q,L_,g_,w_ in (('F',FO,math.sin(t),math.cos(t)),('S',SO,math.sin(PH-abs(t)) if abs(t)<PH+pi/2 else -1.,math.cos(abs(t)-PH)),('B',BO,-math.sin(t),-math.cos(t))):l,r=IY(y,L_,0),IY(y,L_,1);G[q][i,j]=((l+r)/2+g_*(r-l)/2*.95,y);K[q][i,j]=max(0,w_)*(1.12 if q=='S' else 1.)
    W={bone:1.};M.add(P,W,art([({'F':F,'S':S,'B':B}[q],'all',G[q],K[q]) for q in 'FSB'],1.12,.42,.32,6.),O,False,2.3,tag)
    gl=np.zeros((nv,nu+1,2));gl[...,0]=215+30*np.linspace(0,1,nu+1)[None];gl[...,1]=np.linspace(322,392,nv)[:,None];one=np.ones((nv,nu+1));M.add(I_,W,art([(T,'all',gl,one)],.50,.55,.7,tint=(.70,.92,.34)),-O,False,.8,tag+'in')
    for j in (0,nu):   # 금의 단면: 속은 밝고 겉은 어두운 연두
        E_=np.stack([P[:,j],P[:,j]*.45+I_[:,j]*.55,I_[:,j]],1);g_=np.zeros((nv,3,2));g_[...,0]=np.array([252,240,232]);g_[...,1]=np.linspace(318,372,nv)[:,None];M.add(E_,W,art([(T,'all',g_,np.ones((nv,3)))],1.05,.1,.1,tint=(1.,1.,.68)),np.array([O[:,j]*0+np.cross(Y,O[:,j])*(1 if j else -1)]*3).transpose(1,0,2),False,1.6,tag+'edge')
R=bones(hips=(V(0,.92,.0),V(0,1.3,.0),'root'),jw=(V(0,.30,.02),V(0,.9,.36),'hips'),bk=(V(0,.36,-.02),V(0,1.7,.05),'hips'))
shell('jaw',lambda y:-TC(y),lambda y:TC(y),'jw',34,y0=141,y1=447.5);shell('back',lambda y:TC(y),lambda y:2*pi-TC(y),'bk',44)
# ---- 속의 연둣빛 덩이 ----
ys=np.linspace(186,436,14);limb(M,[V(0,(488-y)/KG,(IY(y,SO,0)+IY(y,SO,1)-512)/2/KG) for y in ys],{'S':(T,'all',[(228,328+i*4,20) for i in range(14)])},HB,nu=20,nv=18,wide=[(IY(y,FO,1)-IY(y,FO,0))/2/KG*.50 for y in ys],deep=[(IY(y,SO,1)-IY(y,SO,0))/2/KG*.50 for y in ys],g=.92,ao=.85,top=.5,tint=(.90,1.,.50),bump=lambda th,v:1+.12*np.sin(v*30+np.sin(th*2)*2.4)*np.cos(th*3+v*9),tag='glow',cap=(.02,.02),dens=1.)
