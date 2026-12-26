# R2700 땅에서 솟는 것(e_*, 12칸, 바닥 원점)과 맞아 깨지는 것(h_*, 12칸, 가운데 원점)
from props import *
import props
def rise(k): return back(ramp(k,0,3.2),1.4) if k<8 else 1-ei(ramp(k,8,12),1.6)
def gsetup(res,sm): kit_setup(res,sm)
def clods(k,seed,n=9): chunks(k*1.5,0,n,seed,m_soil(),(.04,.11),(1.0,2.2),(1.6,3.2),.22,life=13)
def crater(k,r=.36):
    s=m_soil(); q=min(1,ramp(k,0,2)*1.4)*(1-ramp(k,9.5,12)); rd=random.Random(3)
    for i in range(13):
        a=i*.483; w=r*(.9+.3*rd.random()); z=.10*q*rd.uniform(.5,1.2)
        if q>.05: rock((w*math.cos(a),w*math.sin(a)*.9,z*.4),.09*q*rd.uniform(.7,1.3),s,i+20,rot=a,flat=.8)
def stalks(k,mat,n,H,R,seed,seg=14,lean=.40,barb=None,tipf=None,lump=.1):
    r=random.Random(seed)
    for i in range(n):
        a=i*2.4+seed; g=rise(k-i*.25)*r.uniform(.72,1.0); 
        if g<=.04: continue
        x,y=.16*math.cos(a),.14*math.sin(a); L=lean*r.uniform(.6,1.3); h=H*r.uniform(.62,1.05) if i else H; P=[(x,y,-.10),(x*1.8,y*1.8,h*.35),(x*1.2+math.cos(a)*L*.7,y*1.2+math.sin(a)*L*.5,h*.72),(x+math.cos(a+.9)*L,y+math.sin(a+.9)*L*.6,h*.98)]
        grow('s%d'%i,P,R*r.uniform(.8,1.15),g,mat,seed=i,seg=seg,lump=lump); S=spline(P,24)
        if barb:
            for j in range(3,int(22*g),3): q=j*2.4; thorn(S[j],(math.cos(q),math.sin(q)*.8,.5),.17,.042,barb)
        if tipf: tipf(S[max(1,min(23,int(23*g)))],S[max(0,min(22,int(23*g)-2))],i)
def e_root(k): crater(k); clods(k,4); stalks(k,m_wood('#0b0705','#2e2118','#75604a'),5,1.55,.14,1,barb=m_horn())
def e_mirror(k):
    m=m_shard('#0c141a','#33485a','#a8c4d2'); g=m_shard('#1c2a34','#5a7686','#d8e8ee'); d=ink(); crater(k,.40); clods(k,6,5); r=random.Random(5)
    for i in range(8):
        a=i*2.4; q=rise(k-i*.22); h=(1.75 if i==0 else r.uniform(.7,1.35)); w=.17+.10*r.random(); 
        if q<.04: continue
        o=extr('g',[(-w,-.2),(-w*.7,h*.52),(-w*.15,h),(w*.35,h*.70),(w,h*.30),(w*.8,-.2)],.04,m if i%2==0 else g,bev=.01); d=0 if i==0 else .36; [setattr(p,'use_smooth',False) for p in o.data.polygons]; displace(o,.03,2.5,i); o.location=(d*math.cos(a),d*math.sin(a)*.8,-h*(1-q)); o.rotation_euler=(-.10*math.sin(a),.42*math.cos(a)*(i>0),.5*math.sin(a*3))
def e_acid(k):
    m=m_liquid('#070905','#1c2410','#7c8a48',.08,'#5a6a1a',.12); h=1.45*math.sin(pi*min(1,ramp(k,0,9)**.7)); puddle(m,.62*eo(ramp(k,0,3))*(1-ramp(k,10,12)*.6),.07,2); crown(m,.30+.05*k*.5,h,8,3,lean=.55,thick=.10,drops=12,dropv=.12*k,dropk=1.2*(1-ramp(k,9,12)))
    if k<8: grow('c',[(0,0,-.1),(.05,0,.6),(-.05,0,1.2),(.06,0,1.7)],.20,rise(k)*.95,m,seg=18)
