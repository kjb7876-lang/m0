from comp import *
EM=lambda *a,**k:Embers(*a,**k)
def layers(f,L):
    o=empty()
    for a in L:
        if a is not None: o=over(o,a)
    return o
def streak(x,y0,y1,w,col,a,lean=0.0): # 떨어지는 것 뒤로 남는 잔상(위로 갈수록 가늘고 옅다)
    if a<=.02 or y1-y0<4: return None
    t=np.clip((Yg-y0)/(y1-y0),0,1); cx=x+lean*(1-t); wd=np.maximum(.6,w*t**.8); n=tex(T1,Xg*1.4+40,Yg*.18+90); q=np.clip(1.15-np.abs(Xg-cx)/(wd*np.clip(1+.35*n,.5,1.6)),0,1)*(t>0)*(Yg<y1)*t**1.2; return np.dstack([np.broadcast_to(hexc(col),(N,N,3)),q*a]).astype(F)
def table(name,dust,emb,crack=None,tone='#d8a070',nzs=3,bf=(16.5,22.5),down=True,pre=None,post=None,k=.35,wet=False,ap=None,grade=None):
    # wet: 액체는 삭지 않고 가라앉으며 옅어진다. ap=(a,b): 허공에서 스며 나오는 칸
    def go():
        C=dust; Q=updown(rank(nzs),k,down); Q2=updown(rank(nzs+50),.45,False); fr=[]
        for f in range(24):
            b,fnt=split(C[0].at(f)) if C else ([],[]); s=solid(name,f); s=grade(s) if grade else s; p=rp(f,*bf); s=fade(s,1-rp(f,19,23)) if wet else burn(s,p*1.04 if p>0 else 0,Q,tone,w=.05); s=burn(s,(1-rp(f,*ap))*1.02,Q2,tone,w=.07) if ap and f<ap[1] else s; L=[cracks(f,*crack) if crack else None]
            if C: L.append(puffs(b,*C[1],soft=.5,amax=C[2]))
            if pre: L.append(pre(f))
            L.append(s)
            if C: L.append(puffs(fnt,*C[1],soft=.5,amax=C[2]*.85))
            if emb: L.append(sparks([(x,y,vx,vy,z,b) for x,y,vx,vy,z,b in emb[0].at(f)],emb[1],emb[2]))
            if post: L.append(post(f))
            fr.append(layers(f,L))
        return fr
    return go
def ink(stops,k=.8): # 밝기만 남기고 정해진 색 띠로 다시 칠한다(허연 물 면을 핏빛으로)
    X=[a for a,_ in stops]; C=np.array([hexc(c) for _,c in stops],F)
    def g(a):
        b=a.copy(); L=b[...,:3].max(-1); q=np.stack([np.interp(L,X,C[:,i]) for i in range(3)],-1); b[...,:3]=(b[...,:3]*(1-k)+q*k).astype(F); return b
    return g
SOIL=('#1a1310','#54453a','#a8957f'); GREY=('#17171a','#4a494c','#9a979a')
def lamps(f): # 켜진 등 둘레의 푸른 번짐
    o=empty(); d=rp(f,8,10)**2; z0=.24*(1-d)-1.9*(1-ease(rp(f,0,3.5)))
    for i in range(3):
        on=rp(f,1+i*3,2.2+i*3)*(1-rp(f,13+i*1.6,15+i*1.6)); y=194-83.7*(.84+i*.345+z0)+7
        if on>0 and y<200: o=over(o,glowdisc(184,y,40,30,'#4fa4ff',.55*on))
    return o
def poolglow(f): # 웅덩이에 비친 푸른빛
    n=sum(rp(f,1+i*3,2.2+i*3)*(1-rp(f,13+i*1.6,15+i*1.6)) for i in range(3))/3
    return over(lamps(f),glowdisc(146,203,62,19,'#58b4ff',.62*n*ease(rp(f,3,6)))) if n>0 else lamps(f)
def after(x,y1,w,col,lean,a=.6): return lambda f:streak(x,12,y1,w,col,a*(f>=9)*(1-rp(f,9.5,13.5)),lean)
T=dict(
 root=table('root',(burst(3,9.0,18,sp=19,up=12,r=(18,32)),SOIL,.72),(EM(4,9.6,22,vx=60,vy=(70,170),size=(1.2,2.4)),'#ff8a60','#6a1414'),(3,11,'#d12835',74,9),'#8a2c26',3),
 scythe=table('scythe',(burst(6,8.8,20,x=104,sp=26,up=9,r=(16,30)),('#0a0a12','#26263a','#6a74a8'),.82),(EM(7,9.4,34,x=92,vx=95,vy=(30,150),g=190,size=(1.1,2.3),spread=22),'#b4c6ff','#23233a'),None,'#6f86e0',5,(16,22.5)),
 dial=table('dial',(burst(8,9.2,12,sp=20,up=6,r=(13,24)),('#16201f','#48605c','#a9c4bc'),.6),(EM(9,9.8,28,vx=90,vy=(40,160),size=(1.1,2.4),spread=30),'#d6fff4','#2f7a70'),(9.4,21,'#4fb8a6',70,8),'#9ff0e0',7,(17.5,23),ap=(0,4.5)),
 signal=table('signal',(burst(10,9.4,12,x=180,sp=20,up=6,r=(12,22)),('#0e1318','#38444e','#93a6b4'),.5),(EM(11,9.6,24,x=180,vx=90,vy=(40,140),size=(1.0,2.0)),'#d8f0ff','#2a62b8'),None,'#4f9ae8',9,(17.5,23),post=poolglow),
 bog=table('bog',(burst(12,10,14,sp=18,up=13,r=(18,32),rise=1.0),('#15180a','#4a5220','#a4ab52'),.5),None,None,'#b8c850',11,wet=True),
 blood=table('blood',None,(EM(13,9.8,18,vx=105,vy=(60,170),g=300,size=(1.6,3.0),spread=18),'#d8323a','#5a0a10'),None,'#c02830',13,wet=True,grade=ink([(0,'#0c0203'),(.35,'#5a0b12'),(.7,'#b01c26'),(.93,'#e04048'),(1,'#ffc4bc')],.85)),
 sword=table('sword',(burst(14,9.2,16,sp=19,up=9,r=(16,30)),GREY,.70),(EM(15,9.6,24,vx=80,vy=(60,170)),'#dcb8ff','#54308a'),(9.2,41,'#8a5ae0',72,9),'#8f60f0',15,(17.5,23),ap=(0,4.5),pre=after(120,150,15,'#8a5ae0',-16)),
 quill=table('quill',None,(EM(16,9.8,14,vx=95,vy=(50,150),g=300,size=(1.3,2.6),spread=16),'#4a4a86','#0a0a14'),None,'#6a6ac0',17,(17.5,23),ap=(0,3),pre=after(122,160,10,'#4a4a80',-10)),
)
if __name__=='__main__': run(T)
