"""뿌리에서 쏟아진 잔영(relief190): 허리 아래가 엉킨 뿌리로 풀린 여윈 몸. 얼굴을 덮은 바랜 긴 머리, 찢긴 소매, 땅을 짚는 커다란 손. 두 손으로 번갈아 땅을 끌어당기며 기고, 윗몸을 치켜들었다가 오른손을 크게 휘둘러 할퀸다. 쓰러질 때는 한 번 솟구쳤다가 앞으로 엎어지고 뿌리가 풀어진다."""
from core import *
from core import _two
from anim import *
from ghost import *
from bake import fbm,mixc,field,finish,noise3
from manhead import manhead
HC=V(0,1.215,.045);HZ=1.78
# 뿌리: (각도, 길이, 굵기, 끝 말림 높이, 옆 휨)
RT=[(18,.62,.040,.10,.9),(58,.70,.046,.13,-.8),(92,.80,.050,.20,.7),(124,.84,.054,.30,-.6),(156,.92,.056,.24,.8),(188,.98,.060,.36,-.7),(218,.90,.056,.22,.7),(250,.84,.052,.32,-.8),(282,.76,.048,.16,.8),(322,.66,.042,.12,-.9)]
def rpath(i):
    a,L,r,up,sw=RT[i];a=np.radians(a);o=V(np.sin(a),0,np.cos(a));s=V(np.cos(a),0,-np.sin(a))*sw
    return [o*.075+V(0,.235,0),o*(.10+.24*L)+s*.045+V(0,.062,0),o*(.10+.55*L)-s*.060+V(0,.052,0),o*(.10+.82*L)+s*.030+V(0,.050+up*.35,0),o*(.06+.98*L)+s*.13+V(0,.055+up,0),o*(.0+.90*L)+s*.20+V(0,.060+up*1.15,0)]
def skeleton():
    human(hip=.40,spine=.56,chest=.74,neck=1.050,head=1.120,sx=.200,sy=.985,sz=-.015,el=(.375,.640,-.010),wr=(.485,.245,.060),tx=.05,ty=.34,kn=(.06,.22,.06),an=(.06,.10,-.02),toe=.08,palm=.150,fingers=True)
    for n in 'LR':
        w=J['ha'+n][1];d=nz(w-J['fa'+n][1]);J['k1'+n]=('ha'+n,w+d*.084*HZ);J['k2'+n]=('k1'+n,w+d*.146*HZ);s=1 if n=='L' else -1
        q=J['fa'+n][1]*.55+w*.45;u=J['ua'+n][1]*.45+J['fa'+n][1]*.55
        chain('su'+n,'ua'+n,[u+V(0,-.04,-.05),u+V(s*.02,-.24,-.12),u+V(s*.04,-.52,-.19)],'free',K=30.,C=9.,g=.7,floor=.06,vmax=2.6,lay=1,hang=.85)
    for i in range(len(RT)):
        P=rpath(i);J[f'rp{i}']=('root',P[0]);chain(f'rt{i}_',f'rp{i}',[P[0],P[1],P[2]*.45+P[3]*.55,P[4]],'free',K=95.,C=9.,g=.05,floor=.050)
    for i in range(8):
        a=2*np.pi*i/8;o=V(np.sin(a),0,np.cos(a));chain(f'hr{i}_','head',[HC+o*V(.108,1,.118)+V(0,.000,-.01),HC+o*V(.128,1,.140)+V(0,-.170,-.015),HC+o*V(.140,1,.150)+V(0,-.360,-.02)],'free',K=34.,C=10.,g=.6,floor=.06,vmax=2.4,lay=1,hang=.72)
