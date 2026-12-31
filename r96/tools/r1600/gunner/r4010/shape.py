"""Face Lab surface -> 기억사수 face: long lower face, wider mouth, nose wings, brow ridge. units: half face width, eye line y=0"""
import json,numpy as np
def tri(f):
    o=[]
    for q in f:
        for k in range(1,len(q)-1):o.append((q[0],q[k],q[k+1]))
    return np.array(o)
G=lambda x,c,s:np.exp(-.5*((x-c)/s)**2)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
A=.138
def warp(V,P):
    V=V.copy();x,y,z=V.T;s=np.sign(x);ax=abs(x)
    k=P.get('squint',.17)*np.exp(-(y/.19)**4)*np.exp(-((ax-.55)/.36)**4);y=y*(1-k)-.02*k
    u=np.maximum(-y,0);y=np.where(y<0,-(u+P.get('A',A)*u*u),y)
    my=P.get('my',-1.045);x=x*(1+P.get('mw',.26)*G(y,my,.11)*(1-ss(.34,.75,ax)))
    # the middle line is redrawn: straight bridge, a real underside, lips with a shelf below. LAB = what the tool gave there
    LY=[-1.7,-1.6,-1.4,-1.2,-1.1,-1.05,-1.0,-.9,-.8,-.75,-.7,-.66,-.62,-.58,-.5,-.4,-.2,0];LZ=[-.26,-.194,-.087,-.061,.003,.023,.052,.081,.137,.167,.189,.207,.215,.203,.136,.077,.015,.0]
    TY=[-1.7,-1.62,-1.52,-1.42,-1.28,-1.2,-1.14,-1.09,-1.045,-1.0,-.94,-.88,-.80,-.75,-.72,-.68,-.63,-.58,-.5,-.4,-.2,0]
    TZ=P.get('prof',[-.27,-.13,-.045,-.02,-.055,-.04,.022,.040,.012,.040,.045,.030,.030,.060,.120,.178,.200,.186,.142,.095,.022,.0])
    from scipy.interpolate import PchipInterpolator as PI
    yy=np.clip(y,-1.7,0);D=PI(TY,TZ)(yy)-PI(LY,LZ)(yy);lip=ss(-.78,-.90,y)
    fn=np.exp(-(ax/np.interp(y,[-.74,-.62,-.4,0],[.15,.105,.085,.08]))**2.4);fl=np.clip(1-(ax/np.interp(y,[-1.7,-1.3,-1.05,-.85],[.42,.46,.40,.34]))**2,0,1)**1.2
    front=ss(-.55,-.35,z);z=z+D*(fn*(1-lip)+fl*lip)*front
    # nose wings: ellipsoids melted into the ridge, so that the crease behind them comes from the meeting of two forms
    wx,wy,r=P.get('wx',.112),P.get('wy',-.672),P.get('wr',(.074,.064,.100));c0=P.get('wz',-.030)
    q=1-((ax-wx)/r[0])**2-((y-wy)/np.where(y>wy,r[1]*1.5,r[1]))**2;w=c0+r[2]*np.sqrt(np.maximum(q,0));k=P.get('wk',.022);on=(q>0)&(z>-.35)
    d=np.clip(.5+.5*(w-z)/k,0,1);z=np.where(on,z*(1-d)+w*d+k*d*(1-d)*np.clip(q*4,0,1),z)
    # brow ridge over the eye, hollow at the inner corner
    z=z+P.get('ridge',.030)*G(y,.215,.060)*ss(.10,.22,ax)*(1-ss(.62,.85,ax))
    # cheekbone and the hollow under it
    z=z+P.get('bone',.012)*G(ax,.66,.13)*G(y,-.40,.11)-P.get('hollow',.020)*G(ax,.58,.13)*G(y,-.86,.17)
    # lower lip shelf, chin ball
    z=z+P.get('chin',.0)*G(ax,0,.17)*G(y,-1.42,.10)-P.get('sulcus',.0)*G(ax,0,.16)*G(y,-1.22,.045)
    j=P.get('jawin',.045);x=x*(1-j*ss(-.75,-1.35,y))
    return np.stack([x,y,z],1)
def parts(fn,P):
    d=json.load(open(fn));o={}
    for a in d['objs']:o[a['name']]=(warp(np.array(a['v']),P),tri(a['f']),np.array(a['uv']) if a.get('uv') else None)
    o['rims']=[warp(np.array(r)[:,:3],P) for r in d['rims']];return o
