# 사람 모양(앉은 주민·선 인형). 앞 = +x. 부드러운 덩어리로 만들고 옷마다 재질을 따로 준다.
from kit import *
SKIN=(.62,.47,.38)
def M(name,c,rough=.75,**k): return mat(name,color=c,rough=rough,noise=k.pop('noise',.35),nscale=k.pop('nscale',9),grime=k.pop('grime',.55),**k)
def head(at,skin,hair,style='bun',tilt=(0,0),smile=True,doll=False,hat=None,seed=0,big=1.12):
    """머리: at = 목 위 끝. tilt = (옆으로 꺾기, 돌리기)"""
    with group() as g:
        s=ell((.012,0,.125),(.088,.076,.108)).u(ell((.035,0,.068),(.055,.05,.052)),.03).u(cap((0,0,-.06),(0,0,.05),.036),.02).u(ell((.098,0,.105),(.014,.011,.016)),.012)
        for y in(-.076,.076): s=s.u(ell((.0,y,.115),(.018,.012,.024)),.01)
        solid(s,(-.12,-.11,-.09),(.14,.11,.25),.0075,skin,'head')
        if doll:
            bk=M('eyeB',(.012,.010,.010),.25,noise=0,grime=0)
            for y in(-.034,.034): lathe([(.0,0),(.016,.0),(.017,.006),(0,.008)],mat=bk,seg=14,name='button');o=bpy.context.scene.objects[-1];o.matrix_world=Matrix.Translation((.091,-y,.128))@Matrix.Rotation(math.radians(84),4,'Y')
            red=M('line',(.10,.02,.025),.7,noise=0,grime=0);tube([(.088,-.045,.076),(.097,-.02,.066),(.099,0,.063),(.097,.02,.066),(.088,.045,.076)],.0045,red,6,4)
            for k in range(-3,4):
                y=k*.0135;z=.0635+abs(k)*.0036;x=.099-abs(k)*.0026;tube([(x,y,z-.010),(x+.002,y,z+.010)],.0028,bk,5)
            tube([(.07,.055,.19),(.085,.045,.15),(.088,.052,.12)],.0022,bk,5,4)
        else:
            dk=M('eye',(.03,.022,.02),.35,noise=0,grime=0)
            for y in(-.031,.031): solid(ell((.092,y,.128),(.008,.0125,.0075)),(.07,y-.02,.11),(.11,y+.02,.145),.004,dk,'eye',0);tube([(.088,y-.018,.151),(.094,y,.156),(.088,y+.018,.151)],.0032,dk,5,3)
            if smile:
                red=M('lip',(.22,.05,.05),.6,noise=0,grime=0);tube([(.083,-.042,.080),(.095,-.02,.068),(.098,0,.065),(.095,.02,.068),(.083,.042,.080)],.0045,red,6,4)
                bk=M('st',(.02,.016,.016),.6,noise=0,grime=0)
                for k in(-2,-1,1,2): y=k*.018;z=.0665+abs(k)*.004;x=.0975-abs(k)*.0045;tube([(x,y,z-.009),(x+.002,y,z+.009)],.0024,bk,5)
        hm=M('hair%d'%seed,hair,.55,nscale=22,noise=.5)
        if style:
            h=ell((-.012,0,.142),(.104,.092,.112)).cut(rbox((.10,0,.055),(.075,.12,.105),.03),.02)
            if style in('bun','up'): h=h.u(ell((-.105,0,.185) if style=='up' else (-.115,0,.13),(.052,.05,.05)),.02)
            if style=='bob':
                h=h.u(ell((-.03,-.07,.07),(.07,.034,.095)),.03).u(ell((-.03,.07,.07),(.07,.034,.095)),.03).u(ell((-.075,0,.07),(.045,.075,.10)),.03)
            if style=='part': h=h.cut(rbox((.02,.02,.262),(.2,.006,.02),.004),.006)
            if style=='bald': h=h.cut(ell((.02,0,.25),(.12,.07,.09)),.02)
            solid(h,(-.2,-.13,-.06),(.13,.13,.28),.0085,hm,'hair',1)
        if hat=='maid':
            w=M('mw',(.42,.39,.35),.8,noise=.2);grid(lambda u,v:( -.005+.012*math.sin(u*44)*v-.02*v, math.cos(math.pi*u)*(.093+.004*v), .150+math.sin(math.pi*u)*(.095+.045*v)),60,5,w,.006,'cap')
    R=Matrix.Rotation(math.radians(tilt[1]),4,'Z')@Matrix.Rotation(math.radians(tilt[0]),4,'X')@Matrix.Rotation(math.radians(tilt[2] if len(tilt)>2 else 0),4,'Y')   # 셋째 값 = 앞으로 숙이기
    T=Matrix.Translation((at[0],-at[1],at[2]))@R@Matrix.Scale(big,4)
    for o in g.objs:o.matrix_world=T@o.matrix_world
    return g.objs
