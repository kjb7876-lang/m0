# 심사에서 짚은 바닥·벽 다시 그리기: 초록 눈밭 · 생체 도살장 벽(세로 관) · 불타는 관사 바닥(불씨 없이)·벽(벽지는 그을음만, 찢긴 자리는 걸이로) · 눈 골목
from l_s5 import *
from l_s6 import icecliff,bolts
def greensnow(seed,mean):
    """극지의 눈밭: 바람이 다져 놓은 넓은 눈 등과 그 사이에 고인 풀빛 그늘. 결은 끊기고 부드럽다"""
    s=Surf(0xc3d2ce,seed);a=fbm(3,seed,4,(1.7,1));b=fbm(5,seed+1,4,(1.9,1));w=np.clip((.6*a+.4*b-.40)/.26,0,1);w=w*w*(3-2*w);gy,gx=np.gradient(blur(w,.05)*U*.16);lit=np.clip(-(gx+gy)*1.1,-1,1)
    s.h+=(.045*w+.010*fbm(40,seed+2,3)).astype(np.float32);s.c=s.c*(1-.46*(1-w))[...,None]+rgb(0x6fa394)*(.46*(1-w))[...,None];s.tone(1+.16*lit);s.tone(.95+.10*fbm(9,seed+3,4))
    sp=np.clip((fbm(170,seed+5,1)-.86)/.10,0,1)*np.clip((fbm(6,seed+6,2)-.45)/.2,0,1);mixm(s,sp*.35,0xf0fbf6);cr=np.clip((fbm(8,seed+8,5,(2.6,1))-.70)/.10,0,1);s.h+=(.012*cr).astype(np.float32);mixm(s,cr*.20,0xe2efe9);return s.finish(mean=mean,ao=.35)
def pipewall(seed,mean):
    """생체 공장 벽: 시꺼먼 강철판 사이를 굵은 관이 천장에서 바닥까지 내려간다. 투명한 관 하나에는 풀빛 배양액이 차올랐다"""
    s=Surf(0x363e3e,seed,wall=True);yy,xx=YX();y=T-yy;n=3;[s.box(i*T/n+.03,.30,(i+1)*T/n-.03,T-.30,(0x475151,0x414b4b)[i%2],.018,.04) for i in range(n)]
    for x0,r_,c in((.42,.19,0x5f6c69),(.86,.12,0x6e6250),(1.86,.24,0x55625f),(2.42,.13,0x5f6c69),(3.36,.21,0x5a6764),(3.86,.13,0x6e6250)):
        d=np.clip(1-np.abs(xx-x0)/r_,0,1);k=np.sqrt(np.clip(1-(1-d)**2,0,1));m=(d>0).astype(np.float32);s.h=np.maximum(s.h,(m*(.03+k*r_*.55)).astype(np.float32));mixm(s,m,c);s.tone(1-.30*m*np.clip((xx-x0)/r_,0,1)+.16*m*np.clip((x0-xx)/r_-.2,0,1))
        for q in((.75,2.95) if r_>.15 else (1.7,)): s.box(x0-r_-.05,q,x0+r_+.05,q+.20,0x39413f,.07,.05);[s.disc(x0+t,q+.10,.028,0x7d8783,.02,.02) for t in(-r_*.6,r_*.6)]
    # 배양액이 비치는 관: 아래에서 사람 키만큼 차 있다
    m=((np.abs(xx-1.86)<.15)&(y>1.08)&(y<2.82)).astype(np.float32);m=blur(m,.03);fill=np.clip((2.30+.05*np.sin(xx*30)-y)/.05,0,1);mixm(s,m*.95,0x16211d);mixm(s,m*fill*.85,0x5fae5e);s.lum+=(.16*m*fill*(.6+.4*fbm(20,seed+4,3))).astype(np.float32);mixm(s,m*np.exp(-((xx-1.80)/.018)**2)*.5,0xcfe6d2)
    for x0,y0,l in((.42,.75,.42),(3.36,2.95,1.1),(1.86,.75,.40)): s.line([(x0+.06,y0),(x0+.08,y0-l*.5),(x0+.05,y0-l)],.055,0x5d8a5c,0,.45)
    s.box(0,0,T,.26,0x2b3231,.05,.05);s.box(0,T-.24,T,T,0x303838,.05,.05);s.tone(.90+.20*fbm(30,seed+1,3));s.dirt(.24,2.3,3,0x151a19,lo=.46,hi=.92);return s.finish(mean=mean,ao=.75)
