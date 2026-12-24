# 3부 띠(가로로 되풀이, 2:1): 군단이 되밟는 행진길, 성벽 레일, 케이블 다발, 끊긴 되감기 테이프, 끌린 자국, 총열 연기
from f_p4 import *
def bar(img,al,x0,x1,y0,y1,c,a=1.,lit=.0):
    poly(img,al,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],c,a)
    if lit:poly(img,al,[(x0,y0),(x1,y0),(x1,y0+(y1-y0)*.22),(x0,y0+(y1-y0)*.22)],min(0xffffff,c+0x2c2c2c),lit)
def tubes(img,al,yc,r,c,wob=.0,ph=0.):
    """띠를 따라 달리는 둥근 줄 하나"""
    yy=yc+wob*np.sin(2*np.pi*u+ph)+wob*.4*np.sin(4*np.pi*u+ph*2);d=(v-yy)/r;m=np.clip((1-np.abs(d))*r*h/2/1.5,0,1);sh=np.clip(1-np.abs(v-yy-.035)/(r*1.7),0,1)*.6;img*=(1-sh*(1-m))[...,None];np.maximum(al,sh,out=al);L=.42+.95*np.sqrt(np.clip(1-(d+.35)**2/1.9,0,1));img+=(np.clip(rgb(c)*L[...,None],0,255)-img)*m[...,None];np.maximum(al,m,out=al)
def march():
    """행진길: 같은 발이 같은 자리를 밟아 반듯하게 팬 군홧발 자국 네 줄"""
    rs=np.random.RandomState(5);a,d=edge(141,.86,.16);c=dirt(142,0x2f2820,0x74654e);F=wrapn(130,64,145,2);n=8
    for j,q in enumerate((-.54,-.18,.18,.54)):
        k=np.clip(1-np.abs(v-q)/.15,0,1);c*=(1-.26*k)[...,None]
        for i in range(n):
            X=(i+.5*(j%2))*w/n+w/n*.3;Y=h*(.5+.5*q);L,B=w*.030,h*.052;P=[(X+L*math.cos(t)*(1 if math.cos(t)>0 else .55),Y+B*(1+.25*math.cos(t))*math.sin(t)) for t in np.linspace(0,6.283,20)[:-1]];poly(c,a*0,[(x_+5,y_+7) for x_,y_ in P],0x9c8a6c,.7);poly(c,a*0,P,0x120f0c,.88)
            H=[(X-L*.78+L*.34*math.cos(t),Y+B*.80*math.sin(t)) for t in np.linspace(0,6.283,14)[:-1]];poly(c,a*0,H,0x120f0c,.88)
            for z in range(4):bar(c,a*0,X-L*.25+z*L*.30,X-L*.25+z*L*.30+5,Y-B*.7,Y+B*.7,0x55493a,.8)
    pebs(rs,30,c,a*0+a,(0x8b8168,0x6c6350),.7);c*=(.82+.36*F)[...,None];save('p3-road-march',c,a*.95)
def rail():
    """성벽이 타고 움직이는 두 줄 레일과 침목 판"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x20252c);F=wrapn(120,60,151,2);S_=wrapn(8,4,152,4)
    bar(c,a,-4,w+4,h*.14,h*.86,0x272d35,.96)
    for i in range(8):x=(i+.5)*w/8;bar(c,a,x-34,x+34,h*.10,h*.90,0x12151a,1);bar(c,a,x-29,x+29,h*.115,h*.885,0x4c5663,1,.6);[poly(c,a,[(x+q+8*math.cos(t),y_+8*math.sin(t)) for t in np.linspace(0,6.28,12)[:-1]],0x9aa6b4) for q in(-15,15) for y_ in(h*.17,h*.83)]
    for q in(.30,.70):bar(c,a,-4,w+4,h*q-30,h*q+30,0x0d0f13,1);bar(c,a,-4,w+4,h*q-23,h*q+23,0x7b8795,1,.9);bar(c,a,-4,w+4,h*q-6,h*q+3,0xc8d2dc,.7)
    c*=(.80+.30*F+.16*S_)[...,None];save('p3-rail',c,a*.98)
def cable():
    """바닥을 기는 케이블 다발: 검은 줄 다섯에 청백색 한 가닥, 묶음 고리"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x0c0f12)
    for q,r,k,wb,ph in((-.52,.105,0x39454d,.05,0),(.50,.115,0x2f3a42,.05,2),(-.24,.13,0x4a5860,.04,1),(.24,.105,0x35424a,.05,3.4),(.0,.115,0x58686f,.03,5)):tubes(c,a,q,r,k,wb,ph)
    yy=.0+.03*np.sin(2*np.pi*u+5)+.012*np.sin(4*np.pi*u+10);g=np.clip(1-np.abs(v-yy)/.030,0,1);c+=(rgb(0x9deef8)-c)*g[...,None]
    for x in(w*.22,w*.72):bar(c,a,x-20,x+20,h*.13,h*.87,0x0d1013,1);bar(c,a,x-15,x+15,h*.15,h*.85,0xa4b1b7,1,.7);bar(c,a,x+5,x+11,h*.15,h*.85,0x6d7a81,.8)
    save('p3-cable',c,a*.98)
    e=np.clip(1-np.abs(v-yy)/.16,0,1)**2*(.35+.65*np.clip(wrapn(5,1.2,161,3)*2.4-.8,0,1));save('p3-cable-glow',np.zeros((h,w,3),np.float32)+rgb(0x84e4f6),e)