G=Grid((-.34,.30,-.24),(.34,1.16,.24),.0052);H=Grid((-.17,1.04,-.17),(.17,1.38,.22),.0046);M_=Grid((-.46,-.02,-.46),(.46,.72,.46),.0070);R_=Grid((-1.18,-.02,-1.18),(1.18,.62,1.18),.0090)
AG={n:Grid((min(.12*s,.68*s),-.12,-.14),(max(.12*s,.68*s),1.08,.30),.0050) for n,s in(('L',1),('R',-1))}
def shape():
    g=G;h=H;mo=M_;ro=R_
    # 여윈 윗몸: 갈비, 빗장뼈, 어깨뼈, 등뼈
    g.cone('body',(0,.925,-.030),(0,.745,-.005),.112,.096,.05,(1.30,1,.98));g.cone('body',(0,.745,-.005),(0,.590,.0),.092,.066,.05,(1.18,1,1));g.cone('body',(0,.590,.0),(0,.42,.0),.066,.086,.04,(1.14,1,1));g.cone('body',(-.140,.985,-.030),(.140,.985,-.030),.050,.050,.045);g.cone('body',(0,.99,-.030),(0,1.150,.022),.050,.040,.03)
    for s in(1,-1):
        for i in range(6):
            y=.930-.040*i;w=(.150,.158,.156,.146,.130,.108)[i];d=(.098,.106,.108,.104,.096,.082)[i];P=[V(s*np.sin(t)*w,y-.040*np.sin(t)*(1 if t<1.6 else 1)-.028*(t/3.0),-np.cos(t)*d-.018) for t in np.linspace(.35,2.72,5)];g.tube('body',P,[.0095,.0115,.0120,.0110,.0080],.012,m=4)
        g.cone('body',(s*.016,.985,.072),(s*.165,1.018,.005),.0125,.0135,.014);g.cone('body',(s*.055,.985,-.128),(s*.120,.900,-.120),.026,.018,.03);g.cone('body',(s*.022,1.100,.052),(s*.012,.990,.068),.0105,.0095,.012)
    for i in range(9):g.ball('body',(0,.580+.056*i,-.082-.036*np.sin((i+1.5)/9*2.6)),.0135,.014,(1,1.1,1.2))
    g.F['all']=g.F['body']
    manhead(h,HC,1.0,k='face',gaunt=1.2,stern=1.2);h.cone('neck',(0,1.060,.0),(0,1.150,.028),.045,.041,.02)
    fo=lambda t,a:.0045*np.sin(a*15+2*np.sin(a*3))
    h.cone('hair',HC+V(0,.034,-.022),HC+V(0,.030,-.022),.098,.098,.004,(1.0,1.02,1.10),fold=fo);h.cone('hair',HC+V(0,-.02,-.060),HC+V(0,-.08,-.052),.078,.062,.03,(1.15,1,.9));h.add('hair',V(-.09,1.03,.04),V(.09,HC[1]+.045,.24),lambda x,y,z:np.maximum(np.maximum(y-(HC[1]+.040),.050-z),np.abs(x)-.085),.02,cut=True)
    h.F['all']=np.min([h.F[k] for k in('face','hair','neck')],0)
    p=lambda k,t,b,kind,gg=g,**z:part(gg,[k],t,b,kind,id=k,**{**dict(ao='all'),**z})
    bd=lambda P:wbody(P,.026,tuple(ARM)+LEG);p('body',1800,lambda P:wbody(P,.026,('faL','faR','haL','haR')+LEG),'skin',den=1.15);p('face',620,'head','face',h,den=1.3);p('neck',60,'neck','face',h,den=.5);p('hair',520,'head','hair',h,den=1.1)
    # 팔과 커다란 손
    for n,s in(('L',1),('R',-1)):
        ar=AG[n];a,e,w=(J[k+n][1] for k in('ua','fa','ha'));u=nz(e-a);d=nz(w-e);b=nz(np.cross(u,V(0,0,1)))
        ar.ball('ua',a+V(s*.002,.002,0),.062,.02);ar.cone('ua',a,e,.052,.041,.02);ar.cone('ua',a*.7+e*.3+V(0,0,.018),a*.35+e*.65+V(0,0,.014),.040,.034,.03);ar.cone('ua',a*.6+e*.4-V(0,0,.020),a*.25+e*.75-V(0,0,.014),.034,.030,.03);ar.cone('ua',e-u*.03,e+d*.03,.042,.044,.03);ar.cone('fa',e-u*.02,e*.65+w*.35,.042,.053,.03);ar.cone('fa',e*.65+w*.35,w,.053,.036,.03);ar.cone('fa',e*.85+w*.15+V(s*.016,0,.0),e*.45+w*.55+V(s*.012,0,0),.032,.024,.03)
        for q in(-.013,.006,.020):ar.cone('fa',e*.45+w*.55+V(q,0,.032),w+V(q*1.1,0,.030),.0085,.0070,.010)
        claw(ar,n,s,1.05,HZ);ar.F['arm']=np.min([ar.F[k] for k in('ua','fa','ha'+n,'k1'+n,'k2'+n,'tb'+n)],0)
        def aw(P,n=n):W=wbody(P,.020,tuple(x for x in BS if x not in('ua'+n,'fa'+n,'ha'+n)));return W
        k_=np.clip(.5+.5*(ar.F['ua']-ar.F['fa'])/.03,0,1);ar.F['fr'+n]=ar.F['ua']*(1-k_)+ar.F['fa']*k_-.03*k_*(1-k_);part(ar,['fr'+n],560,aw,'skin',id='fr'+n,ao='arm',den=1.1)
        for k,t in(('ha',310),('k1',250),('k2',240),('tb',120)):part(ar,[k+n],t,k+n,'hand',id=k+n,ao='arm',den=1.15)
    # 엉킨 뿌리 더미: 허리에서 돌아 내려와 바닥으로 퍼진다
    r=np.random.default_rng(11)
    mo.cone('mnd',(0,.50,0),(0,.20,-.02),.070,.150,.03,(1.1,1,1.1));mo.cone('mnd',(0,.20,-.02),(0,.07,-.03),.165,.215,.03,(1.1,.5,1.15))
    for i in range(19):
        a0=2*np.pi*i/19+r.uniform(-.2,.2);tw=r.choice([1,-1])*r.uniform(.9,2.0);y0=r.uniform(.46,.66);P=[]
        for t in np.linspace(0,1,6):a=a0+tw*t;rr=.072+.012*np.sin(i+t*7)+(.225*t**1.9)*r.uniform(.9,1.1);P.append(V(np.sin(a)*rr*1.08,y0*(1-t)**1.25+.050,np.cos(a)*rr*1.05-.012*t))
        mo.tube('mnd',P,[.007,.014,.020,.025,.027,.021],.007,tw=.05,m=5)
    for i in range(7):   # 바닥을 휘감은 굵은 고리
        a0=2*np.pi*i/7+.3;P=[V(np.sin(a0+x)*rr,yy,np.cos(a0+x)*rr) for x,rr,yy in((0,.17,.17),(.35,.27,.13),(.8,.33,.060),(1.25,.30,.050),(1.6,.22,.075))];mo.tube('mnd',P,[.025,.031,.034,.030,.020],.007,tw=.05,m=5)
    mo.F['all']=mo.F['mnd']
    def mw(P):
        W=wbody(P,.05,tuple(ARM)+LEG+('head','neck','chest'));k=np.clip((P[:,1]-.10)/.36,0,1);k=k*k*(3-2*k);W=W*k[:,None];W[:,IX['root']]+=1-k;return top4(W)
    p('mnd',2200,mw,'root',mo,den=.95)
    for i in range(len(RT)):
        P=rpath(i);r_=RT[i][2];k=f'r{i}';ro.tube(k,P,[r_*.92,r_*.86,r_*.68,r_*.48,r_*.27,.005],.006,tw=.05,m=8)
        q=P[2]*.6+P[1]*.4;d=nz(P[2]-P[1]);s=np.cross(d,V(0,1,0))*(-1 if i%2 else 1);B=[q,q+d*.11+s*.08+V(0,-.004,0),q+d*.20+s*.20+V(0,.010,0),q+d*.20+s*.31+V(0,.055,0),q+d*.12+s*.36+V(0,.10,0)];ro.tube(k,B,[r_*.56,r_*.46,r_*.33,r_*.20,.004],.010,tw=.05,m=5)
    ro.F['all']=np.min([ro.F[f'r{i}'] for i in range(len(RT))]+[np.full(ro.n,.12,np.float32)],0)
    for i in range(len(RT)):
        P=np.array(rpath(i));o=nz((P[4]-P[0])*V(1,0,1));K_=[P[0],P[1],P[2]*.45+P[3]*.55,P[4]];D=np.array([(k-P[0])@o for k in K_])
        def W(Q,i=i,o=o,D=D,P0=P[0]):
            u=np.interp((Q-P0)@o,D,np.arange(4.));x=np.clip(u+.5,0,3);W_=np.zeros((len(Q),len(NAMES)));N=['root',f'rt{i}_0',f'rt{i}_1',f'rt{i}_2']
            for m in range(len(Q)):j=min(int(x[m]),2);f=x[m]-j;W_[m,IX[N[j]]]+=1-f;W_[m,IX[N[j+1]]]+=f
            return top4(W_)
        p(f'r{i}',300,W,'root',ro,den=.85)
    # 머리카락: 앞은 얼굴을 덮고 뒤는 등으로 흐른다
    r=np.random.default_rng(5);N=27
    for i in range(N):
        a=2*np.pi*(i+.5)/N+r.uniform(-.06,.06);fr=np.cos(a);L=.40+.10*r.uniform(-1,1)+.06*(fr<-.2);n=9;t=np.linspace(0,1,n);o=V(np.sin(a),0,np.cos(a));C=[]
        for x in t:
            if x<.30:b=x/.30*1.45;q=HC+V(0,.034,-.022)+V(o[0]*np.sin(b)*.106,np.cos(b)*.106,o[2]*np.sin(b)*.118)
            else:y=(x-.30)/.70;q=HC+V(0,.034+.0127-L*y,-.022)+o*V(.106,0,.118)*(1+.30*y+.10*np.sin(y*7+i*1.9)*y)+V(np.cos(a),0,-np.sin(a))*.020*np.sin(y*6+i*2.7)*y
            C.append(q)
        f=(a/(2*np.pi)*8)%8;j=int(f);jj=j if f-j<.5 else (j+1)%8
        def B(x,jj=jj):y=np.clip((x-.28)/.72,0,1)*2;h0=np.clip(1-y*2.2,0,1);return {'head':h0,f'hr{jj}_0':(1-h0)*np.clip(1.5-y,0,1),f'hr{jj}_1':(1-h0)*np.clip(y-.5,0,1)}
        leaf(C,r.uniform(.019,.027)*np.array([.5,.9,1.,1.,.98,.88,.70,.42,.05]),np.array([nz(o+V(0,.9*(x<.15),0)) for x in t]),B,'lock',70+i,fold=.35,th=.007,nu=1,jag=.12,den=1.1)
    # 찢긴 소매: 어깨 아래와 팔꿈치 아래, 아래쪽이 길게 늘어진다
    for n,s in(('L',1),('R',-1)):
        a,e,w=(J[k+n][1] for k in('ua','fa','ha'))
        for lay,(u,d,L0,R,fl,dr,sd) in enumerate(((a*.92+e*.08,nz(e-a),.215,.064,.045,.23,61),(a*.38+e*.62,nz(w-a),.200,.054,.038,.27,63))):
            z=nz(V(0,0,1.)-d*d[2]);x=np.cross(d,z);nu=18;tt=teeth(nu,sd+(s>0),.24,3)
            def f(an,t,i,u=u,d=d,L0=L0,R=R,fl=fl,tt=tt,x=x,z=z,dr=dr,sd=sd):o=x*np.sin(an)+z*np.cos(an);lo=np.clip(.35-o[2],0,1.35)/1.35;return u+o*(R+fl*t*t+.010*np.sin(an*5+sd)*t)+d*L0*tt[i]*t+V(0,-1,-.30)*dr*lo**2*t**1.5*tt[i],nz(o-d*.2)
            def W(P,n=n,u=u,lay=lay):
                W=wbody(P,.035,tuple(x for x in BS if x not in(('ua'+n,'fa'+n,'chest') if lay==0 else ('ua'+n,'fa'+n))));b=J[f'su{n}0'][1];l=np.clip((b[1]+.04-P[:,1])/.24,0,1)*np.clip((-.0-P[:,2])/.07+.2,0,1);k=np.clip(l*1.7-.6,0,1);W=W*(1-l)[:,None];W[:,IX[f'su{n}0']]+=l*(1-k);W[:,IX[f'su{n}1']]+=l*k;return top4(W)
            cloth(f,nu,5,W,sd+(s>0),'rag',.95,.007)
    # 어깨에 걸친 넝마: 등을 덮고 앞은 트였다
    ch=lambda P:wbody(P,.09,('head','neck','faL','faR','haL','haR')+LEG)
    nu,nv=26,6;tt=teeth(nu+1,44,.26,3);A=[];O=[];uv=[];uw=[];op=.75
    for side in(1,-1):
        for it in range(nv+1):
            t=it/nv
            for i in range(nu+1):
                u=i/nu;a=op+(2*np.pi-2*op)*u;y=1.040-.47*tt[i]*t;rx=np.interp(-y,[-1.04,-.98,-.80,-.55],[.115,.225,.205,.185]);rz=np.interp(-y,[-1.04,-.98,-.80,-.55],[.085,.110,.150,.150]);sn,cs=np.sin(a),np.cos(a);o=nz(V(sn/rx,.18,cs/rz));e=min(1,min(i,nu-i));w=.018*np.clip(t*1.5,.1,1)*np.sin(a*7+1.5*np.sin(a*2)+2*t);A.append(V(sn*rx,y,cs*rz-.035)+V(o[0],0,o[2])*(w+(.008*e*(it<nv) if side>0 else 0)));O.append(o);uv.append((2*u-1,t));uw.append((a*.2,t*.5))
    A=np.array(A,float);_two(A,nv+1,nu+1,ch(A),np.array(uv),np.array(uw),'rag',44,1.,np.array(O))