def charplank(seed,mean):
    """타들어 가는 마루: 널 이음이 또렷한 붉은 마루가 결을 따라 검게 그을었다. 그을음은 널 길이로 길게 번진다. 불씨는 불 둘레 깔개에만 있다"""
    s=Surf(0x1a1513,seed);s.boards(T/7,(0x5a4132,0x523a2d,0x614839),axis='x',gap=.030,ends=(1.6,2.7),dh=.018,grain=.20,var=.07);yy,xx=YX()
    f=fbm(5,seed+1,3,(2.6,1));ch=np.clip((f-.38)/.44,0,1);ch=ch*ch*(3-2*ch);mixm(s,ch*.62,0x2a221f);k=(yy*7/T)%1;ed=np.clip((.16-np.minimum(k,1-k))/.16,0,1);mixm(s,ed*(.25+.45*ch),0x17120f)
    g=fbm(30,seed+2,3,(12,1));mixm(s,np.clip((g-.60)/.25,0,1)*.42,0x2b1e18);s.h-=(.006*np.clip((g-.60)/.25,0,1)).astype(np.float32);st=np.clip((fbm(12,seed+4,4,(5,1))-.58)/.24,0,1);mixm(s,st*.60,0x1c1613);r=s.rs
    for _ in range(9): x,y=r.uniform(.2,T-.2),(r.randint(7)+.5)*T/7+r.uniform(-.1,.1);s.disc(x,y,r.uniform(.05,.08),0x2c1e17,-.006,.03,.8)
    s.dirt(.16,2.4,3,0x0c0a0a,lo=.46,hi=.92);return s.finish(mean=mean,ao=.7)
def charroom(seed,mean):
    """불타는 방의 벽: 빛바랜 줄무늬 벽지가 아래부터 그을렸다. 천장에서 검은 연기가 내려앉은 자국. 뜯긴 자리는 따로 걸어 자리마다 다르게"""
    s=Surf(0x857866,seed,wall=True);s.tone(.86+.22*fbm(20,seed,4));yy,xx=YX();y=T-yy
    for i in range(9): x=(i+.5)*T/9;s.line([(x,1.4),(x,T)],.030,0x74685a,0,.5)
    s.box(0,0,T,1.30,0x4b3528,.055,.05);[s.box(i*T/6+.07,.30,(i+1)*T/6-.07,1.12,0x3d2a20,-.022,.05) for i in range(6)];s.box(0,1.26,T,1.40,0x5a4030,.08,.05)
    up=np.clip((y-1.7)/2.4,0,1);soot=np.clip(up*.9+.55*(fbm(4,seed+5,4)-.45),0,1);mixm(s,soot*.70,0x15120f);lick=np.clip((fbm(6,seed+7,4,(1,2.4))-.50)/.28,0,1)*np.clip((y-1.4)/.3,0,1)*np.clip((3.3-y)/1.2,0,1);mixm(s,lick*.42,0x2a211c);lo=np.clip((fbm(7,seed+9,4)-.50)/.3,0,1)*np.clip((1.4-y)/.6,0,1);mixm(s,lo*.45,0x1c1512)
    s.box(0,0,T,.20,0x241b16,.08,.05);s.box(0,T-.22,T,T,0x1d1714,.07,.05);s.dirt(.22,2.4,3,0x0d0b0a,lo=.46,hi=.92);return s.finish(mean=mean,ao=.8)