def tape():
    """되감기 테이프: 구멍 뚫린 검은 띠에 같은 장면이 되풀이된다"""
    a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x1a151e);bar(c,a,-4,w+4,h*.10,h*.90,0x0e0b11,1);bar(c,a,-4,w+4,h*.115,h*.885,0x2f2836,1)
    for i in range(16):x=(i+.5)*w/16;[bar(c,a,x-17,x+17,h*y0,h*y0+36,0x0b090d,1) for y0 in(.155,.80)]
    for i in range(4):
        x=(i+.5)*w/4;bar(c,a,x-172,x+172,h*.255,h*.745,0x15111a,1);bar(c,a,x-162,x+162,h*.275,h*.725,(0x73566a,0x6b5064)[i%2],1)
        bar(c,a,x-162,x+162,h*.615,h*.725,0x3b2c39,1);bar(c,a,x+30,x+104,h*.33,h*.64,0x2a1f2b,1);bar(c,a,x+38,x+96,h*.35,h*.64,0xd99a86,.95);poly(c,a,[(x+38,h*.64),(x+96,h*.64),(x+20,h*.725),(x-70,h*.725)],0xb07c76,.75)
        poly(c,a,[(x-64+15*math.cos(t),h*.47+15*math.sin(t)) for t in np.linspace(0,6.28,16)[:-1]],0x18121a,1);poly(c,a,[(x-82,h*.655),(x-78,h*.53),(x-50,h*.53),(x-46,h*.655)],0x18121a,1)   # 문을 마주 본 작은 뒷모습
    F=wrapn(120,60,171,2);sc=np.clip(wrapn(3,70,172,3)*3-2.2,0,1);c*=(.84+.28*F)[...,None];c+=(rgb(0xa99aae)-c)*(sc*.30)[...,None];save('p3-tape',c,a*.97)
def drag():
    """침대 다리와 문이 끌린 자국: 길게 닳은 줄"""
    n=wrapn(4,20,181,4);a=np.zeros((h,w),np.float32);c=np.zeros((h,w,3),np.float32)+rgb(0x2c2316)
    for q in(-.45,-.36,.36,.45):yy=q+.03*np.sin(2*np.pi*u+q*7);a=np.maximum(a,np.clip(1-np.abs(v-yy)/.035,0,1)*np.clip(n*1.8-.25,0,1))
    wn=np.clip(1-np.abs(v)/.62,0,1)**.8*np.clip(wrapn(5,3,185,5)*1.5-.1,0,1)*.34;m=wn>a;c=np.where(m[...,None],rgb(0xc9b684),c);save('p3-drag',c,np.maximum(a*.75,wn))
ALL=dict(march=march,rail=rail,cable=cable,tape=tape,drag=drag)
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL):ALL[n]()
    L='p3-road-march p3-rail p3-cable p3-tape p3-drag'.split();o=Image.new('RGB',(3*640,2*326),(92,98,90))
    for i,n in enumerate(L):
        m=Image.open(OUT+n+'.webp').convert('RGBA').resize((632,316));o.paste(m,((i%3)*640,(i//3)*326),m)
    o.save('/tmp/w/r17/sheets/f_p3.jpg',quality=88)
