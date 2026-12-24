"""R1983 쓰러진 수호병(일반 몹) 동작: 한쪽 무릎을 꿇고 가쁜 숨을 쉬다가, 웅크린 채 비척비척 다가와 몸을 일으키며 손바닥을 내지른다."""
from hum import *
import model as m
J=m.R.J
def off(c,k,p):
    """자세 c 에서 손목이 세계 자리 p 에 가게 하는 가슴 기준 값"""
    P=J['hips']+c['hip'];W=E(*c['hipR']);P=P+W@(J['spine']-J['hips']);W=W@E(*c['spi']);P=P+W@(J['chest']-J['spine']);W=W@E(*c['che']);return (W.T@(np.asarray(p,float)-P)-(J['hand'+k]-J['chest']))*V(SX[k],1,1)
Z0=dict(hip=V(0,0,0),hipR=V(0,0,0),spi=V(0,0,0),che=V(0,0,0),hed=V(0,0,0),lR=V(0,0,0,0,0),lL=V(0,0,0,0,0))
def pose(b,hR,hL,pR=(.3,-.3,0),pL=(.3,-.3,0)):
    c={**Z0,**b};c['aR']=np.r_[off(c,'R',hR),pR];c['aL']=np.r_[off(c,'L',hL),pL];return c
KN=pose(dict(hip=V(0,-.265,-.040),hipR=V(20,-12,0),spi=V(14,-2,0),che=V(15,-3,0),hed=V(-20,14,0),lR=V(.03,.0,-.46,40,4),lL=V(.045,0,.200,0,8)),(-.215,.600,.300),(.300,.420,.470),pL=(.35,-.2,-20))
WK=pose(dict(hip=V(0,-.175,.0),hipR=V(24,-8,0),spi=V(14,-2,0),che=V(14,-3,0),hed=V(-24,10,0),lR=V(.02,0,-.12,6,6),lL=V(.02,0,.12,0,8)),(-.250,.560,.240),(.270,.540,.400))
H=Hum(m.R,base=KN,reach=(0.,0.));W=Hum(m.R,base=WK,reach=(0.,0.))
def key(t,c):return (t,{k:full(k,v)-H.BASE[k] for k,v in c.items()})
idle,IT=H.idle(3.0,2.2,1.0,.8,add=lambda p:dict(che=V(1.5*S_(2*p,.24),0,0),hed=V(2*S_(2*p,.4),0,0),aL=V(0,-.010*S_(2*p,.3),0)))
walk,WT=W.walk(1.24,.330,.090,.62,.030,.024,6,9,4.5,.050,0,0,limp=.40,add=lambda p:dict(hed=V(3*S_(2*p,.3),0,3*S_(p,.2)),hip=V(0,-.020*float(smooth(S_(p,.1)*.5+.5)),0)))
A=H.keyed([key(.14,pose(dict(hip=V(-.01,-.285,-.070),hipR=V(30,-2,0),spi=V(19,4,0),che=V(19,6,0),hed=V(-26,4,0),lR=V(.03,0,-.47,42,4),lL=V(.045,0,.200,0,8)),(-.250,.540,.220),(.290,.450,.380),pL=(.4,-.2,-10))),
 key(.33,pose(dict(hip=V(-.02,-.235,-.100),hipR=V(20,14,0),spi=V(12,10,0),che=V(12,14,0),hed=V(-22,-24,0),lR=V(.03,0,-.47,37,6),lL=V(.045,.0,.200,0,8)),(-.300,.620,.200),(.300,.860,.020),pL=(.5,-.4,-20))),
 key(.41,pose(dict(hip=V(-.02,-.230,-.110),hipR=V(19,17,0),spi=V(12,11,0),che=V(12,15,0),hed=V(-22,-28,0),lR=V(.03,0,-.47,37,6),lL=V(.045,.055,.240,-8,8)),(-.300,.620,.220),(.310,.880,-.010),pL=(.5,-.4,-20))),
 key(.50,pose(dict(hip=V(0,-.190,.130),hipR=V(20,-20,0),spi=V(10,-9,0),che=V(10,-12,0),hed=V(-24,30,0),lR=V(.03,0,-.43,26,10),lL=V(.045,0,.400,0,6)),(-.440,.640,-.180),(.050,1.020,1.000),pL=(.1,-.5,-70))),
 key(.61,pose(dict(hip=V(0,-.196,.150),hipR=V(21,-22,0),spi=V(10,-10,0),che=V(11,-13,0),hed=V(-25,33,0),lR=V(.03,0,-.43,29,10),lL=V(.045,0,.400,0,6)),(-.450,.660,-.190),(.040,1.015,1.020),pL=(.1,-.5,-74))),
 key(.79,pose(dict(hip=V(0,-.225,.060),hipR=V(24,-14,0),spi=V(14,-4,0),che=V(14,-6,0),hed=V(-25,18,0),lR=V(.03,0,-.45,35,6),lL=V(.045,0,.400,0,6)),(-.300,.620,.060),(.240,.720,.620),pL=(.3,-.2,-40))),
 key(.90,pose(dict(hip=V(0,-.250,-.010),hipR=V(25,-12,0),spi=V(16,-2,0),che=V(16,-3,0),hed=V(-26,15,0),lR=V(.03,0,-.47,40,4),lL=V(.045,.045,.290,4,8)),(-.230,.600,.230),(.300,.500,.520),pL=(.5,-.2,-32))),(1.,{})])
