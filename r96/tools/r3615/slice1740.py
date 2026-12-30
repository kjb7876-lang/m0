# 길게 잘라 놓는 소품(h_counter): 통째로 구운 새 그림·그림자를 옛 조각 자리대로 나눈다
import json,cv2,numpy as np,sys
O='/tmp/w/out1';N='h_counter';E=[-2.0,-.7,.7,2.0];P=json.load(open('/tmp/packs.json'));p=next(p for p in P if 'm4' in p['atlas']);src=cv2.imread('/home/user/m0/r96/runtime-text/'+p['atlas']['m4'][0],-1)
m=json.load(open(f'{O}/{N}.json'));im=cv2.imread(f'{O}/{N}.png',-1);s=2/m['k'];im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s!=1 else im
c=cv2.imread(f'{O}/{N}.cast.png',0);cx0,cy0,cx1,cy1=json.load(open(f'{O}/{N}.cast.json'))
for i,(a,b) in enumerate(zip(E[:-1],E[1:])):
    _,x,y,w,h,ox,oy=p['art'][f'm4/{N}_{i}'][:7];g=(a+b)/2;x0,y0=round(m['ox']*s+g*68-ox),round(m['oy']*s+g*34-oy);o=np.zeros((h,w,4),np.uint8);Y0,X0=max(0,y0),max(0,x0);q=im[Y0:y0+h,X0:x0+w];o[Y0-y0:Y0-y0+q.shape[0],X0-x0:X0-x0+q.shape[1]]=q
    old=src[y:y+h,x:x+w,3];print(i,'겹침',((o[...,3]>60)&(old>60)).sum()/((old>60).sum()));o[...,3]=np.minimum(o[...,3],old);o[o[...,3]==0]=0
    cv2.imwrite(f'{O}/{N}_{i}.png',o);json.dump({**m,'k':2,'w':w,'h':h,'ox':ox,'oy':oy},open(f'{O}/{N}_{i}.json','w'))
    u=(cx1-cx0)/c.shape[1];l=0 if i==0 else round((a-cx0)/u);r=c.shape[1] if i==2 else round((b-cx0)/u);cv2.imwrite(f'{O}/{N}_{i}.cast.png',c[:,l:r]);json.dump([round(cx0+l*u-g,3),cy0,round(cx0+r*u-g,3),cy1],open(f'{O}/{N}_{i}.cast.json','w'))
