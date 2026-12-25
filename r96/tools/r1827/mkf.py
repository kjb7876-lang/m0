from mkb import *
def bodyF():
    """앞에서 본 몸통: S 의 앞섶 장식을 가운데로 당긴다"""
    a=art('S');Y,X=np.mgrid[0:870,0:740].astype(np.float32);w=np.exp(-((X-478)/44.)**2)*np.clip((Y-150)/40.,0,1)*np.clip((690-Y)/120.,0,1);b=cv2.remap(a,X+22*w,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);b=np.clip(b,0,255);L=Lay(740,870);m=lab('S','body').astype(np.float32)*(1-poly([(550,500),(568,506),(588,548),(574,552),(550,530)],a.shape[:2]));m=cv2.remap(m,X+22*w,Y,cv2.INTER_LINEAR);L.over(b[...,:3],m*b[...,3]/255);return L,b,m>.5
def headF():
    """정면 두건: SG 의 숙인 두건을 S 의 목깃 위에"""
    L=Lay(740,870);c,m=pick('S',['head']);Y,X=np.mgrid[0:870,0:740].astype(np.float32);m=m*np.clip((Y-(74+.0*X))/12.,0,1)*np.clip((452-X)/6.,0,1);L.over(c,m)      # 왼쪽 목깃 주름
    c,m=pick('S',['head']);m=m*np.clip((Y-104)/8.,0,1)*np.clip((X-528)/3.,0,1);L.over(c,m)      # 오른쪽 앞깃
    a=art('SG');P=[(399,206),(414,208),(429,219),(442,235),(450,255),(456,286),(460,308),(462,318),(452,336),(440,349),(420,358),(396,358),(374,346),(364,322),(361,280),(365,244),(380,217)];c,m=cut('SG',P);bl=poly(dense([(382,318),(400,306),(424,302),(446,306),(456,318),(450,334),(434,346),(412,352),(388,346),(372,334)]),m.shape);hand=poly([(440,322),(470,316),(470,366),(430,366)],m.shape);c=c*(1-hand[...,None])+np.array([9,8,8],np.float32)*hand[...,None]
    t_,n_=cut('SR',[(383,56),(394,56),(404,62),(418,67),(430,74),(436,84),(424,92),(412,90),(402,82),(394,72),(383,64)]);t_,n_=warp(gold(t_,1.1,140),n_,L,(424,82),(478,24),.92,8);L.over(tone(t_,.9),n_)      # 두건 끝의 술
    c,m=warp(c,m,L,(406,205),(482,17),1.04,0,False,1.09);L.over(tone(edge(c,m,1.6,.35),1.),m,shadow=.5,sd=(0,6),sr=6);return L
def capF():
    L=Lay(740,870);c,m=pick('S',['capN']);c,m=warp(c,m,L,(330,300),(562,262),.72,4,True);L.over(tone(c,.9),m);return L
if __name__=='__main__':
    B,_,_=bodyF();H=headF();C=capF();B.save('F_body');H.save('F_head');C.save('F_capF')
    def S(*n):L=Lay(740,870);c,m=pick('S',n);L.over(c,m);return L
    o=Lay(740,870)
    for l in (C,S('capN'),S('armF','foreF','wpn','str'),B,H,S('armN'),S('handN')):o.over(l.c,l.a)
    o.save('F')
