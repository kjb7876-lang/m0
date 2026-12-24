"""R1799 중독의 폐허핵 — 2D 원화(r1395/057)에서 건물 벽을 네 귀퉁이로 떠 곧게 편다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen
A=ROOT+'/r96/runtime-text/assets/r1395/057-ep1a10-addiction-ruin-core/'
F=Art(A+'walk_down4.webp',512,0);S=Art(A+'walk_side6.webp',512,0);B=Art(A+'walk_up4.webp',512,0)
mp=lambda x,y:(float(x),float(y))
SW={};K=6
def wall(n,art,q,gain=1.):
    """q = 왼위, 오른위, 오른아래, 왼아래"""
    q=np.array(q,np.float32);w=int(max(np.linalg.norm(q[1]-q[0]),np.linalg.norm(q[2]-q[3]))*K);h=int(max(np.linalg.norm(q[3]-q[0]),np.linalg.norm(q[2]-q[1]))*K)
    H=cv2.getPerspectiveTransform(np.array([(0,0),(w,0),(w,h),(0,h)],np.float32),q);c=cv2.warpPerspective(art.fill,H,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);SW[n]=sharpen(np.clip(c,0,255),.55,2.2);SW[n]=np.clip(SW[n]*gain,0,255)
# 옆·앞 원화의 밝은 벽
wall('tall',S,[(220,146),(240,143),(243,182),(228,186)])
wall('tallL',S,[(203,140),(220,144),(227,186),(203,184)])
wall('red',S,[(219,224),(231,216),(234,268),(222,276)])
wall('house',S,[(204,224),(219,226),(222,276),(207,270)])
wall('front',S,[(212,300),(243,306),(243,360),(215,345)])
wall('step',S,[(303,346),(322,334),(320,360),(306,372)])
wall('tilt',F,[(361,150),(379,152),(371,212),(355,205)])
wall('row',F,[(286,348),(308,342),(305,372),(287,378)])
wall('left',F,[(152,280),(185,284),(187,340),(158,330)])
# 뒤 원화의 높은 벽
wall('col',B,[(247,212),(270,212),(271,344),(248,344)])
wall('colT',B,[(250,138),(270,138),(270,198),(250,198)])
wall('bl',B,[(163,262),(196,254),(200,302),(168,312)])
wall('br',B,[(322,234),(352,240),(340,310),(322,318)])
wall('tr',B,[(312,130),(344,122),(348,168),(306,172)])
wall('tl',B,[(176,130),(202,120),(212,168),(172,176)])
wall('mid',B,[(219,256),(243,250),(243,300),(221,304)])
wall('low',B,[(214,310),(243,310),(243,335),(222,338)])
wall('rub',S,[(215,352),(262,352),(262,380),(225,380)])
wall('dark',B,[(205,340),(240,345),(240,372),(215,372)])
SW['leg1']=SW['rub']
if __name__=='__main__':
    W=1500;im=np.full((900,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c[:max(0,900-y-12)];cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
