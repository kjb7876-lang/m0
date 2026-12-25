from paths31 import OUT9,ART9,HERE9
exec(open(HERE9+'/mtest.py').read().split("if __name__=='__main__':")[0])
H=MO.Hum(K,dict(F=1,B=-1))
for v in 'SF':
    T,segs,fn,m=MO.death(H,v)
    for t in(.55,.59,.62,.70,.9,1.3,1.7,2.15):
        i=max(i for i,g in enumerate(segs) if t>=g[0]);V=segs[i][1];c=fn(t,i);Lq,Lp,W,P=K.solve(V,c);hw=P['wpn'][:2];G=MO.GP[V];h=P['handR'][:2];u=(W['wpn']@np.r_[K.d0,0.])[:2];off=(h-hw)-((h-hw)@u)*u
        print(v,t,V,'손',h.round(2),'자루 쥔 자리',hw.round(2),'손-자루 거리',round(float(np.hypot(*off)),3),'왼손',P['handL'][:2].round(2),'머리',P['head'][:2].round(2),'pl',np.ravel(c['pl']).round(2),'어깨R',P['armR'][:2].round(2),'팔꿈치R',P['foreR'][:2].round(2))