hit,HT=H.hit(k=.9,add={.06:dict(lR=V(0,0,0,0)),.15:dict(lR=V(0,0,0,0)),.29:dict(lR=V(0,0,0,0))});hb_=J['hips'][1]+WK['hip'][1];kb_=hb_/.79;die,DT=W.die_front(1.6,yaw=-4.,add={.58:dict(hip=V(0,-.38*kb_,0)),.70:dict(hip=V(0,-.385*kb_,.02)),.90:dict(hip=V(0,-.35*kb_,.14),hipR=V(60-WK['hipR'][0],-4,-3)),1.:dict(hip=V(0,-(hb_-.225),.22),hed=V(-34-WK['hed'][0],-34,8)),1.10:dict(hip=V(0,-(hb_-.215),.22)),1.24:dict(hip=V(0,-(hb_-.205),.22),hed=V(-32-WK['hed'][0],-40,8))})
def die(t,f=die):
    """엎어지며 두 손은 어깨 옆 바닥을 짚음"""
    c=f(t);k=float(smooth((t-.42)/.34));up=.11*(1-float(smooth((t-.88)/.22)))
    if k:
        P=J['hips']+c['hip'];R_=E(*c['hipR']);P=P+R_@(J['spine']-J['hips']);R_=R_@E(*c['spi']);P=P+R_@(J['chest']-J['spine']);R_=R_@E(*c['che'])
        for q,x,z in (('R',-.30,.30),('L',.32,.16)):
            h=P+R_@(J['arm'+q]-J['chest'])+V(x,0,z);h[1]=max(.095,(1-k)*.45)+up;o=np.r_[off(c,q,h),.6,.1,-72*k];c['a'+q]=c['a'+q]*(1-k)+o*k;a=P+R_@(J['hand'+q]-J['chest']+c['a'+q][:3]*V(SX[q],1,1));lo=.10+up-a[1]
            if lo>0:c['a'+q][:3]=c['a'+q][:3]+(R_.T@V(0,lo,0))*V(SX[q],1,1)
    return c
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):
    out={}
    for c in CLIP:
        q=W if c[0] in ('Walk','Death') else H;out.update(q.author([c],v))
    H.LOG.update(W.LOG);H.LIFT.update(W.LIFT);return {c[0]:out[c[0]] for c in CLIP}