def shoes(x,y=.036,mat_=None,l=.12,z=0):
    m=mat_ or M('shoe',(.035,.025,.022),.3,noise=.1)
    for s in(-1,1): solid(cap((x,s*y,.030+z),(x+l*.72,s*y,.024+z),.032,.026).cut(rbox((x+.05,s*y,-.05+z),(.3,.2,.055),.001)),(x-.06,s*y-.05,z-.004),(x+l+.02,s*y+.05,z+.08),.006,m,'shoe',1)
def sit(kind='woman',cloth=(.34,.18,.19),trim=(.72,.68,.60),hair=(.06,.04,.03),style='bun',skin=SKIN,scale=1.0,seed=0,smile=True,shawl=None,hands='knee',tilt=(0,0),collar=True):
    """앉은 주민: 무릎 위에 손, 구두는 가지런히"""
    with group() as g:
        sk=M('skin%d'%seed,skin,.6,noise=.15,grime=.4);cm=M('cloth%d'%seed,cloth,.85,nscale=14,noise=.45);tm=M('trim%d'%seed,trim,.8,noise=.2);gold=mat('gold',color=(.80,.55,.18),rough=.35,metal=.75)
        rs=np.random.RandomState(seed)
        torso=cap((0,0,.55),(-.015,0,.84),.118,.118).u(ell((.012,0,.83),(.105,.145,.115)),.05).u(cap((-.01,-.125,.93),(-.01,.125,.93),.050),.05)
        if kind=='man': torso=torso.u(ell((.0,0,.56),(.145,.155,.10)),.05)
        # 팔
        el=.205;arm=None
        for s in(-1,1):
            if hands=='knee': E=(.055,s*el,.70);H=(.325,s*.088,.605)
            else: E=(.09,s*.215,.80);H=(.115,s*.060,1.085)       # 두 손가락으로 입꼬리를 민다
            up=cap((-.01,s*.158,.925),E,.050 if kind!='man' else .054,.038);lo_=cap(E,H,.038,.027)
            if kind!='man': up=up.u(ell((-.01,s*.168,.92),(.066,.056,.066)),.02)
            arm=(up.u(lo_,.015) if arm is None else arm.u(up,.0).u(lo_,.015))
            d=np.array(H)-np.array(E);d/=np.linalg.norm(d);h2=np.array(H)+d*.045
            hf=ell(tuple(h2),(.042,.030,.018)) if hands=='knee' else cap(tuple(np.array(H)),tuple(np.array(H)+np.array((0,-s*.012,.05))),.022,.011)
            solid(hf,h2-.08,h2+.08,.007,sk,'hand',1)
        body=torso.u(arm,.02)
        solid(body,(-.22,-.30,.42),(.42,.30,1.02),.010,cm,'body')
        if kind=='man':
            leg=None;tr=M('trou%d'%seed,tuple(c*.55 for c in cloth),.85,noise=.3)
            for s in(-1,1):
                q=cap((.02,s*.078,.525),(.405,s*.070,.520),.080,.064).u(cap((.405,s*.070,.51),(.415,s*.050,.07),.062,.048),.02);leg=q if leg is None else leg.u(q,.0)
            solid(leg,(-.12,-.2,.02),(.54,.2,.64),.010,tr,'legs');shoes(.40,.046)
        else:
            th=None
            for s in(-1,1):
                q=cap((.0,s*.062,.53),(.395,s*.066,.53),.098,.086);th=q if th is None else th.u(q,.05)
            drop=cone(.055,.57,.115,.205,cx=.37,sx=1.0,sy=1.05,wave=.020,n=7,seed=seed).fn
            fl=F(lambda p:drop(np.stack([p[:,0],p[:,1],.625-p[:,2]],1)))   # 아래가 넓게
            skirt=th.u(fl,.05).u(cone(.10,.52,.17,.19,cx=.08,wave=.012,n=6,seed=seed+3),.06)
            solid(skirt,(-.24,-.30,.05),(.66,.30,.68),.011,cm,'skirt');shoes(.50,.038,l=.10)
            grid(lambda u,v:(.37+(.212+.004*math.sin(u*50))*math.cos(u*6.2832),(.222+.004*math.sin(u*50))*math.sin(u*6.2832),.052+.03*v),80,3,tm,.006,'hem',True)
        # 금실 자수 옷깃
        if collar:
            grid(lambda u,v:((.052+.040*v)*math.cos(u*6.2832)-.004,(.056+.052*v)*math.sin(u*6.2832),.992-.030*v),40,3,tm,.008,'collar',True)
            tube([((.088)*math.cos(a)-.004,(.104)*math.sin(a),.9655) for a in np.linspace(0,6.2832,41)],.0055,gold,6)
            box(.008,.050,.024,(.098,0,.918),gold,.002)
        if shawl and False:
            sm=M('shawl%d'%seed,shawl,.95,nscale=20,noise=.5);a=cone(.70,.99,.215,.075,sx=.80,sy=1.0,wave=.018,n=8,curve=.75,seed=seed+9);solid(a.cut(cone(.60,.985,.190,.055,sx=.80,sy=1.0,curve=.75)),(-.28,-.32,.68),(.28,.32,1.0),.0095,sm,'shawl')
        head((-.005,0,1.005),sk,hair,style,tilt,smile,seed=seed)
    if scale!=1: move(g.objs,(0,0,0),0,scale)
    return g.objs
