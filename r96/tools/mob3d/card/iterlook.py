# python iterlook.py <번호> …  : look 이 든 판을 찍은 화면(film/gate<번호>-new)과 2D 를 다시 견줘 남은 차이만큼 looks/<번호>.json 을 고친다
import sys,json;sys.path[:0]=['/tmp/w','/tmp/w/kit/card']
import numpy as np,cv2,gst
from card3 import *
import make3,make4
Q=[8,25,50,75,95]
for n in map(int,sys.argv[1:]):
    M=make4 if n in make4.O else make3;D=make4.R[n][7] if M is make4 else make3.dirof(n);p=f'/tmp/w/looks/{n}.json';L=json.load(open(p));r=gst.run(f'gate{n}');A,B=r['2d'][0],r['new'][0]
    s=clean(cell(D,'walk_side6',0));m=s[...,3]>200;lum=lambda a:np.percentile((a[...,:3].astype(np.float32)@np.float32([.2126,.7152,.0722]))[m],Q);kw=dict(cool=M.COOL.get(n,.72),rima=.05);T=M.TONE.get(n,(.76,1.,.89))
    now=lum(paint(s,*T,L=L,**kw));raw=dict(L);raw['curve']=[[0,255],[0,255]];x=lum(paint(s,*T,L=raw,**kw));g=float(np.clip(np.polyfit(now,B[:5],1)[0],.5,2.));y=np.maximum.accumulate(np.clip(now+(A[:5]-B[:5])*.9/g,10,None));y=np.minimum(y,x*1.0+34)
    L['curve']=[[0.]+[round(float(v),1) for v in x]+[255.],[round(max(11.,float(y[0])*.85),1)]+[round(float(v),1) for v in y]+[round(float(min(255.,y[-1]+(255-x[-1])*.6)),1)]];L['sat']=round(float(np.clip(L['sat']*np.clip(A[5]/B[5],.6,1.2),.4,1.1)),3);L['hue']=round(float(np.clip(L.get('hue',0)+np.clip((A[6]-B[6]+180)%360-180,-10,10)*.8,-16,16)),1);json.dump(L,open(p,'w'));print(n,'g %.2f'%g,'채도',L['sat'],'색상',L['hue'],'2D',A[:5].round(),'3D',B[:5].round(),L['curve'])
