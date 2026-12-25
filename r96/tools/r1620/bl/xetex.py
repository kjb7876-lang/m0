# 거울 문 길의 그림: 여섯 거울 속 비친 길(뿌옇고 찢긴 모습에서 또렷한 모습으로) · 문 너머 지하철 승강장
import sys
from s1tex import *
W,H=420,900
def hall(j):
    r=R(40+j);y,x=np.mgrid[0:H,0:W].astype('f4');t=y/H;c0=np.array(((58,72,92),(62,78,98),(66,84,104),(74,94,114),(84,106,126),(98,122,140))[j],'f4');c1=np.array(((26,32,44),(28,36,48),(32,42,54),(38,50,62),(46,60,72),(56,72,84))[j],'f4');a=c0*(1-t)[...,None]+c1*t[...,None];sh=((x+.55*y)%360);a+=np.clip(1-np.abs(sh-120)/34,0,1)[...,None]*26+np.clip(1-np.abs(sh-190)/10,0,1)[...,None]*20
    im=Image.fromarray(np.clip(a,0,255).astype('u1'));d=ImageDraw.Draw(im);vy=int(H*.40);L=(170+j*14,196+j*11,214+j*8)
    d.rounded_rectangle([W//2-104,150,W//2+104,H-150],90,fill=tuple(int(v*(.46+.09*j)) for v in L))                                   # 길 끝의 빛
    [d.line([(W//2+s*110,H-190),(W//2+s*260,H)],fill=tuple(int(v*.6) for v in L),width=14) for s in(-1,1)]
    im=im.filter(ImageFilter.GaussianBlur(26));f=Image.new('L',(W,H),0);d=ImageDraw.Draw(f);N=(3,2,2,1,1,1)[j]                       # 비친 내 모습: 갈래가 하나로
    for q in range(N):
        cx=W//2+(q-(N-1)/2)*(86-14*j);d.ellipse([cx-38,238,cx+38,330],fill=255);d.polygon([(cx-18,320),(cx+18,320),(cx+30,346),(cx+82,372),(cx+96,520),(cx+86,640),(cx+62,640),(cx+66,560),(cx+72,730),(cx+44,734),(cx+44,872),(cx+8,872),(cx+4,734),(cx-4,734),(cx-8,872),(cx-44,872),(cx-44,734),(cx-72,730),(cx-66,560),(cx-62,640),(cx-86,640),(cx-96,520),(cx-82,372),(cx-30,346)],fill=255)
    f=f.filter(ImageFilter.GaussianBlur((15,12,9,7,4,2.2)[j]));k=np.asarray(f).astype('f4')[...,None]/255*(.55+.07*j);a=np.asarray(im).astype('f4');sil=np.array((22,27,38),'f4')*(1+.5*np.clip((x-W/2)/W,-.5,.5))[...,None];a=a*(1-k)+sil*k;rim=np.asarray(f.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(2))).astype('f4')[...,None]/255;a+=rim*np.array((90,110,124))*(j/5);n=r.rand(H//5,W//5).astype('f4');n=np.asarray(Image.fromarray(n).resize((W,H),3));a*=(.95+.10*n)[...,None]
    Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'xemirror%d.png'%j)
def platform():
    w,h=520,900;y,x=np.mgrid[0:h,0:w].astype('f4');t=y/h;a=np.array((206,220,214),'f4')*(1-.35*t)[...,None];im=Image.fromarray(a.astype('u1'));d=ImageDraw.Draw(im);vx,vy=w*.52,h*.42
    d.polygon([(0,h),(w,h),(vx+36,vy+30),(vx-36,vy+30)],fill=(150,156,150));d.polygon([(w*.62,h),(w*.72,h),(vx+16,vy+30),(vx+10,vy+30)],fill=(206,172,70));d.polygon([(w*.74,h),(w*2,h),(vx+40,vy+30),(vx+18,vy+30)],fill=(44,50,54))
    d.polygon([(0,0),(vx-36,vy-60),(vx-36,vy+30),(0,h)],fill=(178,192,184))
    for i in range(12): q=i/12;xx=(vx-36)*(1-(1-q)**1.0);yt=(vy-60)*q;yb=h+(vy+30-h)*q;d.line([(xx,yt),(xx,yb)],fill=(136,150,144),width=2)
    for f0,c in((.52,(46,104,84)),(.60,(46,104,84))): d.line([(0,h*f0),(vx-36,vy-60+90*f0)],fill=c,width=int(13))
    for i in range(6): q=1-.72**i;xx=vx+(w*.30-vx+60)*(1-q)*-.0+vx*0;d.polygon([(w*.18+(vx-w*.18)*q,h*.03+(vy-70-h*.03)*q),(w*.60+(vx-w*.60)*q,h*.03+(vy-70-h*.03)*q),(w*.60+(vx-w*.60)*q,h*.055+(vy-70-h*.055)*q),(w*.18+(vx-w*.18)*q,h*.055+(vy-70-h*.055)*q)],fill=(255,255,246))
    d.rounded_rectangle([w*.70,h*.30,w*1.3,h*.80],26,fill=(92,124,120));d.rounded_rectangle([w*.74,h*.35,w*.98,h*.53],14,fill=(250,240,206));d.rectangle([w*.70,h*.58,w,h*.61],fill=(226,226,214));im=im.filter(ImageFilter.GaussianBlur(3.0));im.save(OUT+'xeplatform.png')
def shades():
    """막에 비친 내 그림자 셋: 0 무릎을 안은 아이 1 칼을 짚고 선 사람 2 두 팔 벌려 안으려는 사람"""
    w,h=560,720
    for j in range(3):
        y,x=np.mgrid[0:h,0:w].astype('f4');q=np.hypot((x-w/2)/w,(y-h*.55)/h);a=np.array((150,164,214),'f4')*np.clip(1.22-1.25*q,.45,1.2)[...,None];m=Image.new('L',(w*2,h*2),0);d=ImageDraw.Draw(m);E=lambda X,Y,a,b:d.ellipse([(X-a)*2,(Y-b)*2,(X+a)*2,(Y+b)*2],fill=255);P=lambda L:d.polygon([(a*2,b*2) for a,b in L],fill=255);T=lambda L,wd:([d.line([(a*2,b*2) for a,b in L],fill=255,width=int(wd*2),joint='curve')],[E(a,b,wd/2,wd/2) for a,b in L]);c=w/2
        if j==0: E(c-34,372,52,58);E(c-46,356,56,50);T([(c-24,440),(c-52,520),(c-46,610)],96);T([(c-20,600),(c+78,470)],50);T([(c+78,470),(c+92,640)],44);T([(c-40,462),(c+30,520),(c+88,524)],32);E(c+112,646,42,17);T([(c-60,622),(c+60,628)],56)
        if j==1: E(c-10,170,44,54);P([(c-22,214),(c+2,214),(c+16,240),(c+66,258),(c+84,300),(c+70,420),(c+82,560),(c+52,572),(c+46,680),(c+14,680),(c-4,590),(c-24,590),(c-42,680),(c-74,680),(c-72,572),(c-104,560),(c-90,420),(c-102,300),(c-84,258),(c-36,240)]);T([(c+66,276),(c+104,352),(c+112,410)],32);T([(c-86,276),(c-112,360),(c-98,450)],32);T([(c+114,392),(c+126,676)],9);T([(c+92,424),(c+140,418)],11);T([(c+110,372),(c+112,412)],13)
        if j==2: E(c,176,44,53);P([(c-14,222),(c+14,222),(c+26,246),(c+78,256),(c+74,330),(c+58,430),(c+84,572),(c+50,580),(c+44,684),(c+12,684),(c+4,592),(c-4,592),(c-12,684),(c-44,684),(c-50,580),(c-84,572),(c-58,430),(c-74,330),(c-78,256),(c-26,246)]);[T([(c+s*70,276),(c+s*136,300),(c+s*212,232)],34) for s in(-1,1)];[E(c+s*222,220,20,22) for s in(-1,1)];[P([(c+s*64,262),(c+s*214,246),(c+s*196,300),(c+s*132,360),(c+s*62,400)]) for s in(-1,1)]
        k=np.asarray(m.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3.2))).astype('f4')[...,None]/255*.93;a=a*(1-k)+np.array((14,15,28),'f4')*k;Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'xeshade%d.png'%j)
if __name__=='__main__':
    shades()
    [hall(j) for j in range(6)];platform()
