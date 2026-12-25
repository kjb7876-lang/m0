"""우리(코어)에 가려져 원화에 없는 앞치마·허리를 같은 보스의 다른 원화에서 옮겨 그린다 → art/{F,FP,FA,S}2.png 와 w/{…}2_lab.npz (치마·몸통 조각만)
앞모습 셋의 빈자리에는 뒷모습 치마(좌우 거울)와 앞모습 띠를, 옆모습의 빈자리에는 내지르기 원화(SA)의 앞쪽 치마 폭을 줄마다 맞춰 넣는다. 코어를 들어 올려도 몸이 뚫려 보이지 않는다."""
import sys;sys.path[:0]=['/tmp/b69','/tmp/my','/tmp/pup','/tmp/kn4']
from gcut import *
import seg as SG
from scipy.ndimage import binary_erosion
D='/tmp/b69/';N9=1280;YY,XX=np.mgrid[0:N9,0:N9].astype(np.float32)
def lab(v):z=np.load(D+f'w/{v}_lab.npz');return [str(x) for x in z['n']],z['l']
def pm(P):m=np.zeros((N9,N9),np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],1,cv2.LINE_8,4);return m>0
def near(a,ok):i=edt(~ok,return_distances=False,return_indices=True);return a[i[0],i[1]]
fx=lambda P,y:np.interp(y,[p[1] for p in P],[p[0] for p in P])
def rows(v,names,ymap,dl,dr,sl,sr,gain=1.):
    """줄마다 왼·오른 둘레를 맞춰 옮긴다. ymap [(받는 y, 주는 y)…], dl·dr 받는 쪽 둘레, sl·sr 주는 쪽 둘레(sl 이 오른쪽이면 좌우 거울)"""
    b=SG.art(v);n,l=lab(v);ok=np.isin(l,[n.index(k) for k in names if k in n])&(b[...,3]>200);ys=np.interp(YY,[p[0] for p in ymap],[p[1] for p in ymap]).astype(np.float32);x0,x1=fx(dl,YY),fx(dr,YY);u0,u1=fx(sl,ys),fx(sr,ys);mx=(u0+(XX-x0)*(u1-u0)/(x1-x0)).astype(np.float32)
    c=cv2.remap(near(b[...,:3],ok),mx,ys,cv2.INTER_LINEAR)*gain;k=cv2.remap(ok.astype(np.uint8),mx,ys,cv2.INTER_NEAREST)>0;return c,k
def compose(v,L9,force=(),grow=4,feather=9.,drop=(),match=0.):
    """L9 [(조각, (색, 쓸 수 있는 자리), 메울 자리 다각형)…] 앞에 적은 것이 위. 치마는 ('s', …, 다각형, 나누는 줄 둘)"""
    a=SG.art(v);n,l=lab(v);bad=np.zeros(l.shape,bool)
    for P in force:bad|=pm(P)
    gone=np.zeros(l.shape,bool)
    for P in drop:gone|=pm(P)
    nn=['torso','s0','s1','s2'];O=np.zeros((N9,N9,4),np.float32);L=-np.ones_like(l);done=np.zeros(l.shape,bool)
    for q in L9:
        ks=['s0','s1','s2'] if q[0]=='s' else [q[0]];S=pm(q[2])&~done;own=np.isin(l,[n.index(k) for k in ks if k in n])&~done&~gone;core=binary_erosion(own&~bad,iterations=grow)|(own&~pm(q[2]));hole=S&~core;c,ok=q[1];c=np.where(ok[...,None],c,near(c,ok));w=np.clip(edt(hole)/feather,0,1)[...,None]
        if match and q[0]=='s':      # 채운 결의 밝기를 맞닿은 원화 쪽 밝기에 맞춰 천천히 잇는다(우리 밑에 활꼴 금이 남지 않게)
            lu=lambda z:z@np.array([.3,.59,.11],np.float32)
            bl=lambda z,m:cv2.GaussianBlur((z*m).astype(np.float32),(0,0),13)/np.maximum(cv2.GaussianBlur(m.astype(np.float32),(0,0),13),1e-3)
            e1=np.isin(l,[n.index(k) for k in ks if k in n])&~bad&~gone&(a[...,3]>200);r=np.clip(bl(lu(a[...,:3].astype(np.float32)),e1)/np.maximum(bl(lu(c),np.ones_like(e1)),1),.5,1.45);r=cv2.GaussianBlur(near(r,core),(0,0),9);d=edt(hole);c=np.clip(c*(1+(r-1)*np.exp(-(d/match)**2))[...,None],0,255)
        base=near(a[...,:3],core) if core.any() else c;col=np.where(hole[...,None],base*(1-w)+c*w,a[...,:3]);m=hole|core;O[m,:3]=col[m];O[m,3]=np.where(hole,255,a[...,3])[m]
        if q[0]=='s':
            a0,a1=fx(q[3][0],YY),fx(q[3][1],YY);g=np.where(XX<a0,1,np.where(XX<a1,2,3))
            for k in ks:
                if k in n:L[(l==n.index(k))&core]=nn.index(k)
            L[S&m]=g[S&m]
        else:L[m]=nn.index(q[0])
        done|=m
    use=[i for i in range(4) if (L==i).any()];T=-np.ones_like(L)
    for j,i in enumerate(use):T[L==i]=j
    Image.fromarray(np.clip(O,0,255).astype(np.uint8),'RGBA').save(D+f'art/{v}2.png',compress_level=1);np.savez(D+f'w/{v}2_lab.npz',n=[nn[i] for i in use],l=T)
    b=np.argwhere(T>=0);y0,x0=b.min(0);y1,x1=b.max(0);t=O[...,3:]/255;im=np.array([112,118,130.])*(1-t)+O[...,:3]*t;return im[max(y0-10,0):y1+10,max(x0-10,0):x1+10].astype(np.uint8)
