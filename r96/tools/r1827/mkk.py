from paths27 import OUT9,ART9,HERE9
from mkb import *
CX,GY=400,800
def heap():
    """텅 빈 옷이 내려앉은 더미"""
    L=Lay()
    M2=cv2.GaussianBlur(poly(dense([(CX-236,GY-6),(CX-196,GY-66),(CX-150,GY-128),(CX-90,GY-196),(CX-20,GY-230),(CX+60,GY-218),(CX+130,GY-156),(CX+192,GY-70),(CX+238,GY-10),(CX+200,GY+70),(CX-200,GY+70)]),(L.H,L.W)),(0,0),1.2)
    def lay(c,m,sp,dp,s=1.,rot=0,flip=False,g=1.,sy=None,shadow=.55,sf=0,ed=True,k=None):
        c,m=warp(c,m,L,sp,dp,s,rot,flip,sy);m=m if k is None else m*k;L.over(tone(edge(c,m) if ed else c,g),m,shadow=shadow)
    # 바닥에 퍼진 자락(납작하게)
    c,m=pick('SR',['body']);Y,X=np.mgrid[0:870,0:740].astype(np.float32);m0=big(m*np.clip((Y-560)/50.,0,1),.05);c0=gold(c,1.2)
    lay(c0,m0,(340,850),(CX+46,GY-2),1.0,0,True,.92,sy=.44,shadow=0)
    lay(c0,m0,(330,850),(CX-34,GY+4),1.04,0,False,1.,sy=.42)
    c,m=pick('SA',['capN']);lay(gold(c),m,(390,470),(CX-60,GY-66),1.0,8,False,1.,sy=.55)
    c,m=pick('S',['capN']);lay(gold(c),m,(330,380),(CX+90,GY-70),.9,-6,True,.95,sy=.52)
    # 봉긋한 가운데: 겹친 자락
    MD=cv2.GaussianBlur(poly(dense([(CX-184,GY-46),(CX-150,GY-120),(CX-90,GY-172),(CX-20,GY-184),(CX+60,GY-176),(CX+130,GY-136),(CX+180,GY-70),(CX+184,GY-44),(CX+60,GY-30),(CX-80,GY-32)]),(L.H,L.W)),(0,0),1.2)
    L.over(np.ones((L.H,L.W,3),np.float32)*np.array([15,19,19],np.float32),MD)
    for a,x,y,s,r,f,g,sy in (('A',-150,-14,.9,44,0,1.05,.62),('A',152,-16,.9,-46,1,1.,.62),('B',-104,-2,.95,28,0,1.08,.60),('B',108,-4,.95,-30,1,1.04,.60),('A',-58,8,1.0,12,0,1.12,.62),('A',66,8,1.0,-14,1,1.08,.62),('B',4,12,1.0,0,0,1.14,.6),
                            ('B',-100,-62,.8,46,0,1.1,.7),('B',104,-60,.8,-48,1,1.05,.7),('A',-44,-52,.84,20,0,1.16,.66),('A',52,-56,.84,-20,1,1.1,.66)):
        v,P,sp=('SA',Q1,(385,850)) if a=='A' else ('SG',Q2,(305,806));c,m=cut(v,P,fade=(36,0));lay(teal(gold(c,1.06)),m*1.,sp,(CX+x,GY+y),s,r,bool(f),g*1.08,sy=s*sy,k=M2)
    c,m=cut('S',[(436,172),(480,182),(524,176),(530,214),(516,236),(446,236),(432,212)]);m=soft(m,7.);lay(tone(c,.92),m,(482,206),(CX+34,GY-112),.98,4,False,.9,sy=.86,shadow=.3)      # 두건 밑 목깃·금사슬
    n,l,q,_=cv2.connectedComponentsWithStats(cv2.morphologyEx((L.a>.4).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))),connectivity=8);L.a*=cv2.GaussianBlur(cv2.dilate((l==1+q[1:,4].argmax()).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,31))).astype(np.float32),(0,0),.8)      # 더미에서 떨어져 뜬 가닥은 버린다
    L.a*=1-cv2.GaussianBlur(poly([(180,550),(410,550),(410,601),(345,600.5),(328,595.5),(321,597),(303,604),(286,619),(240,637),(180,647)],(L.H,L.W)).astype(np.float32),(0,0),.7)      # 왼어깨 위로 뜬 긴 술
    return L
def capeK():
    """허물어진 어깨: 목깃 주름과 금사슬 앞섶이 접혀 덮인다"""
    L=Lay();c,m=cut('S',[(400,170),(440,176),(500,182),(545,190),(548,260),(536,330),(520,420),(480,440),(440,420),(410,330),(396,250)]);m=m*(1-lab('S','handN','armN'));m=soft(big(m,.3),16.);c,m=warp(tone(c,.95),m,L,(475,300),(CX-14,GY-120),1.05,62,False,.72);L.over(c,m)
    HF=[(486,12),(462,12),(440,22),(437,50),(428,74),(402,94),(376,110),(382,128),(400,146),(420,164),(444,182),(454,176),(450,150),(446,130),(452,112),(470,96),(474,84),(486,60)]
    F2=[(400,92),(436,98),(446,128),(456,160),(468,190),(446,184),(425,168),(408,148),(396,120)]
    for x,y,s,r,f in ((-70,-150,1.35,38,0),(-36,-168,1.3,12,0),(66,-150,1.35,-40,1),(26,-172,1.3,-14,1)):c,m=cut('S',F2);m=soft(m,9.);c,m=warp(gold(c,1.1,135),m,L,(430,140),(CX+x,GY+y),s,r,bool(f),s*.9);L.over(c,m,shadow=.35,sd=(0,6),sr=5)
    return L
