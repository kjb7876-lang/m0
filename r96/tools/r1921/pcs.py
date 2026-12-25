"""의존 신호 포식자 조각: 겹침 순서와 볼록함만 적으면 ext.py 가 관절 속까지 만든다"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b68']
import seg as SG
from ext import *
from joints import V as JV
PX={v:j['PX'] for v,j in JV.items()}
S_=['hrR','hood','m1','m2','m3','armR','foreR','handR','torso','str','m4','armL','foreL','clT','claw','clS','clO','thighR','shinR','footR','hrL','thighL','shinL','footL']
F_=['hrR','hood','m1','m2','m3','armR','foreR','handR','armL','foreL','claw','clT','clO','clS','torso','str','thighL','shinL','footL','thighR','shinR','footR','m4','hrL']
B_=['hood','m1','m2','m3','m4','cp','str','armL','foreL','claw','clT','clO','clS','thighL','shinL','footL','thighR','shinR','footR','armR','foreR','handR','hrR','hrL']
ORDER=dict(S=S_,SP=S_,SA=S_,F=F_,FP=F_,FA=F_,B=B_,BA=B_)
OPT=dict(hrR=dict(R=14,D=.03,d=0,open=0,q=0),hrL=dict(R=12,D=.025,d=22,open=0,q=0),hood=dict(R=60,D=.10,d=0,open=2),
 m1=dict(R=30,D=.05,d=40),m2=dict(R=34,D=.05,d=44),m3=dict(R=34,D=.05,d=44),m4=dict(R=34,D=.05,d=44),torso=dict(R=70,D=.10,d=60),str=dict(R=22,D=.03,d=26,open=0),cp=dict(R=80,D=.09,d=60),
 armR=dict(R=30,D=.05,d=30),foreR=dict(R=30,D=.05,d=26),handR=dict(R=22,D=.04,d=18),armL=dict(R=50,D=.08,d=40),foreL=dict(R=36,D=.06,d=34),claw=dict(R=44,D=.07,d=18),clT=dict(R=22,D=.04,d=26),clO=dict(R=20,D=.04,d=26),clS=dict(R=20,D=.04,d=22),
 thighR=dict(R=44,D=.07,d=46),shinR=dict(R=34,D=.05,d=34),footR=dict(R=26,D=.045,d=20,sole=7),thighL=dict(R=44,D=.07,d=46),shinL=dict(R=34,D=.05,d=34),footL=dict(R=26,D=.045,d=20,sole=7))
BODY=['torso','str','cp','m1','m2','m3','m4','hood']
for s in 'RL':
    OPT['thigh'+s]['over']=BODY+(['thighR'] if s=='L' else []);OPT['shin'+s]['over']=BODY+['thigh'+s];OPT['foot'+s]['over']=['shin'+s,'thigh'+s,'str','cp']
SK={'thighL_SA','thighR_SA','thighL_FA'}
EDIT={}
if os.path.exists('/tmp/b68/edit.py'):exec(open('/tmp/b68/edit.py').read())
X=Ext(SG,'/tmp/k68/w',PX,ORDER,OPT,EDIT,skip=SK)
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=X.all(vs);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
