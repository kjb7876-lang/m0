# memory gunner: body, tech suit, plates and a long white hooded coat, modelled over the CC0 male base mesh (same start as persona_model.py)
# blender -b -P gunner_model.py   ->  /tmp/w/h/gunner2/parts.npz (game axes, one label per face)
PM=open('/tmp/w/h/persona_model.py').read();PC=open('/tmp/w/h/persona_cape.py').read();PH=open('/tmp/w/h/persona_head.py').read()
def part_(t,a,b):i=t.index(a);return t[i:t.index(b,i+5)]
exec(PM[:PM.index('# ---------- hands')])
exec(part_(PM,'# ---------- hands','for s,k in((1,\'L\'),(-1,\'R\')):                                                            # flared'))
for o in [o for o in parts if o.name.startswith('glove')]:
    s_=1 if co(o)[:,0].mean()>0 else -1;W0,E0=np.array([wr[0]*s_,wr[1],wr[2]]),np.array([el[0]*s_,el[1],el[2]]);d0=(W0-E0)/np.linalg.norm(W0-E0);cut(o,lambda c:(c-W0)@d0>-.040)
exec(part_(PM,'# ---------- turtleneck','# ---------- trousers'))
bpy.data.objects.remove(parts.pop()) if parts[-1].name.startswith('collar') else None;cut(tu,lambda c:(c[:,2]>.938)&(c[:,2]<1.354));tu['mat']='SUIT';c=co(tu);N=nor(tu);c-=N*(.0050*ss(1.300,1.322,c[:,2])*ss(.120,.100,np.hypot(c[:,0],c[:,1])))[:,None];r_=np.hypot(c[:,0],c[:,1]+.002);lim=np.interp(c[:,2],[1.338,1.346,1.356,1.370,1.40],[.090,.0665,.0600,.0572,.0555]);k_=(c[:,2]>1.338)&(r_<.086)&(r_>lim);c[k_,0]*=(lim/r_)[k_];c[k_,1]=(c[k_,1]+.002)*(lim/r_)[k_]-.002;setco(tu,c)
# turtleneck and collar plate: one lathe around the neck that rides over the chest in front and ends in a lipped hem
def neckplate(nu=96):
    tv_,tw_=join_np([tu]);b_=BVHTree.FromPolygons([V(p) for p in tv_],tw_);T_=np.linspace(-math.pi,math.pi,nu,endpoint=False);aa=np.abs(T_);hem=np.interp(np.degrees(aa),[0,3.75,12,24,44,60,75,180],[1.2875,1.2915,1.3110,1.3160,1.3225,1.336,1.344,1.346])
    zt_=1.384-.008*np.cos(T_)*(np.cos(T_)>0);rt=lambda z:np.interp(z,[1.300,1.322,1.334,1.344,1.356,1.370,1.40],[.104,.090,.078,.0705,.0650,.0622,.0605]);n1=13;R=np.zeros((n1,nu));Zz=np.zeros((n1,nu))
    for j in range(n1):
        z=zt_*(1-j/(n1-1))+hem*(j/(n1-1));Zz[j]=z
        for i in range(nu):
            dv=V((math.sin(T_[i]),-math.cos(T_[i]),0));h=b_.ray_cast(V((0,-.002,z[i]))+dv*.30,-dv,.30);r=.30-h[3] if h[0] is not None else 0;R[j,i]=max(float(rt(z[i])),r+.0030 if r<.150 and aa[i]<D(56) and z[i]<1.345 else 0)
    Q=R.copy()
    for _ in range(3):Q=np.maximum(blur(blur(np.concatenate([Q[:,-4:],Q,Q[:,:4]],1).T,1).T,1)[:,4:-4],R)
    vs=[]
    for zz,rr in((1.3850,.004),(1.3845,.045),(1.3825,.0528),(1.397,.0538),(1.4035,.0566),(1.4025,.0592),(1.3975,.0606)):vs+=[(math.sin(t)*rr,-.008+ .008*(0 if rr>.02 else 1)-math.cos(t)*rr*.965,zz-.009*max(0,math.cos(t))**2) for t in T_]
    for j in range(n1):cy=-.008+.006*j/(n1-1);vs+=[(math.sin(T_[i])*Q[j,i],(-.002 if j>3 else -.008+.002*j)-math.cos(T_[i])*Q[j,i]*(1 if j>3 else .965+.0117*j),Zz[j,i]) for i in range(nu)]
    vs+=[(math.sin(T_[i])*(Q[-1,i]-.0035),-.002-math.cos(T_[i])*(Q[-1,i]-.0035),Zz[-1,i]-.0008) for i in range(nu)]
    o=mk('collar',vs,grid(nu,7+n1+1,True),'SUIT');bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();q=co(o);m_=nor(o);k_=(q[:,2]<1.38)&(np.hypot(q[:,0],q[:,1])>.058)
    if (m_[k_][:,:2]*q[k_][:,:2]).sum()<0:o.data.flip_normals()
    parts.append(o)