def snakehead(at,pre,mat,sc=1.0,ph=0):
    d=(Vector(at)-Vector(pre)).normalized(); d=(d*.35+Vector((.75,-.45,.1))).normalized(); at=Vector(at); f=m_pale(); e=m_emit('#b8e06a',3,'#4a7a1c'); sd=d.cross(Vector((0,0,1))).normalized(); up=sd.cross(d)
    tube('u',spline([at-d*.05,at+d*.14*sc+up*.09*sc,at+d*.36*sc+up*.13*sc],12),[v*sc for v in (.10,.13,.145,.145,.135,.125,.11,.09,.07,.055,.04,.02)],mat,14); tube('d',spline([at-d*.05,at+d*.12*sc-up*.10*sc,at+d*.30*sc-up*.24*sc],10),[v*sc for v in (.09,.09,.085,.08,.07,.06,.05,.04,.03,.015)],mat,12)
    for q in (-1,1): sph(e,.028*sc,at+d*.17*sc+up*.16*sc+sd*.10*sc*q,n=10); thorn(at+d*.32*sc+up*.10*sc+sd*.05*sc*q,-up+d*.15,.17*sc,.022*sc,f)
def e_snake(k):
    # 큰 뱀 하나가 솟아 몸을 S 로 접었다가(0~3) 앞으로 물고(4~6) 되돌아 가라앉는다. 작은 뱀 둘이 곁에서 고개를 든다
    m=m_chitin('#030404','#0d1716','#2a3830',.55); b=m_pale('#14120c','#453f2e','#857a5a'); crater(k,.42); clods(k,7,7); st=ramp(k,3,4.6)*(1-ramp(k,6,8.5))
    def one(x,y,h,R,g,st,dx,seed):
        if g<.06: return
        w=.05*math.sin(k*.9+seed); C=[(x,y,-.25),(x-.30*dx,y,h*.26),(x+.26*dx+w,y+.04,h*.54),(x-.24*dx+w-.10*st,y,h*.82),(x+(.06+.30*st)*dx,y-.06,h*(1.05-.12*st)),(x+(.32+.36*st)*dx,y-.14,h*(1.0-.40*st))]
        S=spline(C,60); n=max(6,int(60*g)); S=S[:n]; rr=[R*(1.12-.52*(j/59)**1.1)*min(1,.55+(n-1-j)*.09) for j in range(n)]
        tube('b',S,rr,m,22,shape=lambda i,a:1+.045*math.cos(i*pi)+.02*math.sin(a*6+i))
        if n>16: tube('v',[p+Vector((.035*dx,-.55*q,.0)) for p,q in zip(S,rr)][4:],[q*.62 for q in rr][4:],b,12,shape=lambda i,a:1+.10*math.cos(i*pi/2))
        a,p=S[-1],S[-4]; snakehead2(a,p,m,R/.15*1.15,.35+.65*st if n>40 else .2,dx)
    one(-.05,0,1.75,.165,rise(k),st,1,0); one(.30,.24,.80,.085,rise(k-.6)*.95,st*.3,1,2); one(-.40,.16,1.05,.09,rise(k-1)*.95,st*.3,-1,4)
