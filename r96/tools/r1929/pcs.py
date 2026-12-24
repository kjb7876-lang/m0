"""칩 제단 방화벽 조각: 겹침 순서와 볼록함. 가려진 속은 ext.py 가 같은 돌결로 이어 메우고, 메운 자리에 섞인 회로 빛은 여기서 식은 돌빛으로 바꾼다."""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b76']
import seg as SG
from ext import *
from joints import V as JV
from clean import OFF
PX={v:j['PX'] for v,j in JV.items()}
class Ext76(Ext):
    def get(s,v,n):
        p=super().get(v,n);im=p['im'];c=im[...,:3];u=np.clip(cv2.GaussianBlur((p['u']>0).astype(np.float32),(0,0),1.2)*1.4-.1,0,1)
        if n in('eye',):return p
        r,g,b=c[...,0],c[...,1],c[...,2];o=np.clip(((r-b)-38)/40,0,1)*np.clip((r-70)/40,0,1);o=cv2.dilate(o,np.ones((5,5),np.uint8));o=cv2.GaussianBlur(o,(0,0),1.5);L=np.minimum(c.mean(-1),58)[...,None]*np.array([1.10,.98,.87],np.float32);w=(o*u)[...,None];im[...,:3]=c*(1-w)+L*w;return p
ST=['st2','st1','st3']
ORDER=dict(S=ST+['pLR','pUR','pT','core','eye','pLL','pUL'],F=ST+['pLL','pUL','pT','pUR','pLR','core','eye'],FA=ST+['pLL','pLR','pUL','pT','pUR','core','eye'],B=ST+['core','pUR','pUL','pLR','pLL','pT'])
ORDER['SA']=ORDER['S'];ORDER['BA']=ORDER['B']
OPT={n:dict(R=60,D=.05,d=52,open=2,dark=.62) for n in('pT','pUR','pUL','pLR','pLL')}
OPT.update(st1=dict(R=36,D=.045,d=22,open=2,dark=.6),st3=dict(R=36,D=.045,d=22,open=2,dark=.6),st2=dict(R=40,D=.05,d=0,open=2),core=dict(R=40,D=.02,d=40,dark=.5,open=0),eye=dict(R=125,D=.11,d=14,open=2,dark=.8))
OPT[('S','eye')]=dict(R=40,D=.05,d=60,dark=.85);OPT[('SA','eye')]=dict(R=60,D=.06,d=30,dark=.8)
OPT[('B','core')]=OPT[('BA','core')]=dict(R=20,D=.012,d=0,open=0)
OPT[('S','pT')]=dict(d=80);OPT[('B','pT')]=dict(d=60)
EDIT={}
if os.path.exists('/tmp/b76/edit.py'):exec(open('/tmp/b76/edit.py').read())
X=Ext76(SG,'/tmp/b76/w',PX,ORDER,OPT,EDIT,tag='e76a')
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=X.all(vs);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