ARM=[k+n for k in('ua','fa','ha') for n in 'LR'];LEG=tuple(k+n for k in('th','si','ft') for n in 'LR')
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if 'half' in p:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,6,2),fbm(q,18,1),fbm(q,60,4);inn=np.where(I>=p['half'],.45,1.)[:,None];li=(.88+.26*np.clip(n@V(-.45,.6,.6),-.6,1))[:,None]
        if k=='lock':
            s=np.sin(u*11+sd+2.5*np.sin(t*5+sd));c=mixc(np.tile(V(196,184,164),(m,1)),(112,100,86),np.clip(.34-.5*s+.4*f1,0,1)*.7);c=mixc(c,(216,208,192),np.clip(s*1.3-.55,0,1)*.6);c=mixc(c,(92,80,68),np.clip((t-.55)/.45,0,1)*.45);return c*inn*li*(.80+.25*(1-abs(u)))[:,None]
        c=mixc(np.tile(V(146,134,116),(m,1)),(84,74,64),np.clip(.30+f0*.7+.4*f1,0,1)*.7);a=(u+1)*np.pi;s=np.sin(a*11+2.2*np.sin(t*4+a*2)+f0);c=c*(1+.22*s*np.clip(t*2,.3,1))[:,None];c=mixc(c,(178,166,146),np.clip((t-.90)/.05,0,1)*np.clip(.6+.7*f1,0,1)*.6);c=mixc(c,(58,48,42),np.clip(f1*1.7-.75,0,1)*.65);c=mixc(c,(70,60,52),np.clip(f2*1.4-.7,0,1)*.5);return c*inn*li*(.72+.40*np.clip(t*1.5,0,1))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,16,1),fbm(Q,56,4);x,y,z=q.T
    if k=='root':
        a=np.arctan2(Q[:,0],Q[:,2]);s=noise3(Q*V(1.6,1.6,1.6),16,3)+.7*noise3(Q,44,1);v=np.clip(1-np.abs(s)/.10,0,1);rr_=np.hypot(Q[:,0],Q[:,2]);ring=np.sin(a*26+5*noise3(Q,8,1)+rr_*14)*np.clip(rr_*5,0,1)*(.4+.6*np.clip(1-abs(n[:,1]),0,1))+.6*np.sin(Q[:,1]*150+4*f0)*(abs(n[:,1])<.5)*(rr_>.3);c=mixc(np.tile(V(74,61,52),(m,1)),(36,29,27),np.clip(.36+f0*.7+.4*f1+.25*ring,0,1)*.75);c=mixc(c,(22,17,17),v*.60);c=mixc(c,(146,126,106),np.clip(cv*1.4+.25*f2+.05,0,1)*.42);top=np.clip((n[:,1]-.35)/.5,0,1);c=mixc(c,(120,104,88),top*np.clip(.25+f1,0,1)*.35);c=mixc(c,(20,16,15),np.clip(ao*1.4-.25,0,1)*.80);return finish(c,N,n,ao*.9,cv,cw,1.2)
    if k=='hair':
        a=np.arctan2(x-HC[0],z-HC[2]+.022);s=np.sin(a*30+3*np.sin(a*4)+2*f0);c=mixc(np.tile(V(186,176,158),(m,1)),(112,101,88),np.clip(.34-.5*s+.3*f1,0,1)*.7);c=mixc(c,(222,214,198),np.clip(s*1.3-.5,0,1)*.6*np.clip((y-1.20)/.08,0,1));return finish(c,N,n,ao*.5,cv*.6,cw,1.)
    c=mixc(np.tile(V(150,128,112),(m,1)),(88,70,62),np.clip(.34+f0*.7+.5*f1,0,1)*.7);v=np.abs(noise3(Q,20,3)+.4*noise3(Q,50,1));c=mixc(c,(96,76,68),np.clip(1-v/.05,0,1)*.40);c=mixc(c,(192,172,152),np.clip(cv*1.35+.12*f2,0,1)*.50);c=mixc(c,(66,50,44),np.clip(ao*1.4-.25,0,1)*.72)
    if k=='skin' and p['id']=='body':c=mixc(c,(92,76,64),np.clip((.66-y)/.16,0,1)*.8)
    if k=='face':X,Y,Z=(q-HC).T;c=mixc(c,(24,18,18),np.clip(1.25-np.sqrt(((np.abs(X)-.030)/.020)**2+((Y-.002)/.015)**2),0,1)*(Z>.03)*.95);c=mixc(c,(30,20,20),np.clip(1.2-np.sqrt((X/.022)**2+((Y+.066)/.006)**2),0,1)*(Z>.03)*.9);c=c*.80
    if k=='hand':
        e=J['ha'+p['id'][-1]][1];r=np.linalg.norm(q-e,axis=1);c=mixc(c,(80,62,54),np.clip((r-.27)/.09,0,1)*.70)
    return finish(c,N,n,ao*.8,cv,cw,1.15)