def snowlane(seed,mean):
    """골목에 쌓인 눈: 희게 다져진 눈과 푸른 그늘. 어두운 길은 발자국 깔개가 맡는다"""
    s=Surf(0xb9c7d8,seed);a=fbm(4,seed,4);w=np.clip((a-.32)/.36,0,1);s.c=s.c*(1-.30*(1-w))[...,None]+rgb(0x8398b2)*(.30*(1-w))[...,None];s.h+=(.05*w+.012*fbm(22,seed+1,4)).astype(np.float32);s.tone(.92+.14*fbm(18,seed+2,4));r=s.rs
    for _ in range(70): x,y=r.uniform(.1,T-.1),r.uniform(.1,T-.1);s.disc(x,y,r.uniform(.012,.032),0xdde6ef,.010,.012,.6)
    s.dirt(.10,2.4,3,0x5a6a7e,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def band(o,y0,col,k=.70):
    """벽 아랫단만 다른 빛으로: 벽 높이 y0(칸) 아래의 명암은 그대로 두고 색을 옮긴다"""
    n=o.shape[0];r=int(n*(1-y0/T));a=o.copy();q=a[r:];l=q@np.array((.30,.59,.11),np.float32);c=rgb(col);c=c/(c@np.array((.30,.59,.11)));m=k*np.clip((np.arange(n-r)+1)/3,0,1)[:,None,None];a[r:]=q*(1-m)+l[...,None]*c*m;return np.clip(a,0,1)
def deckplate(seed,mean):
    """시설 위쪽 통로: 굵은 이음판과 볼트. 배수 살은 네 판에 하나만, 추격자의 바퀴가 그은 자국"""
    import l_s6 as L6
    s=Surf(0x3f4a50,seed);n=T/2;s.grid(n,pal=(0x5b6a70,0x536268),gap=.030,dh=.016,bevel=.025,var=.05,chk=True);bolts(s,[(i*n+a,j*n+b) for i in(0,1) for j in(0,1) for a in(.14,n/2,n-.14) for b in(.14,n-.14)],.030)
    x,y=n+.45,.85;s.box(x,y,x+1.35,y+.52,0x20282c,-.02,.03);[s.box(x+.06+k*.13,y+.05,x+.115+k*.13,y+.47,0x6c7b81,.016,.014) for k in range(10)];s.box(.55,n+.60,1.75,n+1.55,0x4e5c62,.012,.03);bolts(s,[(a,b) for a in(.67,1.63) for b in(n+.72,n+1.43)],.026)
    s.tone(.84+.30*fbm(40,seed+1,4));L6.scuff(s,28,seed+2,0x93a2a7,(.4,1.2),.012,.35);[s.line([(t*T/16,3.9+q*.6-.10*math.sin(t*2*math.pi/16)) for t in range(17)],.05,0x1d2326,0,.5) for q in(0,.16)]
    r=np.clip((fbm(10,seed+4,5)-.60)/.28,0,1)[...,None]*.42;s.c=s.c*(1-r)+rgb(0x74503a)*r;s.dirt(.26,2.3,3,0x1a2023,lo=.45,hi=.9);return s.finish(mean=mean,ao=.65)
E3=lambda o:even(even(even(o,.9),.9),.9)
import l_s6 as L6
EE=lambda o:even(even(o))
LOOKS={'islandbunker':lambda:(EE(L6.homebunker(651,106)),band(L6.homewall(652,118),1.80,0x8a4a30)),'threedays':lambda:(EE(L6.dutytile(681,110)),band(L6.tallywall(682,112),1.60,0x86682a)),'upperpass':lambda:(EE(deckplate(721,96)),L6.bulkwall(722,104)),'greensnow':lambda:(E(greensnow(661,150),1.),icecliff(662,112)),'fleshplant':None,'burnhouse':lambda:(E(charplank(541,86),1.),charroom(542,88)),'snowalley':lambda:(E(snowlane(531,150),1.),stonewall(532,114))}
if __name__=='__main__':
    import re
    from PIL import Image as I
    for k in sys.argv[1:] or LOOKS:
        if k=='fleshplant':   # 바닥은 그대로, 벽만
            import l_s6b as L6;src=open('/tmp/w/tk/l_s6b.py',encoding='utf8').read();m=re.search(r"'fleshplant':lambda:\((.*?),pipewall\((\d+),(\d+)\)\)",src);fl=eval(m.group(1),{**vars(L6)});look(k,fl,pipewall(int(m.group(2)),int(m.group(3))))
        else: look(k,*LOOKS[k]())
        print(k,'ok',flush=True)
