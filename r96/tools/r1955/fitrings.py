"""옆모습 고리를 원화 윤곽(위·아래 꺾은선)에 딱 닿게 고친다 → rings_S.json"""
import json
import horngeo as geo;from horngeo import *
import cv2
U=np.array([(236,373),(268,388),(284,425),(312,436),(345,455),(378,478),(405,490),(428,503),(500,527),(562,552),(625,575),(690,592),(752,596),(800,605),(880,630),(950,641),(1020,660),(1110,670),(1205,658),(1260,638),(1300,626),(1345,612),(1390,592),(1440,560),(1530,490)],float)
L=np.array([(178,496),(222,499),(240,503),(258,526),(285,556),(318,580),(345,613),(378,624),(432,657),(480,688),(535,729),(565,770),(590,810),(650,850),(725,903),(775,975),(820,997),(880,1066),(960,1160),(1030,1250),(1062,1345),(1130,1420),(1185,1515),(1240,1580),(1330,1650)],float)
def sd(P,E,s):   # 꺾은선 바깥(+)으로 얼마나 나갔나
    a,b=E[:-1],E[1:];d=b-a;l=np.linalg.norm(d,axis=1);n=np.stack([d[:,1],-d[:,0]],1)/l[:,None]*s;t=np.clip(((P[:,None]-a)*d).sum(-1)/(l*l),0,1);q=a+t[...,None]*d;v=P[:,None]-q;D=np.linalg.norm(v,axis=2);j=D.argmin(1);k=np.arange(len(P));return D[k,j]*np.sign((v[k,j]*n[j]).sum(-1))
R=np.array(geo.S_R,float);th=np.linspace(0,2*np.pi,180,endpoint=False)
for it in range(6):
    for i,r in enumerate(R):
        if r[0]<.025 or r[0]>.95:continue
        u1,u2=unit(r[None,1:]);u1,u2=u1[0],u2[0];P=r[1:3]+np.outer(np.cos(th)*r[3],u1)+np.outer(np.sin(th)*r[4],u2);ou=sd(P[np.cos(th)>.2],U,1).max();ol=sd(P[np.cos(th)<-.2],L,-1).max()
        if r[0]>.86:ou=max(ou,0);ol=max(ol,0)
        r[1:3]+=u1*(-ou+ol)/2*.8;r[3]-=(ou+ol)/2*.8;r[4]=min(r[4],r[3]*.9)
    print(it,round(np.abs(R[:,3]-np.array(geo.S_R)[:,3]).max(),1))
json.dump(R.round(2).tolist(),open(HERE+'/rings_S.json','w'))