# trousers: closer and smoother than cloth, a few pulls behind the knee
def pg(c,N):return .0065+.004*ss(.36,.46,c[:,2])*ss(.62,.50,c[:,2])
tr=sub('trousers',(Z>.24)&(Z<1.0)&~arm,'PANTS',pg,vox=.0075,smooth=9);c=co(tr);N=nor(tr);z=c[:,2];sg=np.sign(c[:,0]);ang=np.arctan2(c[:,1],c[:,0]-sg*.10)
fo=np.sin(z*92+2.0*np.sin(ang*2+sg)+3*vn(c*9))*np.exp(-((z-.62)/.05)**2)*.0030+np.sin(ang*3+z*34+3*vn(c*7))*.0024*np.exp(-((z-.80)/.06)**2)+.0020*fbm(c*np.array([14,14,8]))
c=c+N*fo[:,None];setco(tr,c);cut(tr,lambda c:(c[:,2]>.22)&(c[:,2]<.965));mod(tr,'DECIMATE',ratio=.15);parts.append(tr)
exec(PC[:PC.index('# ---------- cape:')]);neckplate()                                                            # shell, tidy_, body colliders, rag, sheet, hang_, over
# ---------- boots: base foot, plain shaft, padded top, two shaft straps and an instep strap with plates, thick two-part sole
RAY={}
for s,k in((1,'L'),(-1,'R')):
    m=(X*s>0)&(Z<.40)&~arm;o=sub('boot'+k,m,'BOOTS',lambda c,N:.0085+.0025*ss(.10,.2,c[:,2]),vox=.0065,smooth=7);c=co(o);N=nor(o)
    toe=ss(-.05,-.12,c[:,1])*(c[:,2]<.09);c[:,2]+=toe*.014*ss(.015,.05,c[:,2]);z=c[:,2]
    cr=np.sin((z-.085+.25*(c[:,1]+.02))*140)*np.exp(-((z-.125)/.04)**2)*.0026;c+=N*cr[:,None];c+=N*(.0014*fbm(c*np.array([26,26,40]))*ss(.03,.08,z))[:,None]
    c[:,2]=np.maximum(c[:,2],.026);setco(o,c);cut(o,lambda c:c[:,2]<.300);mod(o,'DECIMATE',ratio=.20);parts.append(o)
    bot=c[(c[:,2]<.060)];y0_,y1_=bot[:,1].max(),bot[:,1].min();tt=np.linspace(0,1,29);xs_=[]
    for t_ in tt:
        y_=y0_+(y1_-y0_)*np.clip(t_,.05,.95);q=bot[np.abs(bot[:,1]-y_)<.012];xs_.append((q[:,0].min(),q[:,0].max()))
    xs_=blur(np.array(xs_),3);w_=np.where(tt>.74,np.sqrt(np.clip(1-((tt-.74)/.26)**2.5,0,1)),1.)*np.where(tt<.15,np.sqrt(np.clip(1-((.15-tt)/.15)**2.3,0,1)),1.);xc=xs_.mean(1);xc=np.interp(tt,[0,.2,.7,1],[xc[4:7].mean(),xc[4:7].mean(),xc[18:23].mean(),xc[18:23].mean()+.004*(-s)])
    lo=xc-(xc-xs_[:,0]+.0015)*w_;hi=xc+(xs_[:,1]-xc+.0015)*w_;yy_=y0_+.0045+(y1_-.0045-y0_-.0045)*tt;P_=np.r_[np.c_[lo,yy_],np.c_[hi,yy_][::-1][1:-1]];L_c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[P_,P_[:1]],axis=0),axis=1))];g_=np.linspace(0,L_c[-1],49)[:-1];R=np.stack([np.interp(g_,L_c,np.r_[P_[:,a_],P_[:1,a_]]) for a_ in(0,1)],1)
    for _ in range(2):R=(np.roll(R,1,0)+2*R+np.roll(R,-1,0))/4
    ctr=np.r_[R.mean(0),0];tg_=np.roll(R,-1,0)-np.roll(R,1,0);nn_=np.c_[tg_[:,1],-tg_[:,0]];nn_/=np.linalg.norm(nn_,axis=1)[:,None];nn_*=np.sign((nn_*(R-ctr[:2])).sum());vs=[]
    for zz,e in((.040,-.0035),(.0375,.0010),(.0235,.0022),(.0215,-.0002),(.0195,.0026),(.0045,.0022),(0.,-.0030)):vs+=[(p[0]+e*m[0],p[1]+e*m[1],zz) for p,m in zip(R,nn_)]
    f=grid(48,7,True);vs+=[(ctr[0],ctr[1],0.),(ctr[0],ctr[1],.040)];f+=[(6*48+i,6*48+(i+1)%48,len(vs)-2) for i in range(48)]+[((i+1)%48,i,len(vs)-1) for i in range(48)];f=[tuple(reversed(q)) for q in f]
    # arch: the sole lifts between heel and ball
    vs=[(p[0],p[1],p[2]+(.008*math.exp(-((p[1]-.004)/.018)**2) if p[2]<.019 else 0)) for p in vs];parts.append(mk('sole'+k,vs,f,'SOLE'))
    cb=BVHTree.FromPolygons([V(p) for p in co(o)],[tuple(p.vertices) for p in o.data.polygons])
    def rr(c0,dv,lo=.05,hi=.12,cb=cb):
        h=cb.ray_cast(V(c0)+V(dv)*hi,-V(dv),hi);return (hi-h[3]) if h[0] is not None else lo
    ax=[(s*.1010,.002,.246),(s*.0995,-.002,.285),(s*.0985,-.004,.318)]
    parts.append(limb(ax,.06,45,12,'BOOTS','bcuff'+k,lambda c0,dv,t_,u,S:rr(np.array([c0[0],c0[1],min(c0[2],.286)]),dv)+float(np.interp(u,[0,.04,.14,.5,.82,.915,1],[.001,.0060,.0095,.0085,.0100,.0075,-.020]))))
    for nm,z0,h,xx,y0,til in(('sa',.268,.022,.1003,.0,.0),('sc',.188,.022,.1055,.006,.0),('sb',.108,.026,.113,-.008,.34)):
        st=limb([(s*xx,y0+til*(-h/2),z0-h/2),(s*xx,y0+til*(h/2),z0+h/2)],.05,41,9,'STRAP',nm+k,lambda c0,dv,t_,u,S:max(rr(np.array([c0[0],c0[1],z]),dv) for z in(z0-h*.45,z0,z0+h*.45))+(.0135 if nm=='sa' else .0045)-(.020 if u<.01 or u>.99 else .0012 if u<.2 or u>.8 else 0));parts.append(st)
        a_=D(50)*s;R_=rr(np.array([s*xx,y0,z0]),np.array([math.sin(a_),-math.cos(a_),0]))+(.0165 if nm=='sa' else .008);parts.append(box('bk',(s*xx+math.sin(a_)*R_,y0-math.cos(a_)*R_,z0),(.026,.007,h+.006),'TECH',rot=a_,bev=.0025))
