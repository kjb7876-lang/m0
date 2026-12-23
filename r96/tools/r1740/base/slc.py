# 긴 물건을 x(또는 y) 방향으로 잘라 여러 장으로: slices(name, axis, edges, zfade=None) → fin/<name>_<i>.png/json
import sys;sys.path.insert(0,'/tmp/w/bl')
import paint,json,cv2,numpy as np
FIN='/tmp/w/bl/fin'
def slices(name,axis,edges,cross=0.0,foot=None,over=2,**kw):
    img,m,P=paint.finish(name,save=False,**kw);k=m['k'];out=[]
    # 가장자리(반투명) 자리는 배경 0 과 섞인 값이라 가장 가까운 속이 찬 자리 값을 쓴다
    ok=(m['solid']>0).astype(np.uint8);_,lab=cv2.distanceTransformWithLabels(1-ok,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);v=np.zeros(lab.max()+1,np.float32);raw=(P[...,0] if axis=='x' else -P[...,1]).astype(np.float32);v[lab[ok>0]]=raw[ok>0];w=v[lab]     # 블렌더 Y = -게임 y
    for i,(a,b) in enumerate(zip(edges[:-1],edges[1:])):
        e=over/(34*k);lo=a if i else -1e9;hi=b+e if i<len(edges)-2 else 1e9;s=img.copy();mask=(w>=lo)&(w<hi)&(img[...,3]>0);s[~mask]=0
        ys,xs=np.where(s[...,3]>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;c=(a+b)/2;gx,gy=(c,cross) if axis=='x' else (cross,c)
        ox=m['ox']+(gx-gy)*34*k-x0;oy=m['oy']+(gx+gy)*17*k-y0;q=s[y0:y1,x0:x1];n='%s_%d'%(name,i);cv2.imwrite(f'{FIN}/{n}.png',q)
        f=foot or [-.95,.95];lo_=[a-c,f[0],0] if axis=='x' else [f[0],a-c,0];hi_=[b-c,f[1],1] if axis=='x' else [f[1],b-c,1]
        json.dump({'name':n,'k':k,'w':int(x1-x0),'h':int(y1-y0),'ox':round(float(ox),2),'oy':round(float(oy),2),'lo':lo_,'hi':hi_,'at':[round(gx,3),round(gy,3)]},open(f'{FIN}/{n}.json','w'));out.append((n,gx,gy))
    return out
