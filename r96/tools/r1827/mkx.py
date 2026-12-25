"""덧그림: SA·SG 의 팔에 가렸던 몸(천 조각을 겹쳐 메움). 길게 뻗는 팔뼈(L)·풀린 종이(P)·소매 속(mth)은 mkp.py"""
from mkb import *
from scipy.ndimage import label as cc_
GP=dict(SA=[(372,266),(396,252),(430,250),(486,312),(486,420),(545,470),(545,640),(400,640),(382,520),(372,400),(360,300)],SG=[(284,262),(306,246),(346,248),(382,340),(388,450),(424,520),(424,650),(300,650),(290,520),(282,400),(276,300)],S=[(364,186),(396,168),(470,172),(548,172),(578,230),(594,330),(592,420),(588,500),(576,566),(540,560),(516,500),(470,470),(410,430),(376,420),(358,320),(354,220)],SR=[(318,236),(342,208),(378,197),(430,204),(496,232),(530,310),(546,392),(520,452),(470,470),(420,440),(330,440),(300,420),(300,320)])
AXG=dict(SA=(428,0),SG=(338,-26),S=(466,-150),SR=(424,-90))
UL={}
def under(v):
    """팔이 치워졌을 때 보일 옷자락: 원화의 몸은 그대로 두고 가려졌던 곳만 자락을 겹쳐 메운다"""
    a=art(v);L=Lay(740,870);m=lab(v,'body').astype(np.float32)*((1-poly([(550,500),(568,506),(588,548),(574,552),(550,530)],a.shape[:2])) if v=='S' else 1);m=cv2.GaussianBlur(m,(0,0),.8);m=np.clip(m*1.6-.3,0,1)*np.clip(a[...,3]/255*1.15-.08,0,1)
    G=GP[v];pm=poly(dense(G),m.shape)>.5;sd=cv2.distanceTransform(pm.astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((~pm).astype(np.uint8),cv2.DIST_L2,5);rs=np.random.RandomState(5);nz_=cv2.GaussianBlur(rs.randn(*m.shape).astype(np.float32),(0,0),sigmaX=2.2,sigmaY=11);nz_/=nz_.std();n2=cv2.GaussianBlur(rs.randn(*m.shape).astype(np.float32),(0,0),sigmaX=1.2,sigmaY=4);n2/=n2.std()
    gm=np.clip((sd-3+nz_*4.2+n2*1.6)/1.6+.5,0,1)      # 메운 자락의 가장자리도 찢긴 천처럼 들쭉날쭉하게
    L.over(np.ones((870,740,3),np.float32)*np.array([17,21,21],np.float32),gm)
    ax,y0=AXG[v]
    more=(('A',-86,560,.95,16,0,1.04,1.15),('A',112,540,.95,-14,1,1.,1.15),('B',-74,500,.9,12,0,1.06,1.15),('B',104,480,.9,-12,1,1.02,1.15),('A',-70,420,.85,10,0,1.08,1.15),('A',92,410,.85,-10,1,1.02,1.15),('B',-62,360,.8,8,0,1.08,1.1),('B',80,350,.8,-8,1,1.02,1.1)) if v in('S','SR') else ()
    if v=='S':more=(('A',116,742,.95,-9,1,1.,1.1),('B',122,676,.9,-10,1,1.02,1.1))+more
    for k,x,y,s,r,f,g,sy in more+(('A',84,716,1.,-7,1,1.,1.15),('A',30,730,1.05,0,0,1.05,1.15),('A',-22,716,1.,6,0,1.03,1.15),('B',96,664,.95,-8,1,.98,1.15),('B',44,676,1.,-3,1,1.05,1.15),('B',-6,664,1.,3,0,1.06,1.15),('A',70,610,.95,-6,1,1.02,1.15),('A',16,624,.98,1,0,1.07,1.15),('A',-30,560,.9,9,0,1.08,1.15),('A',46,540,.9,-5,1,1.02,1.15),('B',-8,480,.85,5,0,1.08,1.2),('B',50,470,.85,-6,1,1.02,1.2),('A',-34,420,.8,9,0,1.1,1.2),('A',30,408,.8,-3,1,1.04,1.2),('B',-14,350,.75,6,0,1.1,1.1),('B',34,340,.75,-4,1,1.04,1.1)):
        V_,P,sp=('SA',Q1,(385,850)) if k=='A' else ('SG',Q2,(305,806));c,q=cut(V_,P,fade=(36,0));c,q=warp(teal(gold(c,1.06)),q,L,sp,(ax+x,y+y0),s,r,bool(f),s*sy);L.over(tone(edge(c,q),g*1.05),q*gm,shadow=.55)
    if v=='SG':
        for k,x,y,s,r,f,g,sy in (('A',62,790,1.,-4,1,1.05,1.),('A',-28,784,1.,4,0,1.06,1.),('A',18,796,1.05,0,0,1.1,1.)):c,q=cut('SA',Q1,fade=(36,0));c,q=warp(teal(gold(c,1.06)),q,L,(385,850),(ax+x,y+y0),s,r,bool(f),s*sy);L.over(tone(edge(c,q),g*1.05),q*gm*cv2.GaussianBlur((np.mgrid[0:870,0:740][0]>545).astype(np.float32),(0,0),14),shadow=.3)
        m=m*(1-cv2.GaussianBlur(poly([(343,482),(359,482),(388,530),(374,544),(352,518)],m.shape),(0,0),1.))
    if v=='S':   # 손에 가렸던 배: SR 의 성한 허리
        BELLY=cv2.GaussianBlur(poly(dense([(418,292),(470,282),(520,290),(522,350),(500,372),(440,372),(412,340)]),m.shape),(0,0),3.);L.over(np.ones((870,740,3),np.float32)*np.array([24,20,18],np.float32),BELLY)
        for f in (1,0):
            c,q=cut('SR',[(340,268),(400,262),(420,284),(412,310),(402,334),(396,404),(370,408),(338,396),(330,330)]);w=cv2.dilate(lab('SR','wpn').astype(np.uint8),np.ones((5,5)));q=soft(q*(1-w),8.);c,q=warp(tone(c,.96),q,L,(396,335),(474 if not f else 466,314),1.08,0,bool(f));L.over(c,q)
    if v=='S':UL['S']=(L.c.copy(),L.a.copy())
    # 뼈손 둘레에 딸려 온 밝은 먹빛 테는 덜어 낸다
    h=lab(v,'handN','foreN') if v in('SA','SG') else lab(v,'handN');d=cv2.distanceTransform((~h).astype(np.uint8),cv2.DIST_L2,5);w=(d<3.2)&(a[...,:3].mean(-1)>62)&(a[...,0]>a[...,2]*1.02);m=m*(1-cv2.GaussianBlur(w.astype(np.float32),(0,0),.7));L.over(a[...,:3].copy(),m);l9,n9=cc_(L.a>.3);z9=np.bincount(l9.ravel());z9[0]=0;L.a*=cv2.GaussianBlur(cv2.dilate((l9==z9.argmax()).astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),.6);L.save(v+'_body');return L
if __name__=='__main__':
    for q in ('S','SR','SA','SG'):under(q)
    import mkf;BF,_,_=mkf.bodyF();o=Lay(740,870);o.over(*UL['S']);o.over(BF.c,BF.a);o.save('F_body');import mkp;mkp.longarm();mkp.paper();[mkp.mouth(v) for v in('SA','SG','B')]
    import subprocess;subprocess.run(['python3','vs.py','x1.jpg','.9','S_body','SR_body','F_body']);subprocess.run(['python3','vs.py','x2.jpg','2','L','P'])