def headK():
    L=Lay();P=[(400,196),(422,200),(440,214),(453,244),(460,290),(462,318),(452,336),(440,349),(420,358),(396,358),(374,346),(364,322),(361,280),(366,240),(380,210)];c,m=cut('SG',P);hand=poly([(440,322),(470,316),(470,366),(430,366)],m.shape);w=hand*(c.mean(-1)>26);c=c*(1-w)[...,None]+np.array([9,8,8],np.float32)*w[...,None]
    c,m=warp(c,m,L,(410,280),(CX+40,GY-196),1.04,-24,False,.92);L.over(tone(edge(c,m,1.6,.35),1.),m);return L
def headKB():
    """등을 보이고 내려앉은 두건: 뒷모습(B)의 두건과 목깃을 앞으로 고꾸라진 모양으로"""
    L=Lay();a=np.array(Image.open(A+'B_head.png')).astype(np.float32);c,m=warp(a[...,:3],a[...,3]/255,L,(430,190),(CX+24,GY-90),1.04,-13,False,.82);L.over(tone(c,1.),m);return L
def capeKB():
    L=Lay();F2=[(400,92),(436,98),(446,128),(456,160),(468,190),(446,184),(425,168),(408,148),(396,120)]
    for x,y,s,r,f in ((-104,-96,1.5,58,0),(-70,-140,1.45,38,0),(118,-92,1.5,-60,1),(84,-138,1.45,-40,1)):c,m=cut('S',F2);m=soft(m,9.);c,m=warp(gold(c,1.1,135),m,L,(430,140),(CX+x,GY+y),s,r,bool(f),s*.9);L.over(c,m,shadow=.35,sd=(0,6),sr=5)
    for x,y,s,r,f,g in ((-34,-28,.92,10,0,1.12),(60,-30,.92,-12,1,1.06),(14,-20,.96,0,0,1.16)):c,m=cut('SA',Q1,fade=(36,0));c,m=warp(teal(gold(c,1.06)),m,L,(385,850),(CX+x,GY+y),s,r,bool(f),s*.52);L.over(tone(edge(c,m),g*1.08),m,shadow=.5)
    return L
def armK():
    L=Lay();c,m=pick('SA',['armN'],drop=[[(360,480),(400,470),(425,500),(425,560),(360,560)],[(446,340),(500,340),(500,452),(462,446),(456,420),(450,390)]]);c,m=warp(gold(c,1.3,170),m,L,(402,250),(CX-40,GY-134),.72,-66,False,.84);L.over(tone(edge(c,m),.95),m,shadow=0);return L
def handK():
    L=Lay();a=art('SA');c,m=pick('SA',['foreN','handN']);k=np.clip((a[...,:3].mean(-1)-34)/22.,0,1);m=big(m*np.maximum(k,(np.mgrid[0:870,0:740][0]<530)*1.),.2);c,m=warp(c,m,L,(402,250),(CX-40,GY-134),.80,-66,False,.84);L.over(c,m);return L
def wpnK():
    """땅에 떨어진 두루마리: 쥐었던 손을 지우고 종이 결로 메운 원통 + 저절로 풀려 땅에 누운 종이 끝"""
    L=Lay();p=np.array(Image.open(A+'P.png')).astype(np.float32);q=np.zeros((L.H,L.W,3),np.float32);qa=np.zeros((L.H,L.W),np.float32);h,w=p.shape[:2];q[300:300+h,150:150+w]=p[...,:3];qa[300:300+h,150:150+w]=p[...,3]/255
    X=np.mgrid[0:L.H,0:L.W][1];qa*=(X>150+w-210);Y=np.mgrid[0:L.H,0:L.W][0].astype(np.float32);q2,m2=warp(q,qa,L,(150+w-200,300+h/2),(CX+252,GY+14),.92,5,True,.50);L.over(tone(q2,.86),m2)      # 바닥의 종이
    a=art('S');im=np.clip(a[...,:3],0,255).astype(np.uint8);ho=cv2.dilate((poly([(596,380),(664,380),(668,404),(654,416),(642,410),(636,428),(640,440),(624,444),(616,424),(604,428),(598,410)],a.shape[:2])>.5).astype(np.uint8),np.ones((3,3)));im=cv2.inpaint(im,ho,5,cv2.INPAINT_TELEA)
    B9=[(604,422),(622,402),(642,404),(655,408),(666,408),(676,414),(676,434),(664,444),(650,450),(641,472),(622,512),(604,502),(586,495),(562,488),(575,470),(592,440)]
    m=poly(dense(B9),a.shape[:2]);c=im.astype(np.float32);l=c.mean(-1);c=np.where((ho>0)[...,None],np.maximum(c,np.array([112,102,72],np.float32)*.9)*(lambda t:(np.where(t<55,112,t)/118.)[...,None]**1.4)(np.roll(q,(74,330),(0,1))[:870,:740].mean(-1)),c)
    c,m=warp(c,m,L,(622,456),(CX+212,GY-4),1.06,-47,False,.96);L.over(tone(edge(c,m,1.6,.35),1.),m,shadow=.55,sd=(0,6),sr=5);return L
KP=dict(body=heap,cape=capeK,head=headK,armN=armK,handN=handK,wpn=wpnK)
if __name__=='__main__':
    [f().save('KB_'+n) for n,f in(('head',headKB),('cape',capeKB))];G={k:f() for k,f in KP.items()};[g.save('K_'+k) for k,g in G.items()];o=show([G[k] for k in('body','cape','head','handN','armN','wpn')],OUT9+'/b3.jpg');o.save('K')
