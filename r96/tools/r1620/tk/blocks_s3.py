# 죽음의 시간(S03-4) 대련장 기둥 넷을 감싸는 덩어리: 아래는 찢긴 보호대, 위는 갈라져 벽돌이 드러난 회칠. 옆면 한 장이 남·동 두 면에 들어간다
from blocks_s6 import *
def stopside(seed=381):
    s=Surf(0x868a91,seed,wall=True);r=s.rs;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U;s.tone(.86+.22*fbm(9,seed,5));B=Surf(0x55433a,seed+1,wall=True);n=26;h=T/n
    for j in range(n):
        x=-.36*(j%2)
        while x<W: a,b=max(0,x),min(W,x+.70);(B.box(a+.02,j*h+.02,b-.02,(j+1)*h-.02,rgb((0x6b4a3e,0x5e4238,0x775448)[r.randint(3)])*r.uniform(.86,1.08),.022,.014) if b-a>.08 else None);x+=.72
    Y=T-yy   # 바닥에서 잰 높이
    f=fbm(4,seed+4,6);d=np.minimum(np.hypot((xx-2.62)/.92,(Y-2.86)/.74),np.hypot((xx-.20)/.62,(Y-3.56)/.46));m=np.clip((1.0-d+(f-.5)*.9)/.05,0,1);s.c=s.c*(1-m[...,None])+B.c*m[...,None];s.h=s.h*(1-m)+(B.h-.05)*m
    s.cracks(4,seed+5,.018,1.9,0x2c2e33)
    q=5;w=W/q;P=1.80
    for i in range(q): s.box(i*w+.018,.12,(i+1)*w-.018,P,rgb(0x4a2328)*r.uniform(.92,1.08),.070,.07);s.line([(i*w+w/2,.26),(i*w+w/2,P-.16)],.012,0x351619,-.008)
    s.box(0,P,W,P+.10,0x24262a,.085,.03);s.box(0,0,W,.13,0x1d1f23,.085,.03)
    for x,y,l,a in((1.55,1.24,.46,-1.25),(2.98,.92,.34,-1.9)):   # 찢긴 틈: 검은 입 속에 솜이 비어져 나왔다
        z=[(x+l*t*math.cos(a)+.03*math.sin(t*5),y+l*t*math.sin(a)) for t in np.linspace(0,1,9)];s.line(z,.075,0x121317,-.05);s.line(z[2:7],.032,0x8e8a7c,.010,.8)
    s.dirt(.22,2.4,3,0x1b1c20,lo=.48,hi=.94);out(s,'stopside',W,H,(226,230,238),96)
def stoptop(seed=382):
    s=Surf(0x4a4d54,seed);r=s.rs;s.tone(.86+.26*fbm(8,seed+1,5));yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/U
    for q in((0,0,W,.20),(0,W-.20,W,W),(0,0,.20,W),(W-.20,0,W,W)): s.box(*q,0x6d7178,.045,.06)
    f=fbm(5,seed+3,5);d=np.hypot((xx-W*.52)/1.05,(yy-W*.50)/.90);m=np.clip((1-d+(f-.5)*.9)/.06,0,1);s.c=s.c*(1-m[...,None])+rgb(0x25272c)*m[...,None];s.h=(s.h-.09*m).astype(np.float32)
    for k in range(4): x=W*.37+k*W*.085;s.line([(x,W*.33),(x+.05,W*.67)],.030,0x5e4438,.05,.9)
    s.cracks(4,seed+5,.016,1.4,0x1d1e22);s.dirt(.22,2.3,3,0x17181c,lo=.46,hi=.95);out(s,'stoptop',W,W,(226,230,238),76)
if __name__=='__main__':
    stopside();stoptop()
