from walk import *
D='/tmp/w/h/neon/';d=np.load(D+'sub.npz');w=np.load(D+'weld.npz');V,F,src=d['V'],d['F'],d['src'];col=w['col'][src];pc=w['L'][src];c=V[F].mean(1);x,y,z=c.T;ax_=np.abs(x);p=np.c_[ax_,y,z]
NAMES=['SKIRT','BODY','HEAD','TAIL','TABARD','GL','GR','PL','PR','LAMP','TL','TR'];SKIRT,BODY,HEAD,TAIL,TABARD,GL,GR,PL,PR,LAMP,TL,TR=range(12);n=12
lum=col.mean(1);R,G,B=col.T;blue=(B>R*1.35)&(lum<.12);skin=(R-B>.10)&(lum>.22);green=(G>R*2)&(G>B*1.6)&(lum>.12);grey=(np.abs(R-B)<.03);brown=(R>B*1.8)&(lum<.35)&~skin
def sd(p,a,b):a,b=np.array(a),np.array(b);u=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-(a+u[:,None]*(b-a)),axis=1),u
hip,kne,ank=(.090,.85,.0),(.100,.47,.01),(.108,.10,-.03);leg=np.minimum(sd(p,hip,kne)[0],sd(p,kne,ank)[0]);sh,el,wr=(.17,1.31,-.03),(.292,1.125,-.01),(.44,.955,.07);da,ua=sd(p,sh,el);df,uf=sd(p,el,wr);fd=(p-np.array(el))@(np.array(wr)-np.array(el))/np.linalg.norm(np.array(wr)-np.array(el))
seed=np.full(len(F),-1);put=lambda m,k:seed.__setitem__(m&(seed<0),k)
# hair, head
put(blue&(z<-.115)&(y>.6)&(y<1.60),TAIL);put(blue&(y>1.61)&(z<-.05),TAIL);put((z>-.045)&(y>1.60)&(ax_<.06),HEAD);put((y>1.63),TAIL)
put(skin&(y>1.40)&(ax_<.09),HEAD);put(blue&(y>1.44)&(y<1.60)&(z>-.06)&(ax_<.10),HEAD);put(blue&(z>.03)&(y>1.3),HEAD)
# lamp
put(np.isin(pc,[10,15,16,20,5,41,43,28,36,37,39]),LAMP);put(green&(x>.13)&(y>.80)&(y<1.0)&(z>.05),LAMP)
# arms
put((ax_>.335)&(y>.78)&(y<1.16)&(fd>.045),GL);put((ax_>.325)&(y>1.10),GL)
put((ax_>.185)&(y>1.235)&(da>.055)&(ua<.75),PL);put((ax_>.12)&(ax_<.30)&(y>1.40),PL);put((ax_>.092)&(y>1.385)&(ax_<.17)&grey,PL);put((ax_>.118)&(y>1.325)&~blue,PL);put((ax_>.20)&(ax_<.31)&(y<1.215)&(y>1.12),BODY)
seed[(seed==GL)&(x<0)]=GR;seed[(seed==PL)&(x<0)]=PR
# cloth
put((lum>.30)&(ax_<.062)&(z>.07)&(y<.97)&(y>.50)&grey,TABARD)
put((y<.215)&(leg<.12),BODY);put((leg<.066)&(y<.80),BODY);put((leg<.085)&(y<.44)&grey,BODY)
put((y<.80)&(leg>.135)&(y>.17),SKIRT);put(brown&(y<.85)&(leg>.10),SKIRT)
put((ax_<.12)&(y>1.0)&(y<1.36)&(z>-.10),BODY);put((ax_<.09)&(y>1.34)&(y<1.40)&grey&(z>-.08),BODY);put((da<.045)&(ua>.55)&(ua<.95),BODY)
put((z<-.02)&(ax_<.13)&(y<.925)&(y>.8),SKIRT);put((z<-.02)&(ax_<.13)&(y>.945)&(y<1.1),BODY);put((lum<.055)&(ax_>.10)&(y<.94)&(y>.78)&(ax_<.26)&~blue,SKIRT);put(brown&(y<.95)&(ax_>.09),SKIRT);tas=grey&(lum>.10)&(ax_>.145)&(y>.768)&(y<1.07)&(ax_<.27);put(tas&(x>0)&(z<.05),TL);put(tas&(x<0),TR)
L,g=walk(V,F,col,seed,n);L=tidy(F,L,g,n);
m=np.isin(L,[TL,TR]);L[m&((da<.09)|(df<.11))&(ax_>.255)&(y>.93)&(z>-.12)]=BODY;L[m&(z<-.165)]=TAIL;
from scipy.spatial import cKDTree
fl=np.flatnonzero(L==TABARD);dd,_=cKDTree(c[fl]).query(c);L[np.isin(L,[SKIRT,BODY])&(dd<.014)&(ax_<.080)&(z>.095)&(y<.975)]=TABARD
L=tidy(F,L,g,n,60,3)
np.save(D+'L.npy',L);print(dict(zip(NAMES,np.bincount(L,minlength=n))))
pal=np.array([[.95,.9,.65],[.35,.5,.9],[.95,.6,.5],[.7,.25,.75],[.9,.9,.95],[.9,.45,.2],[.9,.45,.2],[.2,.85,.4],[.2,.85,.4],[.95,.2,.3],[.2,.8,.85],[.2,.8,.85]])
if __name__=='__main__':
    k=np.isin(L,[BODY,TL,TR]);clay(V,F[k],pal[L[k]],[(90,0,.9,(0,.95,0)),(180,0,.9,(0,.95,0))],'/tmp/w/s/a1.jpg',W=420,H=560,cols=2)
    k=np.isin(L,[SKIRT,TABARD]);clay(V,F[k],pal[L[k]],[(0,0,.9,(0,.75,0)),(60,0,.9,(0,.75,0))],'/tmp/w/s/a2.jpg',W=420,H=560,cols=2)
    k=np.isin(L,[PL,PR,GL,GR,LAMP,TAIL]);clay(V,F[k],pal[L[k]],[(0,0,1.1,(0,1.1,0)),(180,0,1.1,(0,1.1,0))],'/tmp/w/s/a3.jpg',W=420,H=560,cols=2)
    Image.fromarray(np.concatenate([np.array(Image.open(f'/tmp/w/s/a{i}.jpg')) for i in(1,2,3)],1)).resize((1890,420)).save('/tmp/w/s/a.jpg',quality=88)