# ---------- armour plates on the legs: rigid, bevelled, wrapped on a cone that never cuts the cloth
lc,lf=join_np([o for o in parts if o.name.split('.')[0] in('trousers','bootL','bootR','bcuffL','bcuffR')]);LB={s:BVHTree.FromPolygons([V(p) for p in lc],[f for f in lf if all(lc[i][0]*s>.002 for i in f)]) for s in(1,-1)}
def leg_ax(s,z):return np.array([s*np.interp(z,[.08,.45,.84],[.110,.099,.096]),np.interp(z,[.08,.45,.84],[.008,-.004,-.008]),z])
def plate(name,s,a0,z0,z1,hw,mat,h=.012,lift=.003,nu=9,nv=11,edge=.16,tilt=0.,peak=0.,curve=0.,sh=None,rows=None,deep=.006):
    """hw(v): half width in metres; the outer face has a flat top, a bevel all round and closes at the back"""
    sg_=s;A_=D(a0)
    def rad(z,a):
        c0=leg_ax(s,z);dv=V((sg_*math.sin(a),-math.cos(a),0));hh=LB[s].ray_cast(V(c0)+dv*.16,-dv,.16);return .16-hh[3] if hh[0] is not None else .07
    vv=np.linspace(0,1,nv);R=np.array([max(rad(z0+(z1-z0)*v,A_+((sh(v) if sh else 0)+q*hw(v))/.078) for q in(-.95,-.65,-.35,0,.35,.65,.95)) for v in vv]);v0=np.polyfit(vv,R,1);Rf=np.polyval(v0,vv);Rf+=np.maximum(R-Rf,0).max()
    def pt(u,v,o_):
        z=z0+(z1-z0)*v;w=hw(v);a=A_+(u*w+tilt*(v-.5)+(sh(v) if sh else 0))/.078;r=np.interp(v,vv,Rf)+o_+peak*(1-abs(u))*math.sin(math.pi*v)-curve*abs(u)**2;c0=leg_ax(s,z);return (c0[0]+sg_*math.sin(a)*r,c0[1]-math.cos(a)*r,z)
    us=np.r_[-1,-1+edge*.9,np.linspace(-1+edge*1.6,1-edge*1.6,nu-4),1-edge*.9,1];vs_=np.r_[0,edge*.35,np.linspace(edge*.7,1-edge*.7,nv-4),1-edge*.35,1] if rows is None else np.array(rows);nv=len(vs_);vv=np.linspace(0,1,nv);Rf=np.interp(vv,np.linspace(0,1,len(Rf)),Rf);P=[]
    for j,v in enumerate(vs_):
        for i,u in enumerate(us):
            e=min(i,nu-1-i,j,nv-1-j);P.append(pt(u,v,lift+h*(0 if e==0 else .80 if e==1 else 1.)))
    f=grid(nu,nv);n0=len(P);B_=[(j*nu,(j+1)*nu) for j in range(nv-1)]
    ring_=[i for i in range(nu)]+[j*nu+nu-1 for j in range(1,nv)]+[(nv-1)*nu+i for i in range(nu-2,-1,-1)]+[j*nu for j in range(nv-2,0,-1)]
    for q in ring_:v=vs_[q//nu];u=us[q%nu];P.append(pt(u*.97,.5+(v-.5)*.985,lift-deep))
    m_=len(ring_);f+=[(ring_[(i+1)%m_],ring_[i],n0+i,n0+(i+1)%m_) for i in range(m_)];o=mk(name,P,f,mat);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    q=co(o);n_=nor(o);cc=q[nu*(nv//2)+nu//2]-leg_ax(s,q[nu*(nv//2)+nu//2][2])
    if n_[nu*(nv//2)+nu//2]@cc<0:o.data.flip_normals()
    parts.append(o);return o
W=lambda *p:(lambda v:float(np.interp(v,[a for a,_ in p],[b for _,b in p])))
for s,k in((1,'L'),(-1,'R')):
    m1=lambda *p:(lambda v:float(np.interp(v,[a for a,_ in p],[b for _,b in p]))*.001361)                          # degrees on the thigh to metres along it
    plate('thp'+k,s,0,.560,.800,m1((0,8),(.14,35),(.714,51),(1,27)),'TECH',h=.013,nu=13,edge=.10,sh=m1((0,56),(.14,40),(.714,33),(1,45)),rows=[0,.05,.11,.14,.22,.36,.50,.62,.714,.80,.90,.96,1],deep=.034)          # thigh plate: a blade with its point to the inside
    plate('thl'+k,s,-2,.607,.722,W((0,.0050),(1,.0050)),'TEAL',h=.004,lift=.0165,nu=5,nv=9,tilt=-.019,edge=.3)
    plate('knp'+k,s,6,.392,.545,W((0,.030),(.22,.052),(.78,.052),(1,.032)),'TECH',h=.020,peak=.012)                      # knee
    # no inset plate on the knee: its skirt sank into the cap and baked a ragged black hole; the groove is painted
    # the cloth under the knee cap is sunk: a bent knee pushed the trousers out through the cap as a black hole
    tr_=[o for o in parts if o.name.split('.')[0]=='trousers'][0]
    for v_ in tr_.data.vertices:
        z_=v_.co.z
        if v_.co.x*s<.002 or not .385<z_<.552:continue
        c_=leg_ax(s,z_);dx_,dy_=v_.co.x-c_[0],v_.co.y-c_[1];q_=(z_-.392)/.153;w_=float(np.interp(q_,[0,.22,.78,1],[.030,.052,.052,.032]))
        u_=abs((math.atan2(s*dx_,-dy_)-D(6))*.078/w_);st_=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-e0)/(e1-e0))))
        k_=.020*st_(1.20,.80,u_)*st_(.02,.20,q_)*st_(.98,.80,q_);r_=math.hypot(dx_,dy_)
        if k_>0 and r_>.02:v_.co.x-=dx_/r_*k_;v_.co.y-=dy_/r_*k_
    plate('shp'+k,s,6,.318,.405,W((0,.034),(.3,.047),(1,.044)),'TECH',h=.013,peak=.006)
    for nm,z0,h in(('ksa',.532,.020),('ksb',.402,.018),('ths',.695,.026)):                                                 # straps that hold them
        parts.append(limb([tuple(leg_ax(s,z0-h/2)),tuple(leg_ax(s,z0+h/2))],.07,45,9,'STRAP',nm+k,lambda c0,dv,t_,u,S:max((lambda hh:(.16-hh[3]) if hh[0] is not None else .06)(LB[s].ray_cast(V((c0[0],c0[1],z))+V(dv)*.16,-V(dv),.16)) for z in(z0-h*.5,z0,z0+h*.5))+.0045-(.020 if u<.01 or u>.99 else .0012 if u<.2 or u>.8 else 0)))
# ---------- belt with a clip, the light down the chest
i0=PM.index('# ---------- belt, cross straps');i1=PM.index('belt,BR=bandring',i0);exec(PM[i0:i1])
belt,BR=bandring(.955,.040,.003,'STRAP','belt');parts.append(belt);yb=-BR[0]-.012
parts.append(box('buckle',(0,yb,.955),(.072,.012,.043),'TECH',bev=.003))
tv,tw=join_np([tu]);fb=BVHTree.FromPolygons([V(p) for p in tv],tw)
def onf(b_,x,z,dflt=-.1):h=b_.ray_cast(V((x,-.45,z)),V((0,1,0)),.9);return h[0].y if h[0] is not None else dflt
def fstrip(name,pts,w,mat,out,h,b_=fb):
    """a raised strip that follows the front of the body along points (x,z)"""
    p=np.array(pts,float);L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=max(6,int(L_[-1]/.016));q=np.stack([np.interp(np.linspace(0,L_[-1],n),L_,p[:,i]) for i in(0,1)],1);T=np.gradient(q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];S_=np.c_[-T[:,1],T[:,0]];Y=np.array([onf(b_,*a) for a in q])
    for _ in range(4):Y[1:-1]=(Y[:-2]+2*Y[1:-1]+Y[2:])/4
    vs=[]
    for a_,b2 in((-.5,-.002),(-.5,.6),(-.30,1.),(.30,1.),(.5,.6),(.5,-.002)):vs+=[(x+S_[i,0]*a_*w,Y[i]-out-h*b2,z+S_[i,1]*a_*w) for i,(x,z) in enumerate(q)]
    o=mk(name,vs,grid(n,6),mat);k_=np.array([g.normal[:] for g in o.data.polygons]).mean(0)
    if k_[1]>0:o.data.flip_normals()
    parts.append(o);return o
fstrip('light',[(0,.985),(0,1.15),(0,1.291)],.0095,'TEAL',.0035,.0050)
for s in(1,-1):fstrip('rail'+('L' if s>0 else 'R'),[(s*.012,.982),(s*.012,1.15),(s*.012,1.291)],.0085,'TECH',.0020,.0050)
# ---------- coat, upper half: one skin over torso and arms so shoulder and sleeve have no seam
OP=lambda z:np.interp(z,[.93,1.0,1.06,1.13,1.22,1.31,1.365,1.40],[.112,.104,.0955,.0850,.0735,.066,.070,.078])
def cg(c,N):
    q=np.c_[np.abs(c[:,0]),c[:,1:]];d1,t1=seg(q,sh,el);d2,t2=seg(q,el,wr);a_=np.minimum(d1,d2)<.066;return np.where(a_,.0145+.0045*np.where(d1<d2,0,t2)+.002*np.exp(-((t1-.05)/.25)**2),.0155+.006*ss(1.12,.97,c[:,2]))
cm=~hand&((Z>.92)|arm)&(Z<1.41)&~((Z<.93)&arm&(AX<.25));cu_=sub('coat',cm,'COAT',cg,vox=.0075,smooth=9);c=co(cu_);N=nor(cu_);z=c[:,2]
q=np.c_[np.abs(c[:,0]),c[:,1:]];d1,t1=seg(q,sh,el);d2,t2=seg(q,el,wr);on=np.minimum(d1,d2)<.075;L_=np.where(d1<d2,t1*.28,.28+t2*.22);da_=np.where(d1<d2,0,1)
arq=np.arctan2(c[:,1]-.02,q[:,0]-.28+.35*(1.08-z))
fo=on*(np.sin(L_*112+1.9*np.sin(arq)+4.6*vn(c*10))*.0036*np.exp(-((L_-.275)/.075)**2)+np.sin(L_*100+2.6*np.sin(arq+1)+4.4*vn(c*9))*.0024*np.exp(-((L_-.44)/.06)**2)+np.sin(L_*90+2.5*vn(c*8)+2*np.sin(arq))*.0024*np.exp(-((L_-.10)/.06)**2)+.0018*fbm(c*11))+(~on)*(np.sin(z*60+q[:,0]*42+3.0*vn(c*7))*.0024*np.exp(-((z-1.10)/.09)**2)+.0016*fbm(c*9))
c=c+N*fo[:,None];setco(cu_,c)
dw=(wr-el)/np.linalg.norm(wr-el);neckc=np.array([0,.004])
# the sleeve runs into the cuff as a clean round tube
q=np.c_[np.abs(c[:,0]),c[:,1:]];al_=(q-wr)@dw;k_=(seg(q,el,wr)[0]<.085)&(q[:,0]>.20)&(al_>-.12);ax_=wr+al_[:,None]*dw;rv=q-ax_;rl=np.linalg.norm(rv,axis=1);w_=ss(-.115,-.040,al_)*k_;rn=rl+(.0432-rl)*w_;q=ax_+rv*(rn/(rl+1e-9))[:,None];c=np.where(k_[:,None],np.c_[q[:,0]*np.sign(c[:,0]),q[:,1:]],c);setco(cu_,c)
def keepc(c):
    q=np.c_[np.abs(c[:,0]),c[:,1:]];along=(q-wr)@dw;isarm=(seg(q,el,wr)[0]<.075)&(q[:,0]>.22)
    front=(c[:,1]<.0)&(np.abs(c[:,0])<OP(c[:,2]))&(c[:,2]>.90);nk=np.where(c[:,1]<.030,(c[:,2]>1.285)&(np.hypot(c[:,0],c[:,1]-.004)<.121),(c[:,2]>1.362)&(np.hypot(c[:,0],c[:,1]-.004)<.066))|(c[:,2]>1.378)
    return ~front&~nk&((c[:,2]>.965)|(q[:,0]>.19)&(along<-.004))
cut(cu_,keepc)
# lining: a flipped copy of the strip that shows through the open front
lin=cu_.copy();lin.data=cu_.data.copy();bpy.context.collection.objects.link(lin);lin.name='linc'
# clean front edge: border corners slide onto the cut line
bm=bmesh.new();bm.from_mesh(cu_.data);bd={v.index for e in bm.edges if e.is_boundary for v in e.verts};bm.free();c=co(cu_);ub=BVHTree.FromPolygons([V(p) for p in c],[tuple(p.vertices) for p in cu_.data.polygons])
for i in bd:
    if c[i,1]<-.02 and abs(c[i,0])<.13 and .97<c[i,2]<1.345:c[i,0]=math.copysign(float(OP(c[i,2])),c[i,0])
setco(cu_,c);setco(lin,c);cut(lin,lambda c:(c[:,1]<.030)&(np.abs(c[:,0])<OP(c[:,2])+.080)&(c[:,2]<1.318)&(~((c[:,1]<-.02)&(np.abs(c[:,0])<OP(c[:,2])+.0015))));q=co(lin);setco(lin,q-nor(lin)*.0040);mod(lin,'DECIMATE',ratio=.12);lin.data.flip_normals();lin['mat']='CLIN';parts.append(lin)
mod(cu_,'DECIMATE',ratio=.17);parts.append(cu_)
cj_=cu_.copy();cj_.data=cu_.data.copy();bpy.context.collection.objects.link(cj_);cj_.name='cj_whole'      # the jacket with its lower rim still on: the skirt's top is measured on it
cc_,cf_=join_np([cu_]);cbv=BVHTree.FromPolygons([V(p) for p in cc_],cf_)
cot_=sub('coat_t',(Z>.90)&(Z<1.41)&~arm,'x',lambda c,N:.0185+.006*ss(1.12,.97,c[:,2]),vox=.009,smooth=8)
ctp_,ctf_=join_np([cot_]);ctb=BVHTree.FromPolygons([V(q) for q in ctp_],ctf_)
def top_(x_,y_):
    b=-9
    for B_ in(ctb,cbv):
        h_=B_.ray_cast(V((x_,y_,1.5)),V((0,0,-1)),.5)
        if h_[0] is not None:b=max(b,h_[0].z)
    return b
# inside of the upper half: only the strip behind the opening can ever be seen
for s,k in((1,'L'),(-1,'R')):
    parts.append(limb([Mx(s,wr-dw*.046),Mx(s,wr-dw*.020),Mx(s,wr+dw*.006)],.05,37,12,'COAT','slv'+k,lambda c0,dv,t_,u,S:float(np.interp(u,[0,.05,.16,.5,.88,.97,1.],[.0400,.0452,.0480,.0488,.0490,.0462,.0190]))+.0009*math.sin(t_*3+1)))
    # turned lapel: broad on the chest, a notch at the collar bone, and above it the collar turns down around the neck
    nu_,nv_,ne_=11,46,12;P=[];us_=np.r_[0,np.linspace(0,1,nu_-1)]
    for j in range(nv_):
        v=j/(nv_-1);z=1.352-.342*v;xi=float(OP(z))-.009;w=float(np.interp(v,[0,.05,.090,.114,.16,.30,.55,.85,1],[.056,.060,.061,.089,.089,.074,.054,.034,.029]))
        for i in range(nu_):
            u=us_[i];x=xi+w*u;zz=z+u*u*(.014*ss(.02,.12,v)*ss(.34,.14,v));y=onf(ctb,x,min(zz,1.372),None);P.append((x,y if y is not None else np.nan,zz,u,v))
    P=np.array(P,float).reshape(nv_,nu_,5)
    for i in range(nu_):
        g_=~np.isnan(P[:,i,1]);P[:,i,1]=np.interp(np.arange(nv_),np.flatnonzero(g_),P[g_,i,1])
    P[:,:2,1]=P[:,2:3,1];Y=P[:,:,1]
    for _ in range(3):Y=blur(blur(Y,2).T,1).T
    Y=np.minimum(Y,P[:,:,1]);Y=Y-.0080-.0055*np.sin(np.pi*P[:,:,3])*ss(1.0,.3,P[:,:,4])-.0025*P[:,:,3];Y[:,0]+=.013+.016*ss(.88,.98,P[:,0,4]);P[:,0,0]+=.0015;C_=np.stack([P[:,:,0],Y,P[:,:,2]],2)
    # around the neck: each row is a spoke that comes over the top of the collar and falls outward on the shoulder
    K_=np.zeros((ne_,nu_,3));r0_=C_[0]
    for j in range(ne_):
        q_=(j+1)/ne_;a_=D(44)+D(96)*q_;ri=.0800;ro=.0800+.052-.040*q_**1.5
        for i in range(nu_):
            u=us_[i];r_=ri+(ro-ri)*u;x_,y_=math.sin(a_)*r_,.004-math.cos(a_)*r_;zi=1.384+.010*q_;zo=top_(math.sin(a_)*ro,.004-math.cos(a_)*ro)+.012;z_=zi+(zo-zi)*u**1.25+.010*math.sin(math.pi*min(1,u*1.15))*(1-u)-(0.016 if i==0 else 0);K_[j,i]=(x_,y_,max(z_,top_(x_,y_)+.010) if u>.3 else z_)
    for j in range(ne_):                                                                             # eased out of the first chest row
        t_=ss(-.10,.60,(j+1)/ne_);K_[j]=r0_+(K_[j]-r0_)*t_ if t_<1 else K_[j]
    C_=np.concatenate([K_[::-1],C_]);
    for _ in range(3):
        M_=C_.copy();M_[1:-1]=(C_[:-2]+2*C_[1:-1]+C_[2:])/4;C_[6:ne_+4]=M_[6:ne_+4]
    vs=C_.reshape(-1,3)*np.array([s,1,1]);f=grid(nu_,nv_+ne_)
    LAP=globals().setdefault('LAP',{});LAP[s]=C_[-3:].copy()
    lp=mk('lapel'+k,vs,f if s<0 else [tuple(reversed(q)) for q in f],'COAT');n_=np.array([g.normal[:] for g in lp.data.polygons]).mean(0)
    if n_[1]>0:lp.data.flip_normals()
    mod(lp,'SOLIDIFY',thickness=.0055,offset=-1);parts.append(lp)
# standing collar behind the neck: the coat's own edge ends inside it
nu_,nv_=61,9;P=[]
for j in range(nv_):
    v=j/(nv_-1)
    for i in range(nu_):t_=D(84)+D(192)*i/(nu_-1);r=float(np.interp(v,[0,.3,.7,1],[.080,.078,.0785,.082]));P.append((math.sin(t_)*r,.004-math.cos(t_)*r*1.02,1.336+.058*v+.010*(1-math.cos(t_))*.5-.016*ss(D(60),D(34),min(t_,2*math.pi-t_))*v))
o=mk('collarc',P,grid(nu_,nv_),'COAT');o['nu'],o['nv'],o['closed']=nu_,nv_,False;parts+=shell(o,'COAT','CLIN',.0050)
# facing: the coat lies smooth around the neck, from under the collar out over the cut edge of the shoulders
na_,nr_=81,12;T_=np.r_[D(46),D(48),np.linspace(D(50),D(310),na_-4),D(312),D(314)];ro_=np.interp(np.degrees(np.minimum(T_,2*math.pi-T_)),[49,60,95,122,180],[.128,.146,.158,.112,.090]);U_=np.linspace(0,1,nr_);P=np.zeros((nr_,na_,3))
for j in range(nr_):
    
    for i in range(na_):r_=.0615+(ro_[i]-.0615)*U_[j];x_,y_=math.sin(T_[i])*r_,.004-math.cos(T_[i])*r_;P[j,i]=(x_,y_,top_(x_,y_))
Z_=P[:,:,2].copy();cap=np.interp(np.hypot(P[:,:,0],P[:,:,1]-.004),[.078,.090,.108],[1.352,1.362,1.42]);Z_=np.minimum(np.where(Z_<0,1.30,Z_),cap)
W_=Z_.copy()
for _ in range(4):W_=np.maximum(blur(blur(W_,2).T,1).T,np.minimum(Z_,cap))
W_=W_+np.interp(U_,[0,.10,.25,.80,1],[-.022,-.012,.0030,.0034,.0030])[:,None]
for i in range(na_):                                                                                  # the rim ends in the shoulder, never above it
    for j_,dz in((-1,.0045),(-2,-.0012)):
        h_=cbv.ray_cast(V((P[j_,i,0],P[j_,i,1],1.5)),V((0,0,-1)),.5)
        if h_[0] is not None:W_[j_,i]=min(W_[j_,i],h_[0].z-dz)
W_-=(.040*ss(D(5),D(.5),np.minimum(T_-T_[0],T_[-1]-T_)))[None,:]                                    # its front ends turn down behind the lapels
P[:,:,2]=W_;yk=mk('yoke',P.reshape(-1,3),grid(na_,nr_),'COAT')
if np.array([g.normal[:] for g in yk.data.polygons]).mean(0)[2]<0:yk.data.flip_normals()
parts.append(yk)
for q_ in parts:                                                                                           # the thigh plates' outer edge lies close to the leg, so the coat falls past it in one line
    if q_.name[:3]=='thp':c=co(q_);x_=np.abs(c[:,0]);c[:,0]=np.where(x_>.160,np.sign(c[:,0])*(.160+(x_-.160)*.40),c[:,0]);setco(q_,c)
# ---------- coat, lower half: goes on from the jacket without a seam, open in front, slit at the back from the thigh down (gunner_coat.py has the lines)
exec(open('/tmp/w/h/gunner_coat.py').read());ZQ=np.linspace(TOP+.004,.28,76);AQ=np.linspace(0,math.pi,145)
def radii(objs,s):
    """how far the cloth below reaches in every direction, on one side"""
    uc,uf=join_np(objs);b_=BVHTree.FromPolygons([V(p) for p in uc],uf);R=np.full((len(ZQ),len(AQ)),np.nan)
    for i,z in enumerate(ZQ):
        for q,t in enumerate(AQ):
            dv=V((s*math.sin(t),-math.cos(t),0));h=b_.ray_cast(V((0,.004,z))+dv*.5,-dv,.5)
            if h[0] is not None:R[i,q]=.5-h[3]
    return R
def at_(R,z,a):
    i=np.clip((ZQ[0]-z)/(ZQ[0]-ZQ[-1])*(len(ZQ)-1),0,len(ZQ)-1.001);q=np.clip(a/math.pi*(len(AQ)-1),0,len(AQ)-1.001);i0,q0=i.astype(int),q.astype(int);f,g=i-i0,q-q0
    return (R[i0,q0]*(1-g)+R[i0,q0+1]*g)*(1-f)+(R[i0+1,q0]*(1-g)+R[i0+1,q0+1]*g)*f
VR=np.r_[0,.020,.042,.071,np.linspace(.112,1,20)];J0=3;RR={}
for s,k in((1,'L'),(-1,'R')):
    n=64;U=np.linspace(0,1,n);R0=radii([cot_],s);R0=np.where(np.isnan(R0),np.nanmean(R0[:12]),R0);RC=radii([cj_],s);RC=np.where(np.isnan(RC)|(np.abs(RC-R0+.003)>.006),R0-.003,RC);RC=blur(blur(RC,1).T,2).T
    RL=radii([cot_,torso_only,lg]+[q_ for q_ in parts if q_.name[:3] in('thp','thl','ths','knp','kni','ksa','ksb','shp')],s);RL=np.where(np.isnan(RL),0,RL);RL=np.maximum.accumulate(RL,0);RL=np.maximum(blur(blur(RL,3).T,6).T,blur(blur(RL,1).T,1).T-.0015)
    zr=TOP-(TOP-hem(U))[None]*VR[:,None];ar=ang(U[None]*np.ones((24,1)),zr);d_=np.clip(1.012-zr,0,None);uu=U[None]*np.ones((24,1))
    # an A-line from the waist down; it only leaves that line where the hips or the thigh plates push it out
    fl_=.135+.085*np.exp(-(uu/.25)**2)+.020*np.sin(np.pi*uu);ph=2*np.pi*(uu*2.9+.16*nz(uu*2.4+s*3,d_*1.8,17+s))+1.1*s;am=.0085*ss(.10,.60,d_)*(1-.55*ss(.80,1.,uu))
    ln_=at_(RC,np.full_like(zr,1.0),ar)+fl_*d_*(.70+.30*ss(0,.5,d_));in_=at_(RL,zr,ar)+.0030+.027*np.exp(-(uu/.22)**2)*np.exp(-((zr-.725)/.14)**2);lo=.5*(ln_+in_+np.sqrt((ln_-in_)**2+.011**2))-.0025
    lo=lo+am*ridge(ph,1.5)+.0016*nz(uu*14,d_*7,33+s)*ss(.05,.3,d_)
    hi=at_(RC,np.maximum(zr,.968),ar)-.00275+np.interp(zr,[.965,1.000,1.018,1.022,1.034],[.0052,.0022,.0,-.0005,-.0062]);w=ss(.998,.900,zr);RR[s]=(zr,ar,hi*(1-w)+lo*w)
for s,k in((1,'L'),(-1,'R')):
    zr,ar,r=RR[s];r=r+((RR[1][2]+RR[-1][2])[:,-1:]/2-r[:,-1:])*ss(.80,1.,U)[None]                              # both halves meet at the spine
    G_=np.stack([np.sin(ar)*r,.004-np.cos(ar)*r,zr],2);G_[:,-1,0]=np.where(zr[:,-1]>SLIT,0,G_[:,-1,0]);o=sheet('skirt'+k,G_*np.array([s,1,1]))
    L0=LAP[s];nu_=L0.shape[1];us_=np.r_[0,np.linspace(0,1,nu_-1)];PB=[]                                       # front band, right on the skirt's own rows
    for j in range(J0,24):
        jj=j-J0+1;r_=G_[j];d1=np.r_[0,np.cumsum(np.linalg.norm(np.diff(r_,axis=0),axis=1))];w=.029+.004*jj/21;t0=r_[1]-r_[0];t0/=np.linalg.norm(t0);up=G_[min(j+1,23)][0]-G_[j-1][0];up/=np.linalg.norm(up);nn=np.cross(t0,up);nn/=np.linalg.norm(nn);nn*=1 if nn[1]*1.+(-.2)*nn[0]<0 or nn@np.array([r_[0][0],r_[0][1],0])>0 else -1
        for i in range(nu_):
            u=us_[i];q=np.array([np.interp(u*w,d1,r_[:,a_]) for a_ in range(3)]);i0_=min(len(d1)-2,int(np.searchsorted(d1,u*w,'right')-1));t1=r_[i0_+1]-r_[max(0,i0_-1)];t1/=np.linalg.norm(t1);n1_=np.cross(t1,up);n1_/=np.linalg.norm(n1_);n1_*=1 if n1_@nn>0 else -1
            q=q+n1_*(.0052*(1-.35*u**6)+(.0024 if jj<3 else 0))
            if i==0:q=q-n1_*(.0135+.017*(1-ss(2,6,jj)))-t0*.0030
            elif i==1:q=q-t0*.0046
            PB.append(q)
    PB=np.array(PB).reshape(24-J0,nu_,3);PB=np.concatenate([L0[-1:],PB]);M_=PB.copy();M_[1:4]=(PB[0:3]+2*PB[1:4]+PB[2:5])/4;PB=M_;PB[-1,:,2]-=.0012
    pb=mk('plk'+k,PB.reshape(-1,3)*np.array([s,1,1]),grid(nu_,25-J0),'COAT')
    if np.array([g.normal[:] for g in pb.data.polygons]).mean(0)[1]>0:pb.data.flip_normals()
    mod(pb,'SOLIDIFY',thickness=.0040,offset=-1);parts.append(pb)
    if s<0:o.data.flip_normals()
    parts+=shell(o,'COAT','CLIN',.0055)
for t_ in('_out','_in'):                                                                                    # above the slit the two halves are one cloth: same corners, no wall between them
    q_={k:next(o for o in parts if o.name=='skirt'+k+t_) for k in'LR'};c={k:co(q_[k]) for k in'LR'};K_={k:np.flatnonzero((np.abs(c[k][:,0])<.0025)&(c[k][:,2]>SLIT-.002)) for k in'LR'}
    a_,b2=c['L'][K_['L']],c['R'][K_['R']];j=np.linalg.norm((a_[:,None]-b2[None])*[0,1,1],axis=2).argmin(1);assert len(set(j))==len(a_)==len(b2);m_=(a_+b2[j])/2;m_[:,0]=0;c['L'][K_['L']]=m_;c['R'][K_['R'][j]]=m_
    for k in'LR':
        setco(q_[k],c[k]);bm=bmesh.new();bm.from_mesh(q_[k].data);dead=[f for f in bm.faces if all(abs(v.co.x)<1e-5 for v in f.verts) and f.calc_center_median().z>SLIT-.02];bmesh.ops.delete(bm,geom=dead,context='FACES');bm.to_mesh(q_[k].data);bm.free();print('slit',q_[k].name,len(K_[k]),len(dead))
bm=bmesh.new();bm.from_mesh(cu_.data);f_=[f for f in bm.faces if max(abs(v.co.x) for v in f.verts)<.215 and min(v.co.z for v in f.verts)<1.0];g_=list({v for f in f_ for v in f.verts})+list({e for f in f_ for e in f.edges})+f_
bmesh.ops.bisect_plane(bm,geom=g_,plane_co=(0,0,1.0),plane_no=(0,0,1),clear_inner=True,dist=1e-6);bm.to_mesh(cu_.data);bm.free();mod(cu_,'TRIANGULATE');bpy.data.objects.remove(cj_)          # the jacket ends just under the skirt's first rows
# ---------- shoulder orbs: dark ring, blue glass dome, small lens in front
def disc(name,c0,n_,prof,mat,nu=33):
    n_=np.array(n_,float);n_/=np.linalg.norm(n_);e1=np.cross(n_,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(n_,e1);vs=[];c0=np.array(c0,float)
    for r,h in prof:vs+=[tuple(c0+n_*h+(e1*math.cos(2*math.pi*i/nu)+e2*math.sin(2*math.pi*i/nu))*r) for i in range(nu)]
    o=mk(name,vs,grid(nu,len(prof),True),mat);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();q=co(o);m_=nor(o)
    if (m_*(q-c0-n_*prof[0][1])).sum()<0:o.data.flip_normals()
    parts.append(o);return o
for s,k in((1,'L'),(-1,'R')):
    n_=np.array([s*.86,-.12,.50]);n_/=np.linalg.norm(n_);c0=np.array([s*.194,.013,1.339]);R_=.066;dome=[(R_*math.cos(a),R_*.92*math.sin(a)+.010) for a in np.linspace(0,math.pi/2-.02,9)]
    disc('orb'+k,c0,n_,dome,'GLASS');disc('orr'+k,c0,n_,[(.004,-.030),(R_-.016,-.028),(R_-.002,-.022),(R_+.008,-.018),(R_+.012,-.010),(R_+.012,.008),(R_+.007,.015),(R_-.003,.016),(R_-.006,.009)],'TECH')
    d2=np.array([s*.40,-.90,.02]);d2/=np.linalg.norm(d2);c1=c0+n_*.014+d2*(R_+.001);r2=.0215
    disc('len'+k,c1,d2,[(r2*math.cos(a),r2*.55*math.sin(a)+.004) for a in np.linspace(0,math.pi/2-.03,6)],'GLASS',25);disc('ler'+k,c1,d2,[(r2-.004,-.016),(r2+.0055,-.014),(r2+.0070,-.004),(r2+.0065,.005),(r2+.003,.0085),(r2-.0015,.008),(r2-.003,.003)],'TECH',25)
exec(open('/tmp/w/h/gunner_deco.py').read())
# ---------- hood: rounder crown than a cape's, its lower edge lies on the coat and runs into the lapels
mb=cbv;i0=PC.index('# ---------- hood');i1=PC.index("parts+=shell(hoodmesh()");H_=PC[i0:i1]
H_=H_.replace("e_=[.158,.157,.146,.124,.109,.1000,.083,.054,.0235,.002];b_=[.150,.150,.150,.148,.142,.128,.100,.064,.028,.002];f_=[.118,.122,.122,.118,.114,.110,.094,.062,.028,.002]","e_=[.134,.132,.124,.112,.1055,.1005,.090,.070,.042,.004];b_=[.110,.119,.129,.134,.132,.122,.102,.074,.040,.004];f_=[.108,.112,.114,.113,.111,.109,.099,.077,.044,.004]").replace("zs=[1.368,1.385,1.41,1.45,1.50,1.55,1.60,1.645,1.68,1.702]","zs=[1.368,1.385,1.41,1.45,1.50,1.55,1.60,1.645,1.676,1.692]").replace('D(64)','D(60)').replace('1.702,1.585','1.692,1.588')
H_=H_.replace('h[0].z+.006 if','h[0].z+.013 if').replace('fo=.0045*','fo=.0016*').replace('+.0040*float(fbm','+.0026*float(fbm').replace('else 1.335)-p_[2]','else 1.300)-p_[2]').replace('+.0055*math.sin(t_*5+v*4)*ss(.55,.1,v)','+.0060*math.sin(t_*5+v*3)*ss(.60,.1,v)');exec(H_);hm_=hoodmesh();c=co(hm_);k_=(c[:,1]<-.035)&(c[:,2]<1.345);c[k_,2]=1.345-(1.345-c[k_,2])*np.interp(c[k_,1],[-.080,-.035],[.42,1.]);r_=np.hypot(c[:,0],c[:,1]-.0247);c[:,2]+=(.034*np.exp(-(r_/.046)**2)-.0190*np.exp(-(r_/.0145)**2))*ss(1.60,1.68,c[:,2])+.0065*np.exp(-(c[:,0]/.019)**2)*ss(1.55,1.64,c[:,2]);setco(hm_,c)          # the front corners end on the lapels, no long spikes
parts+=shell(hm_,'COAT','CLIN',.0060)
# ---------- head and hair: shorter at the sides than the persona
PH=PH.replace("((50,56,1.455,.0170,.010),(58,63,1.434,.0175,.010),(67,69,1.422,.0180,.011),(76,79,1.428,.0180,.012),(87,88,1.436,.0185,.012),(95,95,1.45,.0150,.006),(63,53,1.468,.0125,.016),(80,71,1.447,.0135,.017))","((50,54,1.486,.0165,.010),(58,62,1.472,.0170,.010),(67,69,1.464,.0175,.010),(76,78,1.462,.0175,.010),(87,88,1.462,.0180,.010),(95,95,1.468,.0150,.006),(63,56,1.492,.0125,.014),(80,74,1.480,.0130,.013))").replace('default_rng(77)','default_rng(41)')
exec(PH)
for o in(torso_only,sl,lg,cot_):bpy.data.objects.remove(o)
for o in parts:tidy_(o)
D0='/tmp/w/h/gunner2/';exec(PM[PM.index('# ---------- out'):])