# ── 동작. ra = 뿌리 꿈틀거림의 크기, rph = 그 위상
L0=dict(fL=(0,0,.0,0,0),fR=(0,0,.0,0,0))
PR=(-.34,.052,.42);PL=(.36,.052,.36);FL=(0,0,0)
ST=dict(L0,hip=(0,-.030,0),hipR=(24,-10,0),spine=(8,-4,0),chest=(8,-5,3),neck=(-4,0,0),head=(-22,14,5),gR=1,flR=1,flL=0,wR=PR,hR=FL,kR=(-6,-8,-6),aL=(.44,-.10,.46),gL=0,wL=(.46,.70,.66),hL=(26,0,0),kL=(16,28,10),poL=(.9,.25,-.4),poR=(-.95,.2,-.5),shL=(0,0,.02),shR=(0,0,0),kn=.1,ra=1.,rph=0)
def idle(t):
    p=t/3.2;return plus(ST,rph=2*p,hip=(.012*S_(p,.1),.016*S_(p),.010*S_(p,.3)),hipR=(3*S_(p,-.05),3*S_(p,.2),2*S_(p,.05)),spine=(2.5*S_(p,-.12),0,-1.5*S_(p)),chest=(3*S_(p,-.18),2*S_(p,.1),0),head=(4*S_(p,-.30),6*S_(p,-.1),6*S_(p,-.2)),aL=(.02*S_(p,.3),.035*S_(p,-.15),.030*S_(p,-.05)),hL=(12*S_(p,-.35),0,0),kL=(12*S_(2*p,-.2),18*S_(2*p,-.26),6*S_(2*p,-.2)))
