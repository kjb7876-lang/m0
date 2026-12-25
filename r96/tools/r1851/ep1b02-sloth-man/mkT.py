"""왕좌만 남긴 그림 T(옆): 남자 자리를 뒤에서 본 뿌리 더미의 결로 메우고, 가려졌던 팔걸이 끝은 atk_side6:4 의 것으로 잇는다"""
import sys;sys.path[:0]=['/tmp/b2/18','/tmp/pup','/tmp/b2/lib']
from cut import *;from poly import *
from piece import load,quilt
from PIL import Image
A='/tmp/b2/18/art/'
def warp(src,p,q,size=(1024,1024)):
    """세 점 대응으로 옮겨 그리기(색에 알파를 곱해 테를 막는다)"""
    M=cv2.getAffineTransform(np.float32(p),np.float32(q));al=src[...,3:]/255;u=cv2.warpAffine(np.dstack([src[...,:3]*al,src[...,3:]]),M,size,flags=cv2.INTER_AREA if abs(np.linalg.det(M[:,:2]))<1 else cv2.INTER_CUBIC);k=np.clip(u[...,3:]/255,1e-3,1);return np.dstack([np.clip(u[...,:3]/k,0,255),np.clip(u[...,3:],0,255)])
def rough(m,amp=13,seed=5):
    """반듯한 윤곽을 뿌리처럼 울퉁불퉁하게"""
    rs=np.random.RandomState(seed);n=sum(cv2.resize(rs.randn(k,k).astype(np.float32),(1024,1024),interpolation=cv2.INTER_CUBIC)*w for k,w in((26,1.),(52,.7),(110,.45)));d=edt(m)-edt(~m);return d+n*amp*.55>amp*.35
if __name__=='__main__':
    S=load(A+'S.png');B=load(A+'B.png');SA=load(A+'SA.png');n,L=labels(S,[('thr',None),('man',[S_MAN])]);man=L==1;hole=cv2.dilate(man.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0
    # 왕좌의 안쪽 윤곽(남자가 비켜났을 때 보일 자리)
    IN=[(400,250),(470,215),(556,222),(580,270),(590,340),(612,410),(640,480),(668,528),(708,556),(765,568),(800,640),(850,700),(872,800),(905,900),(905,945),(780,950),(640,966),(520,962),(330,990),(250,945),(190,860),(195,700),(190,560),(200,430),(300,330)];inn=rough(pm(IN))
    R=warp(B,[(560,268),(330,900),(800,900)],[(480,225),(215,975),(830,975)]);r=R[...,:3]
    R2=warp(B,[(560,268),(800,900),(330,900)],[(660,120),(520,990),(1010,990)]);w2=(R[...,3]<128)&(R2[...,3]>200);r=np.where(w2[...,None],R2[...,:3],r);R[...,3]=np.where(w2,255,R[...,3])
    L_=r@np.array([.30,.59,.11],np.float32);yy=np.mgrid[0:1024,0:1024][0];sh=np.clip(.74-.22*np.clip((yy-420)/420,0,1),0,1)[...,None]
    base=r*sh*np.array([1.0,.97,.93]);base[R[...,3]<128]=np.array([44,34,27])
    m=cv2.GaussianBlur(hole.astype(np.float32),(0,0),3.2)[...,None];m=np.clip(m*1.25,0,1);o=S[...,:3]*(1-m)+base*m;al=np.where(hole,np.where(inn,255,0),S[...,3]);al=np.where((S[...,3]>40)&~man&~hole,S[...,3],al)
    al=np.where(hole&inn,255,al);al=cv2.GaussianBlur(al.astype(np.float32),(0,0),.8)
    al=np.where(~hole,S[...,3],al)
    # 가까운 팔걸이 끝: SA 에서
    W=warp(SA,[(291,632),(341,632),(291,664)],[(305,556),(366,556),(305,597)]);P=[(296,535),(343,535),(362,545),(374,562),(378,585),(378,606),(371,618),(366,600),(303,601),(300,570)];k=cv2.GaussianBlur((pm(P)&(W[...,3]>200)).astype(np.float32),(0,0),1.2)*cv2.GaussianBlur(hole.astype(np.float32),(0,0),1.);k=k[...,None];o=o*(1-k)+W[...,:3]*k*1.0
    # 먼 팔걸이 위쪽: 제 결로
    Q=[(834,560),(866,560),(893,570),(912,592),(918,625),(905,640),(880,632),(850,612),(828,600)];q=pm(Q)&hole;src=pm([(762,575),(842,562),(850,600),(828,640),(770,640)])&~hole;z=quilt(S[...,:3],src|(~hole&(S[...,3]>200)&pm([(760,560),(925,560),(925,700),(820,700),(760,640)])),q,src=pm([(760,560),(925,560),(925,660),(760,650)]));z=S[...,:3] if z is None else z
    e=cv2.GaussianBlur(q.astype(np.float32),(0,0),1.4)[...,None];sd=np.clip(1.02-.30*np.clip((yy-575)/60,0,1),0,1)[...,None];o=o*(1-e)+z*e*sd;al=np.where(q,255,al)
    T=np.dstack([np.clip(o,0,255),np.clip(al,0,255)]).astype(np.uint8);Image.fromarray(T).save(A+'T.png');bg=Image.new('RGB',(1024,1024),(118,122,130));t=Image.fromarray(T);bg.paste(t,(0,0),t);bg.save('/tmp/b2/look/18-T.jpg',quality=90)
    M=S.copy();M[...,3]=np.where(man,M[...,3],0);t=Image.fromarray(np.clip(M,0,255).astype(np.uint8));bg=Image.new('RGB',(1024,1024),(60,150,190));bg.paste(t,(0,0),t);bg.save('/tmp/b2/look/18-M.jpg',quality=90)