def snakehead2(at,pre,mat,sc,gape,dx):
    f=m_pale(); e=m_emit('#c8d070',2.2,'#4a5a14'); r=m_flesh('#2a0608','#6e1a1c','#b85a50'); d=((Vector(at)-Vector(pre)).normalized()*.5+Vector((.8*dx,-.42,.02))).normalized(); sd=d.cross(Vector((0,0,1))).normalized(); up=sd.cross(d); at=Vector(at)
    U=(d+up*(.10+.55*gape)).normalized(); D=(d-up*(.15+.80*gape)).normalized(); flat=lambda i,a:1+.30*math.cos(a)**2 if i>2 else 1
    tube('u',spline([at-d*.10*sc,at+U*.16*sc,at+U*.34*sc,at+U*.56*sc-up*.05*sc],16),[v*sc for v in(.10,.115,.13,.14,.145,.14,.13,.12,.108,.096,.086,.076,.066,.055,.04,.015)],mat,16,shape=flat)
    tube('d',spline([at-d*.08*sc,at+D*.16*sc,at+D*.44*sc],12),[v*sc for v in(.09,.095,.095,.09,.084,.076,.068,.06,.052,.043,.03,.012)],mat,14,shape=flat)
    tube('r',[at-d*.02*sc,at+d*.10*sc,at+d*.22*sc],[.10*sc,.085*sc,.02*sc],r,12)
    for q in(-1,1):
        sph(e,.030*sc,at+U*.24*sc+up*.055*sc+sd*.105*sc*q,n=12)
        thorn(at+U*.44*sc-up*.03*sc+sd*.06*sc*q,D*.6-U*.25-up*.4,.24*sc,.026*sc,f); thorn(at+D*.32*sc+sd*.05*sc*q,up+d*.3,.10*sc,.016*sc,f)
    if gape>.5: tube('t',spline([at+d*.12*sc,at+d*.42*sc-up*.05*sc,at+d*.66*sc+up*.04*sc],10),[.022*sc]*7+[.016*sc,.01*sc,.004*sc],r,6)
def e_gut(k):
    f=m_liquid('#1c0608','#6a2224','#c87a6c',.16); t=m_pale(); crater(k); clods(k,8,5)
    def mouth(a,b,i):
        d=(Vector(a)-Vector(b)).normalized(); o=prim('tor',f,major_radius=.16,minor_radius=.075,location=Vector(a)+d*.05); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); sph(BLK(),.13,Vector(a)+d*.02,n=16)
        n1=d.orthogonal().normalized(); n2=d.cross(n1)
        for j in range(9): q=j*.698; v=n1*math.cos(q)+n2*math.sin(q); thorn(Vector(a)+d*.09+v*.15,d*.9-v*.5,.15,.032,t)
    stalks(k,f,4,1.35,.17,3,seg=20,lean=.5,lump=.16,tipf=mouth)
def e_chain(k):
    s=m_steel('#0a1014','#38525e','#a8ccd4',.2,.3); g=m_emit('#3f9ab4',.8,'#123844'); crater(k); clods(k,9,6); r=random.Random(3)
    for i in range(5):
        a=i*2.4+.4; q=rise(k-i*.2); h=1.55*r.uniform(.7,1.05); L=.45; P=spline([(.14*math.cos(a),.12*math.sin(a),-.15),(.26*math.cos(a),.2*math.sin(a),h*.4),(.18*math.cos(a)+L*.6*math.cos(a+.6),L*.4*math.sin(a+.6),h*.75),(L*math.cos(a+1.1),L*.6*math.sin(a+1.1),h)],40); n=int(15*q)
        for j in range(n):
            c=P[min(39,int(j*2.6))]; d=(P[min(39,int(j*2.6)+2)]-P[max(0,int(j*2.6)-1)]).normalized(); t=prim('tor',s if j%4 else g,major_radius=.070,minor_radius=.022,major_segments=20,minor_segments=8,location=c); t.scale=(1.45,.85,1); t.rotation_mode='QUATERNION'; t.rotation_quaternion=d.to_track_quat('X','Z')@Euler((j%2*pi/2,0,0)).to_quaternion()
        if n>3: c=P[min(39,int(n*2.6))]; d=(c-P[max(0,int(n*2.6)-4)]).normalized(); [tube('hk',spline([c-d*.05,c+d*.16+Vector((.13*sg,0,.02)),c+d*.02+Vector((.22*sg,-.04,-.04))],10),[.05*(1-w/11)+.004 for w in range(10)],s,8) for sg in (-1,1)]