def patch(field,region,t=.007):
    """몸 표면을 따라 얇게 덮는 천 조각: region(p) < 0 인 자리만"""
    return F(lambda p:np.maximum(field(p)-t,region(p)))
def stand_doll(kind='maid',seed=0,tilt=(24,0),dress=(.040,.036,.044),skin=(.50,.455,.41)):
    """벽가의 시종 인형: 도자기 얼굴, 단추 눈, 꿰맨 웃음. 앞 = +x"""
    with group() as g:
        sk=mat('porc%d'%seed,color=skin,rough=.28,noise=.18,nscale=5,grime=.6);dm=M('dress%d'%seed,dress,.8,noise=.3);w=M('apron%d'%seed,(.40,.37,.33),.85,nscale=5,noise=.28);bk=M('bk%d'%seed,(.02,.017,.018),.5,noise=0)
        t=cap((0,0,.98),(0,0,1.22),.088,.105).u(ell((.012,0,1.21),(.095,.128,.10)),.04).u(cap((-.005,-.115,1.315),(-.005,.115,1.315),.045),.045)
        arm=None
        for s in(-1,1):
            E=(.02,s*.205,1.06);H=(.135,s*.030,.955);q=cap((0,s*.150,1.31),E,.046,.034).u(cap(E,H,.034,.024),.012)
            if kind=='maid': q=q.u(ell((0,s*.158,1.305),(.062,.054,.064)),.02)
            arm=q if arm is None else arm.u(q,0);solid(ell((.155,s*.018,.948),(.032,.024,.022)),(.10,s*.018-.05,.90),(.21,s*.018+.05,1.0),.006,sk,'hand',1)
            lathe([(.030,0),(.033,.004),(.033,.016),(.030,.02)],(H[0]-.02,H[1]+s*.012,H[2]+.012),w,12)
        solid(t.u(arm,.015),(-.2,-.30,.88),(.26,.30,1.42),.010,dm,'body')
        if kind=='maid':
            sf=cone(.055,1.0,.10,.30,wave=.030,n=9,seed=seed,curve=.75).fn;sk_=F(lambda p:sf(np.stack([p[:,0],p[:,1],1.055-p[:,2]],1)));solid(sk_,(-.38,-.38,.05),(.38,.38,1.01),.012,dm,'skirt')
            def ap(u,v):
                a=(u-.5)*2.1;z=1.0-v*.80;R=.112+.198*((1.0-z)/.945)**.75+.016+.010*math.sin(9*a+1)*v;return(R*math.cos(a),R*math.sin(a),z)
            grid(ap,40,18,w,.006,'apron');solid(patch(t,lambda p:np.maximum(np.maximum(np.abs(p[:,1])-.080,p[:,2]-1.27),np.maximum(.985-p[:,2],-p[:,0])),.007),(0,-.12,.97),(.2,.12,1.30),.007,w,'bib',1)
            tube([(.116*math.cos(a),.118*math.sin(a),1.0) for a in np.linspace(0,6.2832,33)],.014,w,6);shoes(.17,.05,bk,.11)
        else:
            leg=None
            for s in(-1,1): q=cap((0,s*.062,.96),(.0,s*.052,.06),.072,.050);leg=q if leg is None else leg.u(q,0)
            solid(leg.u(ell((0,0,.95),(.10,.125,.09)),.04),(-.16,-.2,.02),(.16,.2,1.06),.010,bk,'legs');shoes(-.02,.054,bk,.14)
            # 셔츠 앞섶(조끼 사이 V) + 나비넥타이: 몸통 겉면을 따라 덮는다
            solid(patch(t,lambda p:np.maximum(np.maximum(np.abs(p[:,1])-(.012+.062*np.clip((p[:,2]-1.03)/.26,0,1)),1.03-p[:,2]),-p[:,0]),.007),(0,-.12,1.02),(.2,.12,1.34),.006,w,'shirt',1)
            solid(ell((.105,-.024,1.305),(.016,.024,.016)).u(ell((.105,.024,1.305),(.016,.024,.016)),.0),(.06,-.07,1.27),(.15,.07,1.34),.005,bk,'bow',0)
            for s in(-1,1): solid(cap((-.055,s*.05,1.0),(-.10,s*.055,.52),.045,.025),(-.2,s*.05-.09,.48),(.05,s*.05+.09,1.06),.010,dm,'tail',1)
        # 이음매 고리(관절)
        tube([(.040*math.cos(a),.040*math.sin(a),1.375) for a in np.linspace(0,6.2832,20)],.006,bk,5)
        head((0,0,1.385),sk,(.05,.035,.03),'up' if kind=='maid' else 'part',tilt,doll=True,hat='maid' if kind=='maid' else None,seed=seed)
    return g.objs
