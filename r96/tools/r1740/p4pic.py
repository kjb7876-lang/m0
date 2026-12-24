# 4부 그림 조각: 문틈 너머의 성 복도
from PIL import Image,ImageDraw,ImageFilter
import math,random
def hall(W=344,H=768):
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im,'RGBA');vx,vy=W*.54,H*.56
    def arch(k):  # k=1 앞 → 0 멀리
        w,h=W*k,H*k;x0=vx-(vx)*k;y1=vy+(H-vy)*k;x1=x0+w;y0=y1-h;r=(x1-x0)*1.15;c=(x0+x1)/2;P=[(x0,y1)]
        zs=y0+math.sqrt(max(1,r*r-(r-(x1-x0)/2)**2))
        for i in range(13):a=math.acos((r-(x1-x0)/2)/r)*i/12;P.append((x0+r-r*math.cos(a),zs-r*math.sin(a)))
        for i in range(12,-1,-1):a=math.acos((r-(x1-x0)/2)/r)*i/12;P.append((x1-r+r*math.cos(a),zs-r*math.sin(a)))
        return P+[(x1,y1)]
    cs=[(58,40,34),(84,58,42),(118,82,52),(160,114,66),(206,156,90),(246,208,140)]
    for i,k in enumerate((1,.80,.62,.46,.32,.20)):
        P=arch(k);d.polygon(P,fill=cs[i]+(255,));d.line(P,fill=(30,20,20,255),width=max(2,int(7*k)))
    for a in range(-6,7):d.line([(vx,vy+30),(vx+a*W*.22,H)],fill=(38,26,24,120),width=2)
    for k in(.9,.72,.55,.42,.32):y=vy+(H-vy)*k;d.line([(vx-W*k,y),(vx+W*k,y)],fill=(38,26,24,120),width=2)
    g=Image.new('RGBA',(W,H),(0,0,0,0));q=ImageDraw.Draw(g)
    for x,y,r in((W*.20,H*.40,11),(W*.85,H*.42,11),(W*.36,H*.47,7),(W*.72,H*.48,7)):q.ellipse((x-r*4,y-r*4,x+r*4,y+r*4),fill=(255,190,96,70));q.ellipse((x-r,y-r*1.5,x+r,y+r*1.5),fill=(255,232,176,255))
    im=Image.alpha_composite(im,g.filter(ImageFilter.GaussianBlur(2)));im.save('/tmp/w/r17/p4/hall.png')
