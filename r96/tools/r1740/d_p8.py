# 8부 바닥 덧장: 두 현실의 방바닥(널마루, 잿빛 장판), 갈래 표시
from tk2 import *
import sys
def stamp(n,f,size=640):
    im=(np.clip(f,0,1)*255+.5).astype(np.uint8);r=cv2.resize(im,(size,size),interpolation=cv2.INTER_AREA);r=np.concatenate([r,r[:,::-1]],1);r=np.concatenate([r,r[::-1]],0);r=cv2.resize(r,(size,size),interpolation=cv2.INTER_AREA);Image.fromarray(r).save(f'/tmp/w/bl/decal/{n}.webp',quality=86,method=6);print(n,os.path.getsize(f'/tmp/w/bl/decal/{n}.webp')//1024,'KB')
def wood():
    s=Surf(0x7a583c,91);s.boards(.30,pal=(0x8a6445,0x7c583b,0x977050),axis='x',ends=(1.4,2.6));s.cracks(2,3,.012,.8,dark=.5);s.dirt(.22,2.4,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=.95,mean=108,con=1.12)
def vinyl():
    s=Surf(0x7c8488,92);ph(s,'old_linoleum_flooring_01',2.25,0x7f888c,.0,.9,.006);s.grid(1.125,pal=(0x88918f,0x727b80),chk=True,gap=.014,dh=.005,bevel=.008,grout=.5,mask=np.full((S,S),.75,np.float32));s.cracks(2,3,.014,1,dark=.5);s.dirt(.24,2.6,3);s.tone(.88+.24*fbm(2,6,4));return s.finish(sat=.85,mean=106,con=1.12)
def names(n='p8-name',W=900):
    """夢世: 장식처럼 숨어 있던 획들이 모여 바닥에 드러난 이름(둥근 금 선 안)"""
    from PIL import ImageFont,ImageDraw,ImageFilter
    # 글자는 화면에서 바로 서게: 바닥은 2:1 로 눌려 보이므로 위아래로 늘린 뒤 화면 가로 방향(+x,−y)으로 돌린다
    F=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',int(W*.23));t=Image.new('L',(W,W),0);ImageDraw.Draw(t).text((W*.5,W*.5),'夢世',font=F,fill=255,anchor='mm',stroke_width=2,stroke_fill=255)
    t=np.asarray(t).astype(np.float32)/255;gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(W,dtype=np.float32));u,v=(gx-W/2)*1.02,(gy-W/2)/1.75;w1=cv2.resize(fbm(16,31,3),(W,W))-.5;w2=cv2.resize(fbm(16,32,3),(W,W))-.5
    t=cv2.remap(t,u+W/2+w1*W*.022,v+W/2+w2*W*.018,cv2.INTER_LINEAR);k=cv2.GaussianBlur(t,(0,0),W*.0052);t=np.clip((k-(.40+.34*(cv2.resize(fbm(22,33,3),(W,W))-.5)))/.10,0,1)
    M=cv2.getRotationMatrix2D((W/2,W/2),45,1);t=cv2.warpAffine(t,M,(W,W),flags=cv2.INTER_LINEAR);m=Image.fromarray((t*255).astype(np.uint8))
    a=np.asarray(m).astype(np.float32)/255;yy,xx=np.mgrid[0:W,0:W].astype(np.float32);r=np.hypot(xx-W/2,yy-W/2)/(W/2);nz=cv2.resize(fbm(14,5,4),(W,W));fine=cv2.resize(fbm(60,8,3,(5,1)),(W,W));a*=np.clip((fine-.22)/.12,0,1)*.45+.55
    for q,w in((.90,.012),(.94,.005)):a=np.maximum(a,np.clip((w-np.abs(r-q))/.003,0,1)*np.clip((nz-.24)/.1,0,1))
    rs=np.random.RandomState(4)
    for k in range(26):
        t=k/26*6.283+rs.uniform(-.05,.05);p0=.72+rs.uniform(0,.03);p1=p0+rs.uniform(.06,.12);da=rs.uniform(-.10,.10);P=[(W/2+W/2*p*math.cos(t+da*q),W/2+W/2*p*math.sin(t+da*q)) for q,p in zip(np.linspace(0,1,6),np.linspace(p0,p1,6))];l=np.zeros((W,W),np.uint8)
        for i in range(5):cv2.line(l,tuple(int(v*16) for v in P[i]),tuple(int(v*16) for v in P[i+1]),255,max(1,int(W*.010*(1-i/5.5))),cv2.LINE_AA,4)
        a=np.maximum(a,l.astype(np.float32)/255*.9)
    c=np.ones((W,W,3),np.float32)*rgb(0xe0b45a)*(.80+.35*nz[...,None]);o=np.dstack([np.clip(c,0,1),np.clip(a,0,1)*.92]);Image.fromarray((o*255+.5).astype(np.uint8),'RGBA').save(f'/tmp/w/bl/decal/{n}.webp',quality=88,method=6);print(n,os.path.getsize(f'/tmp/w/bl/decal/{n}.webp')//1024,'KB')
if __name__=='__main__':
    names()
    if len(sys.argv)<2:stamp('p8-wood',wood());stamp('p8-vinyl',vinyl())
