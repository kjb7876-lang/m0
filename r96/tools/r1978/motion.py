"""R1978 치료거부의 가면 동작: 둥실 떠서 머리채와 끈을 흩날리고, 뒤로 젖혔다 얼굴을 내밀며 입에서 붉은 기운을 뱉는다(멀리서 쏘기: 닿는 순간 = 쏘는 순간). 쓰러질 때는 힘이 풀려 떨어져 머리채 위에 얼굴을 위로 하고 눕는다."""
from flo import *
import model as m
HB=('ha','hc','hr','hl');SP={}
for i,n in enumerate(HB):SP[n]=('head',.26,2.5-.13*i,.40,22);SP[n+'1']=(n,.22,2.0-.1*i,.40,22)
for i,n in enumerate(('ra','rb','la','lb')):SP[n+'0']=('head',.75,2.3-.1*i,.34,70);SP[n+'1']=(n+'0',.45,1.8-.07*i,.32,60)
def xf(s,c,P,W,fk,q):
    """x = (머리채가 눕는 각, 머리채가 벌어지는 각, 끈 들림, 붉은 기운이 나오는 길이)"""
    a,b,r,g,pc=c['x'][:5];g_=c['x'][5] if len(c['x'])>5 else 0;D={'ha':(Rx(a*.42+b),Rx(a*.15)),'hc':(Rx(-a-b),Rx(-a*.3)),'hr':(Ry(-a-b),Ry(-a*.3)),'hl':(Ry(a+b),Ry(a*.3))}
    for n,(u,v) in D.items():
        y=q.get(n,(0,0));z=q.get(n+'1',(0,0));fk(n,Rx(pc)@u@E(y[0],0,y[1]),p=P['head']+W['head']@(s.J[n]-s.J['head']+V(0,0,.24*max(g_,0))));fk(n+'1',v@E(z[0],0,z[1]))
    for k in ('r','l'):
        for t in 'ab':y=q.get(k+t+'0',(0,0));z=q.get(k+t+'1',(0,0));fk(k+t+'0',Rx(r)@E(y[0],0,y[1]));fk(k+t+'1',Rx(r*.5)@E(z[0],0,z[1]))
    fk('tg',p=P['head']+W['head']@(s.J['tg']-s.J['head']+V(0,0,g)))
H=Flo(m.R,tail=(),spr=SP,xf=xf,base=dict(hip=V(0,.05,0),hipR=V(4,0,0)))
WV=lambda p,k:dict(cp=V(0,k*S_(p,.1),k*.7*S_(p,.35)),x=V(2*S_(p,.5),4*S_(p,.2),6*S_(p,.3)))
idle,IT=H.fidle(3.0,.040,1.2,7.,head=1.2,add=lambda p:WV(p,11));walk,WT=H.fwalk(1.2,.045,9.,14.,back=5.,add=lambda p:WV(p,12))
A=H.keyed([(.14,dict(hip=V(0,.04,-.12),hipR=V(-8,-3,0),hed=V(-3,0,2),x=V(4,6,6))),
 (.34,dict(hip=V(0,.09,-.33),hipR=V(-18,-6,0),che=V(-5,0,0),hed=V(-7,0,4),cp=V(0,-9,0),x=V(-4,6,14,0,24))),
 (.41,dict(hip=V(0,.10,-.38),hipR=V(-20,-6,0),che=V(-6,0,0),hed=V(-8,0,4),cp=V(0,-10,0),x=V(-4,6,16,0,28))),
 (.50,dict(hip=V(0,-.01,.76),hipR=V(5,2,0),che=V(2,0,0),hed=V(0,0,-2),cp=V(0,14,0),x=V(4,-6,20,.27,-20))),
 (.62,dict(hip=V(0,-.02,.76),hipR=V(6,2,0),che=V(2,0,0),hed=V(0,0,-2),cp=V(0,11,0),x=V(4,-6,22,.30,-20))),
 (.74,dict(hip=V(0,.0,.38),hipR=V(3,1,0),che=V(1,0,0),hed=V(0,0,0),cp=V(0,4,0),x=V(0,2,8,.12,-10))),
 (.84,dict(hip=V(0,.015,.06),hipR=V(3,0,0),x=V(2,6,6,0))),(1.,{})])
hit,HT=H.hit(k=1.3,add={.06:dict(hip=V(0,.17,-.05),x=V(6,12,10)),.15:dict(hip=V(0,.13,0),x=V(-4,-6,-6))})
L=.62-.165;END=dict(cp=V(0,0,0),x=V(72,0,56,0,0,.85))
die,DT=H.keyed([(.12,dict(hip=V(.02,.07,-.08),hipR=V(-20,10,8),hed=V(-8,4,6),x=V(-6,18,16))),
 (.34,dict(hip=V(.03,.03,-.08),hipR=V(-27,2,-2),hed=V(-5,-2,-2),cp=V(0,-6,0),x=V(-4,-2,-20))),
 (.62,dict(hip=V(.02,-L*.66,-.06),hipR=V(-46,-4,-8),hed=V(-3,-1,-3),cp=V(0,-9,0),x=V(14,2,-6))),
 (.72,dict(hip=V(.02,-L*.84,-.08),hipR=V(-60,-6,-9),hed=V(-3,0,-3),cp=V(0,-3,0),x=V(46,2,22,0,0,.5))),
 (.94,dict(hip=V(.02,-L,-.10),hipR=V(-79,-6,-8),hed=V(-4,0,-2),**END)),(1.04,dict(hip=V(.02,-L+.02,-.10),hipR=V(-73,-6,-7),hed=V(-2,0,-2),**END)),
 (1.18,dict(hip=V(.02,-L,-.10),hipR=V(-80,-6,-8),hed=V(-4,0,-2),**END)),(1.5,dict(hip=V(.02,-L,-.10),hipR=V(-80,-6,-8),hed=V(-4,0,-2),**END))],True),1.5
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