def six():
    """여섯 거울 조각에 갇힌 같은 기사"""
    import numpy as np
    for k in range(6):
        W,H=300,1080;S=2;im=Image.new('RGB',(W*S,H*S));px=np.zeros((H,W,3),float);yy=np.linspace(0,1,H)[:,None];xx=np.linspace(-1,1,W)[None];n=.5+.5*np.sin(yy*9+xx*2+k);px[...,0]=.05+.08*(1-yy)+.03*n;px[...,1]=.08+.13*(1-yy)+.04*n;px[...,2]=.17+.26*(1-yy)+.06*n;im=Image.fromarray((np.clip(px,0,1)*255).astype('uint8')).resize((W*S,H*S));d=ImageDraw.Draw(im);cx=W*S/2;u=H*S/1080*1.0;q=lambda P:[(cx+x*u*2/2*1.0,(H*S)-y*u) for x,y in P]
        body=(126,150,196);dark=(58,74,112);lite=(190,208,238);cape=(34,40,66);red=(214,84,66);b0=150
        d.polygon(q([(-120,b0),(-150,b0+300),(-110,b0+560),(0,b0+600),(110,b0+560),(150,b0+300),(126,b0-10),(60,b0+20),(0,b0-14),(-60,b0+18)]),fill=cape)          # 망토
        for s_ in(-1,1):d.polygon(q([(s_*14,b0),(s_*66,b0),(s_*70,b0+130),(s_*80,b0+260),(s_*12,b0+270)]),fill=dark);d.polygon(q([(s_*26,b0+118),(s_*62,b0+118),(s_*58,b0+160),(s_*44,b0+176),(s_*28,b0+160)]),fill=body)
        d.polygon(q([(-86,b0+250),(86,b0+250),(72,b0+360),(-72,b0+360)]),fill=dark);d.polygon(q([(-72,b0+350),(72,b0+350),(104,b0+500),(70,b0+560),(-70,b0+560),(-104,b0+500)]),fill=body);d.polygon(q([(0,b0+350),(10,b0+350),(16,b0+500),(0,b0+556)]),fill=lite)
        for s_ in(-1,1):
            d.ellipse([cx+(s_*112-46)*u,H*S-(b0+572)*u,cx+(s_*112+46)*u,H*S-(b0+486)*u],fill=lite if s_<0 else body);d.polygon(q([(s_*146,b0+500),(s_*92,b0+500),(s_*60,b0+390),(s_*14,b0+350),(s_*24,b0+316),(s_*92,b0+356)]),fill=dark)
        t=(-26,18,-10,30,0,-18)[k];d.polygon(q([(-13+t*.1,b0+330),(13+t*.1,b0+330),(9+t,b0-40),(t,b0-66),(-9+t,b0-40)]),fill=lite);d.polygon(q([(-52,b0+326),(52,b0+334),(52,b0+346),(-52,b0+340)]),fill=(150,130,90));d.rectangle([cx-7*u,H*S-(b0+396)*u,cx+7*u,H*S-(b0+338)*u],fill=(70,50,50))
        y=b0+566;d.polygon(q([(-34,y),(34,y),(50,y+60),(44,y+116),(0,y+146),(-44,y+116),(-50,y+60)]),fill=body);d.polygon(q([(0,y),(34,y),(50,y+60),(44,y+116),(0,y+146)]),fill=dark);d.rectangle([cx-36*u,H*S-(y+84)*u,cx+36*u,H*S-(y+70)*u],fill=(10,10,18));d.rectangle([cx-5*u,H*S-(y+80)*u,cx+5*u,H*S-(y+10)*u],fill=(10,10,18));[d.ellipse([cx+(e*18-5)*u,H*S-(y+82)*u,cx+(e*18+5)*u,H*S-(y+72)*u],fill=red) for e in(-1,1)]
        d.polygon(q([(0,y+140),(-14,y+176),(-58,y+186),(-96,y+130),(-70,y+146),(-24,y+146)]),fill=(70,30,40))
        for i in range(3):a=(k*37+i*53)%100/100;x0=(-1+2*a)*W*S*.4;d.line([(cx+x0,0),(cx+x0*.3+(i-1)*90,H*S*(.4+.3*a)),(cx-x0*.6,H*S)],fill=(150,176,224),width=3)
        if k%2:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        im.resize((W,H),Image.LANCZOS).save(f'/tmp/w/r17/p4/six{k}.png')
if __name__=='__main__':hall();six()
def glass(W=400,H=760):
    """예배당 색유리: 여섯 빛깔 조각과 납줄"""
    S=2;im=Image.new('RGB',(W*S,H*S),(30,34,56));d=ImageDraw.Draw(im);C=[(176,64,60),(204,140,62),(196,182,96),(82,142,104),(74,118,182),(122,88,160)];cx,cy=W*S/2,H*S*.36;R=W*S*.42;lead=(18,18,24)
    for j in range(9):
        for i in range(5):
            x0,y0=i*W*S/5,H*S*(.02+j*.11);c=[(58,74,122),(70,92,140),(48,62,108)][(i*2+j)%3];d.polygon([(x0+W*S/10,y0-60),(x0+W*S/5,y0+40),(x0+W*S/10,y0+140),(x0,y0+40)],fill=c,outline=lead)
    for k in range(6):
        a=math.pi*2*k/6-math.pi/2
        for r0,r1,q in((.30,.98,.44),):
            P=[(cx+R*r0*math.cos(a),cy+R*r0*math.sin(a)),(cx+R*.72*math.cos(a-q),cy+R*.72*math.sin(a-q)),(cx+R*r1*math.cos(a),cy+R*r1*math.sin(a)),(cx+R*.72*math.cos(a+q),cy+R*.72*math.sin(a+q))];d.polygon(P,fill=C[k]);d.line(P+[P[0]],fill=lead,width=9)
    d.ellipse([cx-R*.30,cy-R*.30,cx+R*.30,cy+R*.30],fill=(236,216,160),outline=lead,width=9);d.ellipse([cx-R*1.02,cy-R*1.02,cx+R*1.02,cy+R*1.02],outline=lead,width=12)
    x=cx;d.rectangle([x-13,H*S*.66,x+13,H*S*.95],fill=(226,196,120));d.rectangle([x-62,H*S*.73,x+62,H*S*.755],fill=(226,196,120));[d.line([(W*S*f,0),(W*S*f,H*S)],fill=lead,width=10) for f in(.333,.667)];[d.line([(0,H*S*f),(W*S,H*S*f)],fill=lead,width=10) for f in(.62,.80)]
    im.resize((W,H),Image.LANCZOS).save('/tmp/w/r17/p4/glass.png')
if __name__=='__main__':glass()
