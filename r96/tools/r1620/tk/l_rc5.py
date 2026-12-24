# R-03 맘몬의 금고 바닥·벽 — 보관
from l_rc import *
def vaultfloor(seed,mean):
    """금고 바닥: 무광 검은 강철판과 놋쇠 이음매, 끌린 자국"""
    s=Surf(0x8a6c36,seed);q=T/2;rs=s.rs
    for j in range(2):
        for i in range(2):
            c=rgb((0x4b4a50,0x434248)[(i+j)%2])*(1+rs.uniform(-.03,.03));s.add(s.mask(s.rect(i*q+.045,j*q+.045,(i+1)*q-.045,(j+1)*q-.045)),c,.012,.03)
            for a in(.20,q-.20):
                for b in(.20,q-.20): s.disc(i*q+a,j*q+b,.050,0x6e5830,.014,.03)
    n=fbm(20,seed+5,3,(6,1));s.tone(1+.10*np.clip((n-.66)/.2,0,1));s.tone(.95+.09*fbm(4,seed+2,3));s.dirt(.18,2.2,3,lo=.5,hi=.95);return s.finish(mean=mean,ao=.6)
def depositwall(seed,mean):
    """대여 금고 벽: 놋빛 작은 문이 빈틈없이 들어찼다. 문마다 열쇠 구멍 둘과 빈 이름표, 몇은 비스듬히 열렸다"""
    s=Surf(0x2c2620,seed,wall=True);nx,ny=8,6;w,h=T/nx,(T-.30)/ny;rs=s.rs
    for j in range(ny):
        for i in range(nx):
            x0,y0=i*w+.018,.30+j*h+.018;x1,y1=x0+w-.036,y0+h-.036;c=rgb(int(rs.choice((0x8b6f3e,0x7f6538,0x957846,0x86693a))))*(1+rs.uniform(-.05,.05));s.add(s.mask(s.rect(x0,y0,x1,y1)),c,.024,.03);s.add(s.mask(s.rect(x0+.05,y0+.05,x1-.05,y1-.05)),c*1.06,-.006,.02);cx=(x0+x1)/2;s.box(cx-.10,y1-.21,cx+.10,y1-.12,0xb7ad92,.008,.01)
            for d in(-.07,.07): s.disc(cx+d,y0+.24,.036,0xb08f52,.014,.02);s.disc(cx+d,y0+.24,.014,0x15110d,-.01,.005)
    s.box(0,0,T,.30,0x3a3028,.045,.03);s.box(0,.28,T,.325,0xa88442,.050,.02);s.dirt(.26,2.4,3,0x2a1f16,lo=.5,hi=.95);return s.finish(mean=mean,ao=.9)
LOOKS={
 'goldvault':lambda:(even(vaultfloor(351,86)),depositwall(352,142)),
}
if __name__=='__main__': look('goldvault',*LOOKS['goldvault']())
