# 빈자리 위에 모인 살색 물감: 넓은 붓 자국이 겹쳐 달걀꼴이 되다 말았다(이목구비 없음). 모델 대신 붓 자국을 바로 그린다
import json,math,numpy as np;from PIL import Image,ImageDraw,ImageFilter
S=6;W,H=46,58;w,h=W*S,H*S;r=np.random.RandomState(12);im=Image.new('RGBA',(w,h),(0,0,0,0));C=((150,112,92),(172,132,108),(128,92,76),(186,148,122),(142,100,80))
def dab(cx,cy,l,b,a,c):
    n=11;d=ImageDraw.Draw(im)
    for i in range(n):
        v=(i/(n-1)-.5)*b;e0,e1=r.uniform(-.16,.10)*l,r.uniform(-.10,.18)*l;bow=.10*l*(1-(2*i/(n-1)-1)**2);P=[]
        for t in np.linspace(0,1,9): u=-l/2+e0+(l+e1-e0)*t;q=v+bow*math.sin(math.pi*t)*.5;P.append((cx+u*math.cos(a)-q*math.sin(a),cy+u*math.sin(a)+q*math.cos(a)))
        k=1+r.uniform(-.10,.10);d.line(P,fill=tuple(int(min(255,z*k)) for z in c)+(255,),width=int(b/n*1.9),joint='curve')
cx,cy=w*.5,h*.45
for i in range(18):
    t=i*2.4;q=math.sqrt((i+.5)/18);dab(cx+q*w*.235*math.cos(t),cy+q*h*.255*math.sin(t),w*r.uniform(.24,.36),w*r.uniform(.10,.15),r.uniform(-.95,-.35),C[i%5])
d=ImageDraw.Draw(im)
for x,l in((.40,.16),(.58,.11)): d.line([(w*x,h*.70),(w*x,h*(.72+l))],fill=C[0]+(255,),width=int(S*1.9));d.ellipse((w*x-S*1.4,h*(.72+l)-S*1.4,w*x+S*1.4,h*(.72+l)+S*1.8),fill=C[1]+(255,))
im=im.resize((W,H),Image.BOX);a=np.asarray(im).astype('f4');A=a[...,3:]/255;a[...,3:]=np.clip((A-.30)/.40,0,1)*255;im=Image.fromarray(a.astype('u1'),'RGBA');bb=im.getchannel('A').getbbox();im=im.crop(bb);W,H=im.size
for n in 'n': im.save(f'/tmp/w/bl/fin/re_smudge_{n}.png');json.dump({'name':f're_smudge_{n}','k':2,'w':W,'h':H,'ox':W/2,'oy':H+1.02*41.64*2,'lo':[-.2,-.05,1.02],'hi':[.2,.05,1.7]},open(f'/tmp/w/bl/fin/re_smudge_{n}.json','w'))
im.resize((W*6,H*6),0).save('/tmp/w/smudge.png');print(W,H)