WT=1.24
def crawl(p,x):
    """손 하나: 앞을 짚고(0) 몸을 끌어당긴 뒤 들어 앞으로 옮긴다"""
    p%=1;d=.58
    if p<d:u=p/d;return (x,.052,.64-.44*u),0,(-6,-8,-6),1.
    u=(p-d)/(1-d);e=u*u*(3-2*u);b=np.sin(np.pi*u);return (x*(1+.14*b),.052+.27*b**.55,.20+.44*e),0,(-6+22*b,-8+34*b,-6+14*b),max(0,1-1.15*b**1.6)
def walk(t):
    p=t/WT;(wR,_,kR,fR_),(wL,_,kL,fL_)=crawl(p+.5,-.34),crawl(p,.34)
    return dict(plus(ST,rph=2*p,ra=.8,hip=(.030*S_(p,.05),.012*S_(2*p,.1),.05+.030*S_(2*p,.12)),hipR=(6+3*S_(2*p,-.1),10-13*C_(p,.06),-5*S_(p,.05)),spine=(2*S_(2*p,-.15),4-4*C_(p),-3*S_(p)),chest=(2*S_(2*p,-.2),5-5*C_(p,-.04),-3-3*S_(p)),head=(-5-4*S_(2*p,-.28),-14+14*C_(p,-.04),-5+5*S_(p,-.15))),gR=1,gL=1,wR=wR,hR=(0,0,0),kR=kR,wL=wL,hL=(0,0,0),kL=kL,flR=fR_,flL=fL_)