def e_thread(k):
    t=m_thread('#1a0408','#7a1420','#c84450'); s=m_steel('#1a1c20','#828a8e','#e4e6e0',.1,.25); crater(k,.30); clods(k,11,5); r=random.Random(7)
    for i in range(9):
        a=i*2.4; q=rise(k-i*.18); h=1.6*r.uniform(.55,1.05); L=.62*r.uniform(.5,1.1); 
        if q<.05: continue
        P=spline([(.12*math.cos(a),.1*math.sin(a),-.1),(.25*math.cos(a+.5),.2*math.sin(a+.5),h*.45),(L*math.cos(a+.2),L*.6*math.sin(a+.2),h)],30); m=max(3,int(26*q)); tube('t',P[:m],.022,t,7)
        c=P[m-1]; d=(c-P[m-3]).normalized(); tube('n',[c-d*.04,c,c+d*.12,c+d*.46],[.02,.036,.028,.002],s,9)
def e_bone(k):
    b=m_pale('#1e1a14','#6e6450','#c4b898'); d=m_goo(); crater(k); clods(k,12,7); q=rise(k)
    if q<.05: return
    stalks(k,d,3,.9,.12,5,lean=.3)
    for i in range(6):
        for sg in (-1,1): y=.30-.13*i; h=(1.55-.12*abs(i-2))*q; tube('r',spline([(sg*.10,y,-.15),(sg*.62,y,h*.42),(sg*.40,y,h*.88),(sg*.06,y-.02,h)],18),[.085*(1-j/22) for j in range(17)]+[.004],b,10)
def e_cable(k):
    c=ink('#060608','#17181c','#4c5056'); e=m_emit('#4ab8e0',1.6,'#134058'); s=m_steel('#15171a','#3a4045','#80888a'); crater(k); clods(k,13,6)
    def plug(a,b,i): d=(Vector(a)-Vector(b)).normalized(); a=Vector(a); tube('p',[a-d*.06,a+d*.16],[.10,.10],s,14); sph(e,.05,a+d*.19,n=12); [thorn(a+d*.15+Vector((.055*g,0,0)),d,.20,.022,s) for g in (-1,1)]
    stalks(k,c,6,1.45,.075,6,seg=12,lean=.55,lump=.02,tipf=plug)
def e_hand(k):
    m=ink('#060508','#1a151f','#5a5066'); f=m_pale('#14101a','#3a3244','#857a92'); crater(k); clods(k,14,6); r=random.Random(4)
    for i in range(5):
        a=i*2.4+.8; q=rise(k-i*.28); h=1.35*(1.1 if i==0 else r.uniform(.5,.85)); 
        if q<.08: continue
        d=0 if i==0 else .38; b=Vector((d*math.cos(a),d*.8*math.sin(a),0)); L=.25*math.cos(a); top=b+Vector((L,-.05,h*q)); tube('a',spline([b+Vector((0,0,-.1)),b+Vector((L*.2,0,h*q*.5)),top],14),[.10,.085,.075,.07,.066,.062,.06,.058,.056,.056,.058,.066,.08,.09],m,12); sph(m,.115,top+Vector((0,0,.06)),(1,.65,1.1),18)
        for j in range(5): w=(j-2)*.42; c=.20+.05*math.sin(k*.9+j); tube('f',spline([top+Vector((.09*math.sin(w),-.03,.10)),top+Vector((.24*math.sin(w),-.10,.22+.08*math.cos(w))),top+Vector((.30*math.sin(w),-.24,.36*math.cos(w)+c*.3))],10),[.042,.04,.036,.038,.034,.030,.028,.022,.014,.004],f if j%2 else m,9)
