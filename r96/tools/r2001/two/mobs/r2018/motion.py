"""R2018 낡은 장난감 요요 동작: 줄에 매달린 듯 까딱이며 떠 있다가, 두 짝을 맞물며 뒤로 감기고, 눈구멍에서 줄을 곧게 쏘아 때린 뒤 한 바퀴 돌며 되감는다. 쓰러지면 두 짝이 갈라져 앞뒤로 눕는다."""
from art import *;from free import *;import model as m
S=lambda p,f=0.:math.sin(2*math.pi*(p+f));F=Free(m.R,'body',M=m.M,hop=dict(Attack=None,Hit=None));O1=(1,1,1)
def rope(s):c=min(1.,.36+s*1.1);return dict(rp=dict(s=(c,c,max(.02,s))),rl=dict(t=(0,0,-.92*(1-s)),s=(c,c,c)))
def P(t=(0,0,0),e=(0,0,0),x=0.,gap=0.,sl=(0,0,1.)):
    """x = 줄이 나온 몫, gap = 두 짝 벌어짐, sl = 옆 고리(흔들림 둘, 크기)"""
    return add(rope(x),dict(body=dict(t=t,e=e),fd=dict(t=(0,0,gap)),bd=dict(t=(0,0,-gap)),sl0=dict(e=(0,0,sl[0]),s=(sl[2],)*3),sl1=dict(e=(0,0,sl[1]))))
def idle(t):p=t/2.8;return P((.02*S(p),.050*S(p,.15),0),(5*S(p,.3),6*S(p,.05),7*S(p)),.02,.004*S(p,.4),(-9*S(p,-.08),-13*S(p,-.16),1))
def walk(t):p=t/.9;return P((.035*S(p,.05),.055*S(p,.2),.02*S(p)),(8+5*S(p,.35),8*S(p,.1),14*S(p)),.02,.008*S(2*p),(-14*S(p,-.08)+6,-18*S(p,-.16),1))
KA=[(0,P(x=.02)),(.14,P((0,-.03,-.05),(5,0,-16),.02,-.008,(8,10,.95))),(.33,P((0,.05,-.22),(-13,0,-52),.02,-.022,(18,20,.80))),(.43,P((0,.07,-.27),(-16,0,-62),.02,-.026,(21,23,.75))),(.50,P((0,.13,.03),(5,0,8),1.0,.030,(-10,-10,.85))),(.58,P((0,.12,-.02),(1,0,12),.97,.022,(-5,-6,.88))),(.66,P((0,.08,-.05),(-5,0,60),.72,.0,(-10,-12,.9))),(.80,P((0,.02,-.02),(3,0,255),.16,-.012,(-14,-18,.95))),(.90,P((0,0,0),(1,0,340),.02,.0,(-8,-12,1))),(1.,P((0,0,0),(0,0,360),.02,0,(0,0,1)))];atk=keyed(KA)
KH=[(0,P(x=.02)),(.06,P((.03,.04,-.16),(-20,12,20),.10,.030,(18,22,1))),(.16,P((.01,0,-.09),(9,-6,-11),.02,-.012,(-14,-18,1))),(.28,P((0,0,-.03),(-3,2,5),.02,.006,(9,13,1))),(.42,P(x=.02))];hit=keyed(KH)
RR,HH=.585,.092   # 바퀴 반지름, 반 두께
def death(t):
    """줄이 풀리며 뚝 떨어져 튀고, 두 짝이 갈라져 앞짝은 앞으로, 뒷짝은 뒤로 눕는다"""
    fall=float(np.interp(t,[0,.08,.30],[0,.02,0]));y0=float(np.interp(t,[0,.08,.16,.24,.30],[0,.03,-.04,-.15,-(m.CY-RR)]));b=.05*math.sin(math.pi*np.clip((t-.30)/.16,0,1))
    a=float(np.interp(t,[.34,.44,.56,.68,.78],[0,8,34,72,90]));a=a if t<.78 else 90-6*math.exp(-(t-.78)*9)*abs(math.sin((t-.78)*16));c=float(np.interp(t,[.38,.50,.64,.76,.88],[0,8,34,72,90]));c=c if t<.88 else 90-6*math.exp(-(t-.88)*9)*abs(math.sin((t-.88)*16))
    g=lambda q:RR*math.cos(math.radians(q))+HH*math.sin(math.radians(q))+.004-RR;k=float(np.clip((t-.30)/.1,0,1));s=float(smooth(np.clip((t-.32)/.5,0,1)))
    return add(rope(.02),dict(body=dict(t=(0,y0+b,-.06*min(1,t/.12)+.0),e=(-10*math.sin(math.pi*np.clip(t/.3,0,1)),0,14*math.sin(math.pi*np.clip(t/.34,0,1)))),fd=dict(t=(.05*s,g(a)*k,.10*s+.42*math.sin(math.radians(a))),e=(a,10*s,14*s)),bd=dict(t=(-.06*s,g(c)*k,-.08*s-.40*math.sin(math.radians(c))),e=(-c,-12*s,-10*s)),sl0=dict(e=(0,0,20*s),s=O1),sl1=dict(e=(0,0,-25*s)),rp=dict(t=(.05*s,g(a)*k,.10*s+.42*math.sin(math.radians(a))),s=(.05,.05,.02)),rl=dict(t=(.05*s,g(a)*k,-.92+.10*s+.42*math.sin(math.radians(a))),s=(.05,)*3)))
CLIP=[('Idle',idle,2.8,True),('Walk',walk,.9,True),('Attack',atk,1.,False),('Hit',hit,.42,False),('Death',death,1.5,False)];LOG,LIFT=F.LOG,F.LIFT
def author(R,v=True):return F.author(CLIP,v)