AT=track([(0,dict(ST,set=0,flR=1,flL=0)),
 # 왼손으로 땅을 짚고 윗몸을 치켜들며 오른손을 머리 위로
 (.13,dict(hip=(.0,-.010,-.04),hipR=(16,-18,2),spine=(2,-7,0),chest=(1,-9,0),head=(-16,30,3),gL=.8,flL=.8,flR=0,wL=(.39,.10,.42),hL=(0,0,0),kL=(0,0,0),wR=(-.54,.44,.44),hR=(-10,0,0),kR=(10,20,6),ra=1.4,rph=.10)),
 (.27,dict(hip=(-.01,.050,-.12),hipR=(4,-30,4),spine=(-6,-10,0),chest=(-9,-14,-4),neck=(-6,0,0),head=(-8,46,4),gL=1,flL=1,flR=0,wL=(.38,.052,.36),hL=FL,kL=(-6,-8,-6),wR=(-.50,1.48,-.04),hR=(-34,0,0),kR=(20,34,12),shR=(0,.03,-.02),ra=2.0,rph=.22)),
 (.40,dict(hip=(-.01,.060,-.14),hipR=(1,-33,4),chest=(-11,-16,-4),head=(-6,50,5),wR=(-.49,1.53,-.12),hR=(-40,0,0),rph=.28)),
 (.455,dict(hip=(0,.03,.02),hipR=(11,-14,0),spine=(2,-3,0),chest=(1,-4,0),head=(-16,22,0),wR=(-.51,1.46,.50),hR=(-14,0,0),kR=(4,8,-12),shR=(0,.02,.05),ra=1.)),
 # 온몸을 던지며 할퀸다
 (.50,dict(hip=(0,-.010,.24),hipR=(20,16,0),spine=(7,8,0),chest=(7,18,2),neck=(0,0,0),head=(-20,-34,0),wR=(-.34,.96,1.22),hR=(6,0,0),kR=(-4,2,-22),shR=(0,.0,.09),poR=(-1,.3,-.1),rph=.40)),
 (.58,dict(hip=(0,-.035,.26),hipR=(25,20,0),chest=(9,23,2),head=(-22,-38,0),wR=(-.10,.58,1.16),hR=(22,0,0),kR=(26,42,14))),
 (.68,dict(hip=(0,-.040,.20),hipR=(26,16,0),spine=(8,5,0),chest=(9,17,2),head=(-22,-30,0),wR=(-.04,.50,1.02),hR=(18,0,0),kR=(30,44,18),gL=1,flL=1,flR=0,rph=.60)),
 (.70,dict(set=0)),(.85,dict(set=.6,hip=(0,-.045,.06),hipR=(28,-2,0),spine=(8,-1,0),chest=(9,0,2),neck=(-3,0,0),head=(-26,4,3),gL=.3,flL=.1,flR=.6,wL=(.44,.44,.60),hL=(0,0,0),kL=(8,14,4),wR=(-.33,.18,.58),hR=(0,0,0),kR=(6,10,2),shR=ST['shR'],poR=ST['poR'],ra=1.,rph=.86)),(.93,dict(set=1.,flR=1,wR=(-.34,.060,.44))),(1.,dict(ST,set=1.,flR=1,flL=0,wL=(.46,.62,.66),rph=1.))],1.)