# --- 맞는 순간: 사방으로 튀고, 앞(+x) 쪽이 더 멀리 간다. k = 0..11
def burst(k,mk,n,seed,R=1.0,size=(.09,.22),fwd=.35,grav=.5,life=11):
    r=random.Random(seed); t=eo(k/11,2.6)
    for i in range(n):
        a=r.uniform(0,6.283); el=r.uniform(-.9,.9); v=r.uniform(.35,1.0)*R; z=r.uniform(*size); q=r.uniform(.6,1)*life; w=1-ramp(k,q*.45,q)
        if w<=.04: continue
        p=Vector((math.cos(a)*math.cos(el)+fwd,math.sin(el)*.6-.2,math.sin(a)*math.cos(el)))*v*(.18+.82*t)*.95; p.z-=grav*(k/11)**2*.6; mk(p,z*w*(1.15 if k<1 else 1),i,(r.uniform(0,6)+k*r.uniform(-.55,.55),r.uniform(0,6)+k*r.uniform(-.55,.55),r.uniform(0,6)),p.normalized())
def splat(k,mat,seed,n=15,R=1.0,core=.34):
    r=random.Random(seed); t=eo(k/11,2.4); w=1-ramp(k,3.5,11)
    if k<7: b=sph(mat,core*(1-k/7)**.7*(.8+.5*min(1,k)),(.10,0,0),n=40); displace(b,.16,3.2,seed)
    for i in range(n):
        a=i*2.4+r.uniform(-.3,.3); L=R*r.uniform(.5,1.05)*(.35+.65*t); d=Vector((math.cos(a)+.35,-.35+.5*math.sin(i*1.7),math.sin(a))).normalized(); s0=L*ramp(k,2,11)*.85; base=r.uniform(.07,.14)*w
        if base<.006: continue
        P=[]
        for j in range(12): u=s0+(L-s0)*j/11; P.append(d*u+Vector((0,0,-.35*(k/11)**2*u)))
        tube('t',P,[base*(.35+.65*math.sin(pi*min(1,(j+1)/9*.8)))*(.6+.9*(j/11)**2) if j<11 else base*.35 for j in range(12)],mat,12)
        for q in range(2): sph(mat,base*r.uniform(.35,.65),d*(L*(1.10+.16*q)+.05)+Vector((0,0,-.4*(k/11)**2)),(1.3,1,1),12)
def pc(mat,L=1.0,w=.5): # 길쭉한 조각
    def f(p,z,i,rot,d): q=tube('c',[(-z*L,0,0),(-z*.2,z*.12,0),(z*.5*L,0,0),(z*1.2*L,0,0)],[z*.10,z*w*.55,z*w*.45,.002],mat,5); put(q,p,rot); [setattr(g,'use_smooth',False) for g in q.data.polygons]
    return f
def pl(mat,poly,th=.02): # 납작한 조각
    def f(p,z,i,rot,d): r=random.Random(i); q=extr('c',[(x*z*r.uniform(.7,1.3),y*z*r.uniform(.7,1.3)) for x,y in poly],th,mat,bev=0); put(q,p,rot)
    return f
