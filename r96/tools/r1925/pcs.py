"""파란불 역주행 목격자 조각: 겹침 순서와 볼록함만 적으면 ext.py 가 관절 속까지 만든다"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b72']
import seg as SG
from ext import *
from joints import V as JV
PX={v:j['PX'] for v,j in JV.items()}
LEG=['thighR','shinR','footR','thighL','shinL','footL'];SIGN=['pk','lamp','vent','tri']
S_=['cA','cB','armR','foreR','handR','head','sig','armL','foreL','handL','torso','st','fl','sk','tA','tC','tB','tD']+LEG+SIGN
F_=['head','sig','cA','cB','armR','foreR','handR','armL','foreL','handL','torso','st','fl','sk','tA','tB','tC','tD']+LEG+['hem']+SIGN
FQ=['handR','foreR']+[n for n in F_ if n not in('handR','foreR')]
B_=SIGN+['rp','cA','cB','torso','armR','foreR','handR','armL','foreL','handL','st','tA','tB','tC','fl','sk','tD','hem']+LEG
BQ=SIGN+['rp','cA','cB','torso','armR','foreR','handR','armL','foreL','handL','st','sk','tB','tC','tA','tD','fl','hem']+LEG
BZ=SIGN+['rp','cA','cB','torso','armR','foreR','handR','armL','foreL','handL','st','fl','tA','tB','tC','tD','sk']+['thighL','shinL','footL','thighR','shinR','footR']
ORDER=dict(S=S_,W=S_,SP=S_,SA=S_,F=F_,FP=FQ,FA=FQ,B=B_,BP=BQ,BA=BZ)
rag=dict(R=30,D=.026,d=40);limb=dict(R=38,D=.045,d=36)
OPT=dict(vent=dict(R=60,D=.05,d=26,open=0),tri=dict(R=16,D=.02,d=22,open=0),lamp=dict(R=24,D=.03,d=22,open=0),pk=dict(R=16,D=.03,d=18,open=0),
 head=dict(R=60,D=.06,d=12),sig=dict(R=14,D=.03,d=0,open=0),torso=dict(R=90,D=.045,d=30),cA=dict(R=34,D=.035,d=24),cB=dict(R=34,D=.03,d=30),rp=dict(R=24,D=.025,d=30),
 tA=dict(rag,d=34),tB=rag,tC=rag,tD=rag,sk=dict(R=50,D=.03,d=34),st=dict(R=22,D=.018,d=24),fl=dict(R=50,D=.03,d=34),hem=dict(R=30,D=.015,d=60),
 armR=limb,armL=limb,foreR=dict(R=30,D=.04,d=24),foreL=dict(R=30,D=.04,d=24),handR=dict(R=24,D=.03,d=16,open=0),handL=dict(R=24,D=.03,d=16,open=0),
 **{a+s:o for s in 'RL' for a,o in(('thigh',dict(R=44,D=.04,d=64)),('shin',dict(R=34,D=.035,d=40)),('foot',dict(R=28,D=.035,d=18)))})
BODY=['torso','st','sk','fl','tA','tB','tC','tD','cA','hem']
for s in 'RL':
    OPT['thigh'+s]['over']=BODY;OPT['shin'+s]['over']=BODY+['thigh'+s];OPT['foot'+s]['over']=['shin'+s,'thigh'+s,'sk','hem','fl']
OPT['torso']['over']=['head','sig','cA','cB','armR','armL','pk','vent','lamp','tri','rp','st']
SK=set()
EDIT={}
if os.path.exists('/tmp/b72/edit.py'):exec(open('/tmp/b72/edit.py').read())
X=Ext(SG,'/tmp/b72/w',PX,ORDER,OPT,EDIT,skip=SK)
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=X.all(vs);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