HT=track([(0,ST),(.05,dict(hip=(.01,.000,-.100),hipR=(4,4,4),spine=(-6,4,2),chest=(-10,8,3),neck=(-6,0,0),head=(-34,-8,-14),aL=(.52,.14,.36),kL=(0,6,-14),ra=2.2,rph=.1)),(.14,dict(hip=(0,-.050,-.050),hipR=(30,-14,-2),spine=(10,-4,0),chest=(12,-6,0),head=(4,24,14),aL=(.40,-.18,.44),kL=(22,34,12),rph=.25)),(.27,dict(hip=(0,-.036,-.02),hipR=(26,-11,0),chest=(9,-5,2),head=(-18,15,3),ra=1.2,rph=.5)),(.44,dict(ST,rph=1.))],.44)
def death():
    return track([(0,dict(ST,limp=0)),(.10,dict(hip=(.01,.030,-.090),hipR=(6,4,4),spine=(-6,4,2),chest=(-10,8,3),neck=(-6,0,0),head=(-32,-8,-12),aL=(.54,.20,.34),kL=(-2,4,-18),gR=.6,flR=.2,wR=(-.44,.34,.50),hR=(-10,0,0),ra=2.4,rph=.2,limp=0)),
     (.30,dict(hip=(0,.070,-.11),hipR=(-4,2,2),spine=(-8,0,0),chest=(-12,2,0),neck=(-8,0,0),head=(-24,6,4),gR=1,flR=0,flL=0,wR=(-.52,1.00,.30),hR=(-20,0,0),kR=(20,34,10),gL=.6,wL=(.52,1.04,.30),hL=(-20,0,0),kL=(20,34,10),ra=2.8,rph=.6,limp=0)),
     (.46,dict(hip=(0,-.060,.03),hipR=(38,-2,2),spine=(8,0,0),chest=(8,0,0),neck=(2,0,0),head=(-6,8,6),gL=1,flR=.5,flL=.5,wL=(.48,.44,.70),wR=(-.48,.40,.72),ra=1.4,limp=.35)),
     (.58,dict(hip=(0,-.215,.09),hipR=(74,-3,2),spine=(6,0,0),chest=(3,0,0),neck=(-4,0,0),head=(-16,14,6),flR=1,flL=1,wL=(.46,.055,.82),wR=(-.46,.055,.84),hL=(0,0,0),hR=(0,0,0),kL=(-4,-4,-8),kR=(-4,-4,-8),ra=.5,limp=.9)),
     (.66,dict(hip=(0,-.195,.10),hipR=(71,-3,2),head=(-24,16,8),ra=.3,limp=1.)),(.78,dict(hip=(0,-.190,.11),hipR=(77,-3,2),spine=(5,0,0),chest=(1,0,0),head=(-12,22,10),wL=(.50,.052,.86),wR=(-.50,.052,.80),ra=.1)),
     (1.0,dict(hip=(0,-.193,.11),hipR=(78,-3,2),head=(-20,26,12),kL=(-5,-7,-5),kR=(-5,-7,-5),ra=0.,rph=.8)),(1.6,dict(kL=(-4,-5,-4),kR=(-4,-5,-4),rph=.8))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.035,vmax=3.5)
    def post(G,T,q):
        a,ph,l=float(q.get('ra',0)),float(q.get('rph',0)),float(q.get('limp',0))
        for i in range(len(RT)):
            o=np.radians(RT[i][0]);ax=V(np.cos(o),0,-np.sin(o));yw=a*(1-l)*7*np.sin(2*np.pi*(ph+i*.37));up=a*(1-l)*3.2*(np.sin(2*np.pi*(ph+i*.61))+.6);G[f'rp{i}']=Ro.from_rotvec(V(0,1,0)*np.radians(yw)).as_matrix()@Ro.from_rotvec(-ax*np.radians(up)).as_matrix();T[f'rp{i}']=RP[f'rp{i}']+V(0,-.10*l,0)
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,30),('Attack',AT,1.,False,60),('Hit',HT,.44,False,30),('Death',death(),1.6,False,30)]
TONE=(.78,1.14,.72)