TRI=[(-1,-.7),(.2,-.9),(1.2,.1),(.1,1.0),(-.8,.5)]; SQ=[(-1,-.8),(0,-.9),(1,-.75),(1.05,.1),(.9,.8),(0,.7),(-1.1,.75),(-.9,0)]
def h_wood(k): burst(k,pc(m_wood('#0d0906','#3a2a1c','#8a7050'),1.5,.5),20,1,1.05); burst(k,pc(m_horn(),1.0,.6),8,2,.9,(.06,.12)); burst(k,pl(m_wood('#0d1009','#28301c','#5f6a3f'),TRI),6,3,.8,(.06,.11))
def h_rose(k): burst(k,pl(m_flesh('#0e0205','#5a0716','#a81e34'),TRI,.025),20,1,1.0,(.08,.17)); burst(k,pc(m_horn(),1.2,.5),8,2,1.05,(.07,.13)); burst(k,pc(m_wood('#0d1009','#28301c','#5f6a3f'),1.4,.3),6,5,.9)
def h_bone(k): burst(k,pl(m_porcelain(1),TRI,.045),19,1,1.0,(.08,.21)); burst(k,pl(BLK(),TRI,.03),6,4,.75,(.05,.09))
def h_glass(k): burst(k,pc(m_shard('#1c2a34','#5a7686','#d4e6ec'),1.2,.55),20,1,1.05,(.09,.22)); burst(k,pl(m_plain('#8fa6b4',.05,metal=1,spec=1),TRI,.02),8,3,.85,(.07,.14))
def h_vial(k): splat(k,m_liquid('#04180f','#175a3c','#6ac898',.1,'#2a9a66',.3),2,10,.9,.28); burst(k,pc(m_shard('#12291f','#3a6a55','#b0dcc8'),1.1,.6),14,1,1.05,(.08,.18))
def h_paper(k): burst(k,pl(m_print('#6a5f4c','#b8ab8a','#e4dbc2',9,.46),SQ,.010),20,1,1.0,(.09,.20),grav=.15)
def h_metal(k): burst(k,pl(m_steel('#120e0c','#4a4440','#b8a890',.5,.4),TRI,.05),14,1,1.0,(.07,.15)); burst(k,pc(m_emit('#ffb060',6,'#8a3a10'),2.4,.16),14,4,1.15,(.06,.11),grav=.7); burst(k,pc(m_steel(),1.4,.35),6,6,.9,(.06,.12))
def h_ember(k): burst(k,lambda p,z,i,rot,d:rock(p,z,CR,i,rot[0]),12,1,.95,(.08,.18)) if globals().__setitem__('CR',m_crack()) is None else 0; burst(k,pc(m_emit('#ff8a38',5,'#7a2408'),2.0,.18),18,4,1.15,(.05,.10),grav=-.5)
def h_ink(k): splat(k,ink('#060508','#17121c','#6a5f78'),4,17,1.02)
def h_acid(k): splat(k,m_liquid('#141c08','#48591a','#a8b85a',.08,'#6a8a20',.18),5,17,1.02)
def h_blood(k): splat(k,m_liquid('#160204','#5c0a10','#b83038',.10),6,17,1.02)
def h_thread(k):
    t=m_thread('#6a665c','#b8b2a2','#efeadb'); r=random.Random(3); g=eo(k/11,2.6); w=1-ramp(k,5,11.5)
    for i in range(13):
        a=i*.483*1.0; L=(.55+.5*r.random())*(.3+.7*g); tube('t',spline([(0,0,0),(L*.5*math.cos(a),-.1,L*.5*math.sin(a)+.04*math.sin(i)),(L*math.cos(a),0,L*math.sin(a)-.10*(k/11)**2)],10),.020*w+.002,t,6)
    for q in (.36,.66,.92):
        R=q*(.3+.7*g)*.80; P=[(R*(1+.10*math.sin(j*2.6))*math.cos(j*.483),-.08*(1-q),R*(1+.10*math.sin(j*2.6))*math.sin(j*.483)-.08*(k/11)**2) for j in range(14)]; tube('c',P,.013*w+.0015,t,5)
def h_ice(k): burst(k,pc(m_shard('#140c22','#4a3570','#b8a0e0','#5a38a0',.2),1.5,.5),22,1,1.08,(.09,.21))
OBJ={n:v for n,v in globals().items() if n[:2] in('e_','h_') and callable(v)}
if __name__=='__main__':
    import os,sys,time,traceback
    names=sys.argv[1].split(',') if sys.argv[1]!='all' else sorted(OBJ); fs=[int(x) for x in sys.argv[2].split(',')]; res=int(os.environ.get('RES','288')); sm=int(os.environ.get('SM','12'))
    import kit
    for n in names:
        d='/tmp/fx27/raw/'+n; os.makedirs(d,exist_ok=True); t=time.time()
        for f in fs:
            p='%s/%02d.png'%(d,f)
            if os.path.exists(p) and not os.environ.get('AGAIN'): continue
            if n[0]=='e': kit.ZN=256; kit.setup(res,sm)
            else: scene(res,sm,2.7)
            try: OBJ[n](f+(.5 if n[0]=='e' else .35)); render(p)
            except Exception: traceback.print_exc(); break
        print(n,round(time.time()-t,1),flush=True)
