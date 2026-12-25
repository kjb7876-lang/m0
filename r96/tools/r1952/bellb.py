"""나팔 뒷면(B): 밋밋하던 원판을 옆 원화(S)의 나팔 겉면으로 다시 그린다. 옆에서 본 겉면을 축 방향(u: 관 끝 0 → 아가리 테 1)과 둘레 방향(v)으로 펴서, 뒤에서 본 고리(관이 가운데, 테가 바깥)에 넉 장 거울로 두른다"""
import numpy as np,cv2
U=np.array([0.,.2,.4,.6,.8,.93]);T_=np.array([(70,92),(160,117),(250,125),(335,110),(405,68),(440,36)],float)/.885;B_=np.array([(65,180),(150,262),(235,300),(313,312),(372,385),(398,418)],float)/.885;BU=np.array([10,20,22,28,45,56.])/.885;RR=np.array([.20,.33,.42,.52,.76,.905])
def outer(D):
    s=D['wpn_S']['im'].astype(np.float32);p=D['wpn_B'];o=p['im'].astype(np.float32).copy();h,w=o.shape[:2];SS=3;yy,xx=np.mgrid[0:h*SS,0:w*SS].astype(np.float32);xx=(xx+.5)/SS-.5;yy=(yy+.5)/SS-.5;cx,cy=409.-p['x0'],322.-p['y0'];a=o[...,3]>128;R=np.sqrt(a.sum()/np.pi);q=np.hypot(xx-cx,yy-cy)/R;th=np.arctan2(-(yy-cy),xx-cx)
    u=np.interp(q,RR,U);ph=(th/(np.pi/2)+.25)%2;v=np.abs(ph-1)*2-1;v=v*.62-.06      # 90도 한 장, 이웃은 거울
    g=lambda A:np.interp(u,U,A);tx,ty,bx,by=g(T_[:,0]),g(T_[:,1]),g(B_[:,0]),g(B_[:,1]);mx=(tx+bx)/2+v*(bx-tx)/2-g(BU)*np.sqrt(1-v*v);my=(ty+by)/2+v*(by-ty)/2
    c=cv2.remap(s[...,:3],mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    L=c@np.array([.3,.59,.11],np.float32);lo=cv2.GaussianBlur(L,(0,0),R*SS*.16);c=c*(np.clip(62./np.maximum(lo,12),.55,1.9)**.75)[...,None]      # 옆 그림의 큰 명암은 걷고 결만 남긴다
    al=np.interp(q,[.2,.45,.6,.85,1.],[.12,.22,.52,.86,.95]);nx,ny,nz=np.cos(th)*np.sqrt(1-al**2),np.sin(th)*np.sqrt(1-al**2),al;l=np.array([-.42,.62,.66]);l/=np.linalg.norm(l);lam=np.clip(nx*l[0]+ny*l[1]+nz*l[2],0,1);sh=.42+.80*lam;sh*=np.interp(q,[.0,.17,.2,.24,.34,.6,.88,.90],[.16,.24,1.22,.72,.74,.96,1.04,.80])
    c=c*1.34*sh[...,None];edge=np.clip((q-.895)/.02,0,1)[...,None]
    rr=np.linspace(.90,.985,24);tt=np.linspace(-np.pi,np.pi,360,endpoint=False);PR=cv2.remap(o,(cx+np.cos(tt)[:,None]*rr*R).astype(np.float32),(cy-np.sin(tt)[:,None]*rr*R).astype(np.float32),cv2.INTER_LINEAR);pr=np.median(PR[...,:3],0);ring=np.stack([np.interp(q,rr,pr[:,k]) for k in range(3)],-1);ns=cv2.remap(L/np.maximum(cv2.GaussianBlur(L,(0,0),9),8),*[A.astype(np.float32) for A in (cx*SS+np.cos(th)*R*SS*.80,cy*SS-np.sin(th)*R*SS*.80)],cv2.INTER_LINEAR)
    ring=ring*(1.06+.46*np.clip(np.cos(th)*l[0]+np.sin(th)*l[1],-1,1))[...,None]*(.72+.28*ns)[...,None];c=c*(1-edge)+ring*edge
    A=np.clip((1.-q)*R*SS+.5,0,1);A=cv2.resize(A.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);c=cv2.resize(np.clip(c,0,255),(w,h),interpolation=cv2.INTER_AREA);o[...,:3]=c;o[...,3]=A*255;p['im']=np.clip(o+.5,0,255).astype(D['wpn_S']['im'].dtype)