BL=[(560,478),(470,580),(440,690),(412,770),(395,835),(388,990)];BR=[(730,478),(815,585),(858,690),(875,775),(890,835),(898,1000)];SK=('s0','s1','s2','thighL','thighR')
AL0=[(560,702),(560,760),(560,820),(560,890),(555,950)];AR1=[(652,702),(655,735),(672,757),(697,780),(742,830),(769,862),(787,890),(797,930),(819,985)]
SL0=[(600,660),(594,720),(590,800),(594,870),(597,945)];SR1=[(691,660),(698,690),(707,725),(721,780),(737,840),(750,895),(760,945),(775,985)]
def run(vs):
    R=[]
    if 'F' in vs:
        P=[(548,463),(520,500),(496,540),(478,572),(470,600),(450,640),(446,668),(438,700),(432,740),(424,775),(410,805),(418,850),(440,860),(470,885),(500,915),(560,925),(650,930),(740,925),(800,905),(840,880),(870,850),(886,806),(872,770),(862,735),(855,700),(847,668),(838,645),(828,600),(812,572),(795,540),(768,500),(742,463)]
        DL=[(x+3,y-10) for x,y in BL];DR=[(x+3,y-10) for x,y in BR];MX=lambda P:[(1293-x,y) for x,y in P]
        R.append(compose('F',[('s',rows('B',SK,[(468,478),(990,1000)],MX(DR),MX(DL),BR,BL,.80),P,([(597,470),(505,890),(505,960)],[(692,470),(748,900),(748,960)]))],[SG.F_CH[26:]+[(432,690),(868,690)]],8,15.,drop=[[(372,768),(415,768),(415,796),(372,796)],[(874,770),(905,770),(905,796),(874,796)]],match=70.))
    if 'FP' in vs:
        dl=[(596,690),(548,735),(505,800),(480,840),(450,920),(440,1010)];dr=[(764,690),(812,735),(838,800),(852,845),(875,930),(880,1010)]
        T=rows('F',('torso',),[(560,250),(700,466)],[(588,560),(592,620),(596,700)],[(772,560),(768,620),(764,700)],[(560,250),(566,400),(560,466)],[(735,250),(730,400),(736,466)],.86)
        R.append(compose('FP',[('torso',T,[(602,640),(764,640),(766,680),(754,708),(608,708),(596,680)]),('s',rows('B',SK,[(690,478),(868,845),(950,915),(1060,1000)],dl,dr,BR,BL,.84),[(596,690),(566,700),(556,697),(561,711),(541,722),(530,720),(537,741),(521,757),(510,756),(517,775),(505,800)]+dl[3:5]+[(470,900),(540,925),(560,960),(680,965),(735,960),(800,930)]+dr[1:5][::-1]+[(764,690)],([(635,690),(545,900),(540,960)],[(720,690),(735,900),(735,960)]))],[SG.FP_CH[21:]+[(530,740),(820,740)],[(536,696),(622,684),(622,712),(586,742),(536,742)]],5,11.,drop=[[(516,672),(592,672),(592,692),(552,740),(524,772),(508,770)],[(588,686),(624,686),(624,712),(588,712)]],match=55.))
    if 'FA' in vs:
        dl=[(560,690),(520,735),(480,800),(452,835),(420,880),(392,950),(384,1000)];dr=[(714,690),(764,740),(800,800),(828,850),(828,900),(815,960),(790,1000)]
        T=rows('F',('torso',),[(545,262),(702,466)],[(545,545),(552,620),(560,702)],[(735,545),(722,620),(714,702)],[(560,262),(566,400),(560,466)],[(735,262),(730,400),(736,466)],.86)
        R.append(compose('FA',[('torso',T,[(585,556),(690,556),(735,600),(738,640),(720,690),(708,704),(566,704),(554,690),(540,640),(546,600)]),('s',rows('B',SK,[(690,478),(872,845),(955,915),(1040,1000)],dl,dr,BR,BL,.86),[(560,690)]+dl[1:5]+[(470,935),(530,960),(560,975),(680,975),(735,960),(790,930)]+dr[1:5][::-1]+[(714,690)],([(600,690),(530,900),(515,985)],[(672,690),(700,900),(690,985)]))],[SG.FA_CH[23:]+[(458,760),(840,760)],[(584,622),(618,622),(618,660),(584,660)],[(672,618),(708,618),(708,660),(672,660)],[(612,682),(664,682),(664,712),(612,712)]],5,11.,match=55.))
    if 'S' in vs:
        P=[(540,690),(560,672),(604,660)]+SR1[:7]+[(700,960),(650,930),(612,900),(570,890),(545,850),(528,780),(530,720)]
        R.append(compose('S',[('s',rows('SA',('s0','s1','s2'),[(655,701),(945,952),(990,990)],SL0,SR1,AL0,AR1,.90),P,([(600,660),(596,870),(606,960)],[(648,660),(668,800),(700,890),(706,960)]))],[[(640,700),(664,690),(700,664),(710,770),(640,770)]]))
    return R
if __name__=='__main__':
    R=run(sys.argv[1:] or ['F','FP','FA','S']);h=1000;I=[Image.fromarray(x) for x in R];I=[i.resize((int(i.width*h/i.height),h),Image.LANCZOS) for i in I];o=Image.new('RGB',(sum(i.width+10 for i in I),h));x=0
    for i in I:o.paste(i,(x,0));x+=i.width+10
    o.save(D+'fill.jpg',quality=90);print(o.size)
