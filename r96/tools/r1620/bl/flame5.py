# 불붙은 창의 불길(벽 면에 붙은 결): 창턱을 따라 번진 불 · 휘장을 타고 오르는 높은 불 · 휘장 끝의 불 · 장대를 핥는 불. 벽 면 기울기로 눕혀 북쪽 벽(_n)·서쪽 벽(_w) 두 벌, 여섯 칸
import flame2d as M,numpy as np,cv2,json
from flame2d import *
M.SHAPE.update({3:(1.66,.92,[(-.64,.40,.11,.3,-.04),(-.47,.64,.13,2.1,.05),(-.27,.48,.12,3.6,-.03),(-.07,.78,.14,1.2,.04),(.13,.50,.12,4.7,.04),(.32,.84,.14,2.9,-.05),(.52,.52,.12,5.4,.04),(.66,.34,.10,.9,.03)]),
 4:(.86,1.62,[(-.12,1.46,.18,.6,-.05),(.10,1.12,.15,2.7,.06),(-.22,.66,.12,4.4,-.05),(.22,.58,.11,1.5,.06),(0,.42,.24,3.5,0)]),
 5:(.74,.92,[(-.12,.80,.14,1.1,-.05),(.12,.60,.13,3.4,.06),(0,.38,.20,5.1,0)]),
 6:(1.20,.60,[(-.44,.34,.10,.9,-.04),(-.28,.50,.11,2.9,.04),(-.10,.38,.10,4.3,-.03),(.08,.56,.12,1.8,.05),(.27,.36,.10,.2,-.03),(.43,.46,.10,3.7,.04)])})
def run():
    for kind in(3,4,5,6):
        W,H,T=M.SHAPE[kind];L=[M.frame(kind,i) for i in range(NF)]
        for side in 'nw':
            G=[]
            for o,ox,oy in L:   # 벽 면: 가로 한 칸 = 화면 오른쪽 34·아래 17(북쪽 벽) / 왼쪽 34·아래 17(서쪽 벽)
                h,w=o.shape[:2];a=o.astype('f4');a[...,:3]*=a[...,3:]/255;sx=34/41.64;sy=17/41.64*(1 if side=='n' else -1);WW=int(w*sx)+4;HH=int(h+w*abs(sy))+4;ax,ay=WW/2,oy+w*abs(sy)/2+2
                A=np.array([[sx,0,ax-ox*sx],[sy,1,ay-oy-ox*sy]],'f4');p=cv2.warpAffine(a,A,(WW,HH),flags=cv2.INTER_AREA,borderValue=0);al=np.maximum(p[...,3:]/255,1e-4);q=np.dstack([np.clip(p[...,:3]/al,0,255),p[...,3:]]).astype(np.uint8);q[q[...,3]<10]=0;G.append((q,ax,ay))
            m=np.max([q[...,3] for q,_,_ in G],0);ys,xs=np.where(m>8);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
            for i,(q,ax,ay) in enumerate(G):
                n='s5_fire%d_%s%s'%(kind,side,'abcdef'[i]);cv2.imwrite(f'{FIN}/{n}.png',q[y0:y1,x0:x1]);json.dump({'name':n,'k':K,'w':int(x1-x0),'h':int(y1-y0),'ox':round(float(ax-x0),2),'oy':round(float(ay-y0),2),'lo':[-W/2,-.05,0] if side=='n' else [-.05,-W/2,0],'hi':[W/2,.05,H] if side=='n' else [.05,W/2,H]},open(f'{FIN}/{n}.json','w'))
        print(kind,flush=True)
if __name__=='__main__': run()
