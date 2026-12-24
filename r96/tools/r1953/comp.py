"""원화 조각으로 지은 것: 총에 가린 데까지 온전한 가슴(S+A), 앞가슴(S 오른쪽 + L 왼쪽), 뒤통수, 외투 등판, 뒤에서 본 장화, 붉은 실. 모두 백색 사수 원화의 점만 옮겨 오거나 같은 빛깔로 그린다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import numpy as np,cv2,math
import pcs as P
from piece import make,poly,dense,edt
from paths953 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
f32=np.float32
GOLD=np.array([196,164,104],f32);GD=np.array([96,70,38],f32);RED=np.array([158,34,42],f32);INK=np.array([20,14,16],f32)
def rem(a,mx,my):return cv2.remap(a.astype(f32),mx.astype(f32),my.astype(f32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def nored(a,own):
    """외투 천에서 붉은 실과 금 줄을 지워 민무늬 천을 얻는다"""
    c=np.clip(a[...,:3],0,255).astype(np.uint8);h=cv2.cvtColor(c,cv2.COLOR_RGB2LAB).astype(f32);bad=((h[...,1]-128>14)|(h[...,2]-128>9)|(h[...,0]<120))&own;bad=cv2.dilate((bad|~own).astype(np.uint8),np.ones((5,5),np.uint8));return cv2.inpaint(c,bad,5,cv2.INPAINT_TELEA).astype(f32),own&(bad==0)
_T={}
def cloth(H,W,seed=0):
    """원화 외투 자락의 민무늬 천을 이어 붙인 넓은 천(밝기 고름)"""
    k=(H,W,seed)
    if k not in _T:
        a=P.pic('L');own=P.lab('L','skL')&(cv2.erode(P.lab('L','skL').astype(np.uint8),np.ones((9,9)))>0);c,ok=nored(a,own);y0,y1,x0,x1=300,520,372,470;s=c[y0:y1,x0:x1];o=own[y0:y1,x0:x1];m=s[o].mean(0);lo=cv2.GaussianBlur(np.where(o[...,None],s,m).astype(f32),(0,0),14);d=np.where(o[...,None],s-lo,0)
        yy,xx=np.mgrid[0:H,0:W];q=lambda n,p:np.where((n//p)%2==0,n%p,p-1-n%p);d=cv2.GaussianBlur(d,(0,0),.6);_T[k]=(m,d[q(yy+20*seed,180)+10,q(xx,56)+14])
    return _T[k]
def stroke(im,L,w,c,al=1.):
    """부드러운 줄 하나(네 배로 그려 줄임)"""
    H,W=im.shape[:2];m=np.zeros((H*4,W*4),np.uint8);cv2.polylines(m,[np.round(np.array(L,float)*4+1.5).astype(np.int32)],False,255,max(1,int(round(w*4))),cv2.LINE_AA);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(f32)/255*al;im[...,:3]=im[...,:3]*(1-m[...,None])+np.asarray(c,f32)*m[...,None];return m
def gold(im,L,w=2.2):
    stroke(im,np.array(L)+[.0,.9],w+1.2,GD,.75);stroke(im,L,w,GOLD);stroke(im,np.array(L)-[.0,.5],w*.4,[236,214,160],.8)
def torsoS():
    """총과 팔에 가린 배와 허리를 겨눈 원화(A)에서 옮겨 이은 온전한 가슴"""
    s=P.pic('S').copy();own=P.lab('S','torso');a=P.pic('A');oa=P.lab('A','torso')|P.lab('A','skN');M=cv2.getAffineTransform(np.array([(388,238),(344,322),(403,300)],f32),np.array([(376,252),(343,320),(394,300)],f32));H,W=own.shape;yy,xx=np.mgrid[0:H,0:W].astype(f32);mx=M[0,0]*xx+M[0,1]*yy+M[0,2];my=M[1,0]*xx+M[1,1]*yy+M[1,2]
    b=rem(a[...,:3],mx,my);ob=rem(oa.astype(f32),mx,my)>.5;w=np.zeros_like(own)
    for n in('wpn','foreR','handR','armR','paul','armL'):w|=P.lab('S',n)
    U=poly([(312,196),(305,240),(307,285),(309,318),(320,334),(341,335),(346,326),(394,326),(402,318),(410,280),(412,190),(380,170)],own.shape)>.5;own=own&(edt(~w)>2.2)&((edt(own)>2.8)|(np.mgrid[0:H,0:W][0]<186));m9,d9=cloth(H,W,1);sh=np.clip(1-(330-xx)/70,.62,1)[...,None];o=(m9*.93+d9)*sh;o=np.where(ob[...,None],b,o);full=own|U;im=np.where(own[...,None],s[...,:3],o)
    k=cv2.GaussianBlur((own).astype(f32),(0,0),1.6)[...,None];im=np.where((full&(edt(~own)<4)&(edt(own)<4))[...,None],s[...,:3]*np.where(own[...,None],1,0)+np.where(own[...,None],0,1)*o,im);z=np.dstack([im,full*255.]).astype(f32);return z,full
def torsoF():
    """앞가슴: 오른쪽 반은 S, 왼쪽 반은 L"""
    s,o=torsoS();l=P.pic('L');ol=P.lab('L','torso')|P.lab('L','skL');H,W=o.shape;yy,xx=np.mgrid[0:H,0:W].astype(f32);b=rem(l[...,:3],xx-23,yy-10);ob=rem(ol.astype(f32),xx-23,yy-10)>.5;obT=rem(P.lab('L','torso').astype(f32),xx-23,yy-10)>.5;xc=np.interp(yy[:,0],[150,165,213,240,300,336],[366,373,387,389,390,384])[:,None];L=xx>=xc;w=np.zeros_like(o)
    for n in('wpn','foreL','handL','armL','cap'):w|=P.lab('L',n)
    w=rem(w.astype(f32),xx-23,yy-10)>.5;U=poly([(384,165),(432,168),(446,200),(448,250),(447,300),(444,337),(384,340)],o.shape)>.5;m9,d9=cloth(H,W,2);c=(m9*.96+d9)*np.clip(1-(xx-405)/90,.66,1)[...,None];ob=ob&(edt(~w)>2.2)
    b2=rem(s[...,:3],2*387-xx,yy);o2=rem(o.astype(f32),2*387-xx,yy);m2=(cv2.GaussianBlur((o2>.9).astype(f32),(0,0),2.)*np.clip((yy-232)/14,0,1)*np.clip((o2-.5)*2,0,1))[...,None];c=c*(1-m2)+b2*m2*np.clip(1-(xx-425)/110,.8,1)[...,None]      # 왼쪽 앞섶 아래: 오른쪽 앞섶을 뒤집어 금 줄과 붉은 실을 잇는다
    ob=ob&~((yy<176)&(xx>418+(yy-150)*.2))&~(yy<158);dk=(yy<190-(xx-384)*.1)&(xx<414)&~ob;n9=np.random.RandomState(5).normal(0,1,o.shape).astype(f32);ink=np.array([46,42,44],f32)+cv2.GaussianBlur(n9,(0,0),1.)[...,None]*3
    r=np.where(ob[...,None],b,np.where((o&(xx<404))[...,None],s[...,:3],np.where(dk[...,None],ink,c)));U&=~((yy<158));full=np.where(L,((ob&obT)|U),o)>0;im=np.where(L[...,None],r,s[...,:3]);return np.dstack([im,full*255.]).astype(f32),full
def rows(v,Y,xe,xo,wd,cx,H,W,y0,dark=.0,mirror=True):
    """옆모습의 뒤쪽 반을 줄마다 펴서 뒤에서 본 모습으로: 가운데 = 뒤 테두리 xe(y), 가장자리 = xo(y). wd(y) 반너비"""
    a=P.pic(v);yy,xx=np.mgrid[0:H,0:W].astype(f32);sy=yy+y0;w=np.interp(sy,Y,wd);e=np.interp(sy,Y,xe);o=np.interp(sy,Y,xo);t=np.abs(xx-cx)/np.maximum(w,.01);s=e+(o-e)*np.clip(t,0,1.03)**.92;im=rem(a[...,:3],s,sy);al=(t<=1)&(sy>=Y[0])&(sy<=Y[-1]);im=im*(1-dark*np.clip(t,0,1)[...,None]**3);return im,al
def hairB():
    """뒤통수: L 의 귀 뒤 머리카락을 좌우로 펼친다. 가운데로 쓸려 모이는 결"""
    Y=[70,74,79,86,94,102,110,118,124,129,131,134];im,al=rows('L',Y,[388,398,406,413,418,420,418.5,416,413.5,411,410,410],[374,374,374,376,380,384,386,386,388,391,392,393],[5,17,24,29,32,33,33,32,28,19,17,17],50,90,100,62,.22);return np.dstack([im,al*255.]).astype(f32),al
def collB():
    """검은 목깃(금 테)을 뒤에서: L 의 목깃 뒤쪽을 펼친다"""
    H,W=60,110;im=np.zeros((H,W,3),f32);yy,xx=np.mgrid[0:H,0:W].astype(f32);cx=55;a=P.pic('L');t=(xx-cx)/30;top=9+3.5*t*t;sy=133+(yy-top)*.86;sx=np.interp(np.abs(t),[0,1],[414,392]);im=rem(a[...,:3],sx+(yy-top)*.10,sy+(410-sx)*.30);im=np.where((yy-top<30)[...,None],im,im);al=(np.abs(t)<=1)&(yy>=top)&(yy<56);im=np.zeros_like(im)+np.array([44,40,42],f32)+(im-im[al].mean(0))*.35*0;n=np.random.RandomState(3).normal(0,1,(H,W));im+=cv2.GaussianBlur(n.astype(f32),(0,0),1.)[...,None]*3;im*=(1-.45*np.clip(np.abs(t),0,1)**2.2)[...,None]*(1.18-.012*(yy-top))[...,None]
    x=np.linspace(-1,1,40);gold(im,np.stack([cx+x*29,10.6+3.5*x*x],1),2.);gold(im,np.stack([cx+x*29,17.5+3.5*x*x],1),1.);stroke(im,[(cx,13),(cx,54)],1.2,INK,.5);return np.dstack([im,al*255.]).astype(f32),al
def backT():
    """외투 등판: 민무늬 외투 천에 원화와 같은 금 줄·검은 허리띠(A 의 허리 뒤에 보이는 검은 띠)를 두른다"""
    H,W=210,220;cx=110;y0=140;yy,xx=np.mgrid[0:H,0:W].astype(f32);sil=[(cx-24,18),(cx-52,30),(cx-80,44),(cx-84,64),(cx-74,92),(cx-60,126),(cx-56,150),(cx-57,172),(cx+57,172),(cx+56,150),(cx+60,126),(cx+74,92),(cx+84,64),(cx+80,44),(cx+52,30),(cx+24,18)];al=poly(dense(sil),(H,W))>.5
    m9,d9=cloth(H,W,3);im=np.zeros((H,W,3),f32)+m9*1.03+d9*1.3;hw=np.interp(yy[:,0],[18,30,44,64,92,126,150,186,204],[24,52,80,84,74,60,55,60,64])[:,None];t=(xx-cx)/hw;sh=1.05-.36*np.abs(t)**2.6-.10*np.clip((yy-60)/150,0,1)*np.abs(t);im*=sh[...,None]
    def fold(L,w,k):   # 천 주름: 어두운 골과 밝은 등
        m=np.zeros((H,W,3),f32);a=stroke(m,L,w,[1,1,1]);a=cv2.GaussianBlur(a,(0,0),w*.42);im[...]=im*(1-k*a[...,None]);a=np.roll(a,3,1);im[...]=im*(1+k*.45*a[...,None])
    for s in(-1,1):
        fold([(cx+s*66,84),(cx+s*50,108),(cx+s*40,134)],9,.30);fold([(cx+s*30,70),(cx+s*24,104),(cx+s*26,134)],8,.13);fold([(cx+s*58,60),(cx+s*62,82)],8,.20);fold([(cx+s*40,152),(cx+s*46,180),(cx+s*44,204)],9,.24);fold([(cx+s*14,152),(cx+s*17,204)],8,.18);fold([(cx+s*8,30),(cx+s*30,40)],7,.12)
        q=dense([(cx+s*52,40),(cx+s*46,66),(cx+s*33,100),(cx+s*27,134),(cx+s*27.5,135),(cx+s*34,100),(cx+s*47,66),(cx+s*53,40)])[:60];L=np.array([(cx+s*x,y) for x,y in((54,38),(50,56),(42,82),(33,108),(28,134))]);stroke(im,L+[s*1.2,0],2.,[120,104,86],.55);stroke(im,L,1.5,GOLD*1.02,.95)
        L=np.array([(cx+s*x,y) for x,y in((30,152),(36,180),(40,206))]);stroke(im,L+[s*1.2,0],2.,[120,104,86],.5);stroke(im,L,1.5,GOLD*1.02,.9)
    for s in(-1,1):      # 자락의 붉은 실이 등으로 이어져 어깨뼈에서 묶인다
        L=dense([(cx+s*22,135),(cx+s*29,108),(cx+s*41,82),(cx+s*57,62),(cx+s*57.4,62.4),(cx+s*41.4,82.4),(cx+s*29.4,108.4),(cx+s*22.4,135)])
        L=np.array([(cx+s*x,y) for x,y in((22,135),(26,118),(32,101),(41,84),(56,63))]);stroke(im,L+[s*.9,.6],2.2,[120,84,84],.45);stroke(im,L,1.35,RED*1.08)
    stroke(im,[(cx+.8,34),(cx+.8,134)],1.6,[112,102,108],.7);stroke(im,[(cx-.6,34),(cx-.6,134)],1.,[236,230,232],.5);stroke(im,[(cx,151),(cx,206)],2.2,[70,60,66],.8)
    x=np.linspace(-1,1,40);band=np.stack([cx+x*62,135+4.*(1-x*x)],1);low=np.stack([cx+x*62,151+4.*(1-x*x)],1);m=poly(np.vstack([band,low[::-1]]),(H,W));bk=np.array([46,41,43],f32)*(1.15-.5*np.abs(t)**2)[...,None]*(1.12-.02*(yy-135))[...,None];im=im*(1-m[...,None])+bk*m[...,None];gold(im,band,1.8);gold(im,low,1.8)
    for s in(-1,1):
        q=(int(round(cx+s*30)),147);k=np.hypot(xx-q[0],yy-q[1]);b=np.clip(4.6-k,0,1);c=GOLD*np.clip(1.15-.13*((xx-q[0])+(yy-q[1])),.5,1.3)[...,None];im=im*(1-np.clip(5.8-k,0,1)[...,None]*.7);im=im*(1-b[...,None])+c*b[...,None]
    col=dense([(cx,22),(cx-26,19),(cx-34,27),(cx-44,37),(cx-24,46),(cx,53),(cx+24,46),(cx+44,37),(cx+34,27),(cx+26,19)]);m=poly(col,(H,W));cb=(m9*1.08+d9)*(1.04-.22*(np.abs(xx-cx)/46)**2)[...,None];s9=cv2.GaussianBlur(np.roll(m,5,0),(0,0),3.);im*=(1-.34*s9*(1-m))[...,None];im=im*(1-m[...,None])+cb*m[...,None];e=np.array([(cx-43,37.5),(cx-24,45.5),(cx,52),(cx+24,45.5),(cx+43,37.5)]);gold(im,dense(np.vstack([e,e[::-1]+[0,.01]]))[:44] if 0 else np.array([(x0,y1) for x0,y1 in zip(np.linspace(cx-43,cx+43,44),np.interp(np.linspace(cx-43,cx+43,44),e[:,0],e[:,1]))]),2.);al=(al|(m>.5))&(yy<157.5+4.*(1-np.clip(np.abs(xx-cx)/62,0,1)**2))&~((np.abs(xx-cx)>57)&(yy>138));return np.dstack([im,al*255.]).astype(f32),al
def neckF():
    """앞모습의 목: 고개가 젖혀질 때 턱과 깃 사이로 보이는 목과 검은 속깃. 살빛은 원화의 뺨에서 가져와 턱 그늘을 준다"""
    a=P.pic('S');H,W=76,62;x0,y0=334,138;yy,xx=np.mgrid[0:H,0:W].astype(f32);X9=xx+x0;Y9=yy+y0;k=a[138:150,366:378,:3].reshape(-1,3).astype(f32);sk=np.median(k,axis=0)
    xl=np.interp(Y9[:,0],[138,160,190,214],[346,345,341,339])[:,None];xr=np.interp(Y9[:,0],[138,160,190,214],[380,381,388,391])[:,None];al=(X9>=xl)&(X9<=xr);t=(X9-(xl+xr)/2)/((xr-xl)/2);n=cv2.GaussianBlur(np.random.RandomState(9).normal(0,1,(H,W)).astype(f32),(0,0),1.1)[...,None]
    im=sk*(.80-.30*np.abs(t)**2.2-.16*np.clip((152-Y9)/12,0,1))[...,None]*np.array([1.,.97,.96],f32)+n*3        # 턱 그늘과 둥근 목
    for q in([(352,140),(358,156),(362,172)],[(375,142),(369,157),(365,172)]):m=np.zeros((H,W,3),f32);v=stroke(m,np.array(q)-[x0,y0],3.,[1,1,1]);v=cv2.GaussianBlur(v,(0,0),1.4);im*=(1-.30*v)[...,None]                             # 목 힘줄
    top=163.5-5*t*t;bk=np.array([50,46,48],f32)*(1.12-.45*np.abs(t)**2)[...,None]*(1.1-.006*(Y9-166))[...,None]+n*3;c=np.clip(Y9-top+.5,0,1)[...,None];sd=np.clip(1-(top-Y9)/5.,0,1)*(Y9<top);im*=(1-.45*sd)[...,None];im=im*(1-c)+bk*c     # 검은 속깃
    x=np.linspace(-1,1,40);yk=163.5-5*x*x;l=np.interp(yk,[138,160,190],[346,345,341]);r=np.interp(yk,[138,160,190],[380,381,388]);gold(im,np.stack([(l+r)/2+x*(r-l)/2-x0,yk-y0+1.2],1),1.4);stroke(im,[(363-x0,165-y0),(364-x0,212-y0)],1.1,INK,.7)
    return np.dstack([im,al*255.]).astype(f32),al,(x0,y0)
def legB():
    """뒤에서 본 정강이와 장화: 먼 다리(S)의 뒤쪽 반을 펼친다"""
    Y=[470,500,530,555,566,572,584,598,612,626,638,642,650,657];xe=[418,413.5,424,430,433.5,436,438.5,441,442.5,440,436.5,434,433.5,434];w=[21,21,19.5,18.5,18.5,20,19.5,18,17,17,18.5,20,20,19.5];im,al=rows('S',Y,xe,[a+b*1.22 for a,b in zip(xe,w)],w,30,192,60,468,.30);return np.dstack([im,al*255.]).astype(f32),al
def strings(E,c,W,H,o):
    """금 고리에서 늘어진 붉은 실 세 가닥과 끝의 작은 추"""
    im=np.zeros((H,W,3),f32)+RED*.66;al=np.zeros((H,W),f32);t=np.linspace(0,1,14);o=np.array(o,float)
    for i,e in enumerate(E):
        e=np.array(e,float)-o;q=np.array(c,float)-o;k=(e+q)/2+[(-1)**i*2.5,3];L=(1-t)[:,None]**2*e+2*((1-t)*t)[:,None]*k+t[:,None]**2*q;m=np.zeros((H,W,3),f32);a=stroke(m,L,2.0,[1,1,1]);im=np.where((a>al)[...,None],RED*(.92-.08*i),im);al=np.maximum(al,a)
    yy,xx=np.mgrid[0:H,0:W].astype(f32);q=np.array(c,float)-o;d=np.abs(xx-q[0])*1.25+np.abs(yy-q[1]-3)*.75;a=np.clip(4.4-d,0,1);im=im*(1-a[...,None])+(GOLD*np.clip(.95-.12*(xx-q[0]),.45,1.1)[...,None])*a[...,None];al=np.maximum(al,a);return np.dstack([im,np.clip(al*1.7,0,1)*255.]).astype(f32),al>.35
def lining():
    a=P.pic('S').copy();own=P.lab('S','skF');H,W=own.shape;own=own&~(poly([(150,500),(240,500),(240,620),(150,620)],own.shape)>.5)&~(poly([(325,370),(396,370),(396,450),(386,440),(368,416),(350,401),(338,412),(325,440)],own.shape)>.5);own=cv2.erode(own.astype(np.uint8),np.ones((3,3)))>0
    e=np.zeros_like(own);yy,xx=np.mgrid[0:H,0:W].astype(f32)
    for q in((301,530),(336,531),(366,543)):e|=np.hypot(xx-q[0],yy-q[1])<5.2
    U=poly([(300,322),(392,322),(392,400),(386,470),(373,542),(336,531),(300,529),(258,527),(262,470),(282,390)],own.shape)>.5;full=(U&(yy<533+(xx-336)*.0))|(own&(yy>505))|e;m9,d9=cloth(H,W,4);k=a[...,:3][own&(yy<500)].mean(0);c=k*.98+d9*1.1;c*=(1.04-.16*np.cos((xx-300)/13.+.012*(yy-330)))[...,None]*np.clip(.72+(yy-330)/520,.72,1.02)[...,None]
    L9=a[...,:3].mean(-1);ok=(own|e)&(cv2.GaussianBlur(L9.astype(f32),(0,0),1.)>92);ok=cv2.morphologyEx(ok.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0
    def ext(s):g=ok.astype(f32);d=cv2.GaussianBlur(g,(0,0),s)[...,None];return cv2.GaussianBlur(a[...,:3].astype(f32)*g[...,None],(0,0),s)/np.maximum(d,1e-5),np.clip(d*4,0,1)
    n1,w1=ext(9.);n2,w2=ext(34.);f=(c*.35+k*.65)*(1-w2)+n2*w2;f=f*(1-w1)+n1*w1+d9*1.2;w=np.clip(edt(ok)/3.5,0,1)[...,None];im=f*(1-w)+a[...,:3]*w
    return np.dstack([im,full*255.]).astype(f32),full
def wgun(p,f,k0,k1,pw=1.,q=1.5,face=1):
    """앞(뒤)으로 겨눈 총: 옆에서 본 총을 총열 방향으로 f 배 줄이고, 보는 사람에게 가까운 끝일수록 크게(k0 개머리판 → k1 총구) 그린다. 총구와 조준경의 앞면은 둥근 구멍으로 보인다.
    돌려주는 자는 q 배 고운 칸이고 가로 0 이 개머리판 끝, 세로 0 이 총열 가운데. at(x) 는 옆 총의 칸 x 가 놓이는 자리"""
    im=p['im'].astype(f32);H,W=im.shape[:2];ya=167.-p['y0'];s=np.linspace(0,1,2001);k=k0+(k1-k0)*s**pw;U=np.r_[0,np.cumsum((k[1:]+k[:-1])/2*np.diff(s))]*f*W*q;up=int(np.ceil(ya*max(k0,k1)*q))+3;dn=int(np.ceil((H-ya)*max(k0,k1)*q))+3;W2=int(np.ceil(U[-1]))+int(14*k1*q);H2=up+dn
    yy,xx=np.mgrid[0:H2,0:W2].astype(f32);sx=np.interp(xx,U,s*W,right=W+9).astype(f32);kk=np.interp(sx/W,s,k).astype(f32);sy=(ya+(yy-up)/kk/q).astype(f32)
    g=lambda a:cv2.remap(a.astype(f32),sx-.5,sy-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    a=np.clip(g(im[...,3]),0,255);c=np.clip(np.dstack([g(im[...,i]*im[...,3]/255) for i in range(3)])/np.maximum(a[...,None]/255,1e-3),0,255);h=g(p['h']);u=g(p['u'])
    def disc(x,v,r,ring,glint=0):
        nonlocal c,a
        X=np.interp(x/W,s,U);K9=np.interp(x/W,s,k)*q;r=r*K9;b=r*.62;y=up+v*K9;t=np.linspace(0,2*np.pi,48,endpoint=False);e=lambda m,dx=0:poly([(X+dx+b*m*math.cos(z),y+r*m*math.sin(z)) for z in t],(H2,W2))
        for m,col in ((1.16,INK*.8),(1.,GD*1.05),(.88,ring),(.62,INK*.55)):w=e(m)[...,None];c=c*(1-w)+np.asarray(col,f32)*w;a=np.maximum(a,w[...,0]*255)
        if glint:w=(e(.50,-b*.10)*np.clip((y-yy)/r*1.2+.2,0,1))[...,None];c=c*(1-w*.8)+np.array([126,138,150],f32)*w*.8
    if face:disc(526-p['x0'],145.5-167,9.,GOLD*.95,1);disc(719-p['x0'],0.,7.6,GOLD*1.06)
    return dict(n='wpn',PX=330.*q,x0=0,y0=-up,im=np.dstack([c,a]).astype(f32),h=h.astype(f32),u=u.astype(f32),A=None,B=None),lambda x:(float(np.interp((x-p['x0'])/W,s,U)),0.)
def raw(z,name,PX=330.,x0=0,y0=0):return dict(n=name,PX=PX,x0=x0,y0=y0,im=z.astype(f32),h=np.zeros(z.shape[:2],f32),u=np.zeros(z.shape[:2],f32),A=None,B=None)
def extra():
    o={};a,m=lining();o['skF_S']=make(a,m,330.,R=44,D=.04,name='skF_S',q=0,grow=1.6)
    for n,f,R,Dp in(('torso_fS',torsoS,54,.09),('torso_fF',torsoF,60,.11),('head_hB',hairB,30,.10),('col_cB',collB,26,.06),('torso_tB',backT,60,.10),('leg_lB',legB,20,.06)):a,m=f();o[n]=make(a,m,330.,R=R,D=Dp,name=n,q=0,**(dict(grow=1.6) if n!='torso_tB' else {}))
    for n,E,c,b in(('str_S',((189,540),(228,519),(270,493)),(205,616),(180,480,278,626)),('str_L',((447,557),(495,531),(514,522)),(488,604),(440,512,522,616)),('str_X',((301,533),(336,534),(366,546)),(334,586),(294,524,374,598))):z,_=strings(E,c,b[2]-b[0],b[3]-b[1],b[:2]);o[n]=raw(z,n,x0=b[0],y0=b[1])
    z,_,q=neckF();o['nk_F']=raw(z,'nk_F',x0=q[0],y0=q[1])
    o['flash_fx']=raw(flash(),'flash_fx');return o
def flash():
    """총구 불빛: 짧은 금빛 불꽃 조각(순백이 아닌 눌린 금색, 붉은 테)"""
    H,W=110,190;yy,xx=np.mgrid[0:H,0:W].astype(f32);im=np.zeros((H,W,3),f32)+np.array([150,58,34],f32);al=np.zeros((H,W),bool);o=(26,55)
    for r,c in((1.,(150,58,34)),(.78,(206,124,56)),(.52,(236,196,122)),(.26,(246,230,190))):
        P9=[]
        for k,(a,l) in enumerate(((0,150),(13,62),(27,104),(44,40),(62,62),(90,26),(118,44),(150,16),(180,20),(210,16),(242,44),(270,26),(298,62),(316,40),(333,104),(347,62))):P9.append((o[0]+l*r*math.cos(math.radians(a))+(1-r)*14,o[1]-l*r*.62*math.sin(math.radians(a))))
        m=poly(P9,(H,W));im=im*(1-m[...,None])+np.array(c,f32)*m[...,None];al|=m>.5
    return np.dstack([im,al*255.]).astype(f32)
def chips():
    """떨어지는 것: 흰 외투 천 조각, 붉은 실"""
    o={}
    s=P.pic('S');q=poly([(196,540),(231,517),(214,470),(192,508),(184,528)],s.shape[:2]);y0,y1,x0,x1=464,546,178,238;c=s[y0:y1,x0:x1,:3].astype(f32);m=q[y0:y1,x0:x1].astype(f32);z=3.;c,m=(cv2.resize(v,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC) for v in(c,m));m=m>.5;k=np.clip((4.-edt(m))/2.,0,1)[...,None];o['rag']=(np.clip(c*(1-k)+np.array([86,72,70],f32)*k,0,255),m.astype(f32),.17)
    H,W=60,200;im=np.zeros((H,W,3),f32)+RED*.75;x=np.linspace(8,192,40);L=np.stack([x,30+15*np.sin(x/30.)*(1-(x/260.))],1);a=stroke(im,L,8.,INK);b=stroke(im,L,5.,RED*1.05);o['red']=(np.clip(im,0,255),np.clip(a*1.3,0,1),.055);return o
if __name__=='__main__':
    from piece import sheet
    o=extra();sheet(list(o.items()),OUT+'/comp.jpg',z=2.4,W=1900)
