"""옆그림 한 장짜리 몹(R3451~)의 원화를 512 화판으로: 발끝 488, 키 k 화소. dart(이름, 칸) → (가림막, 빛깔)"""
import numpy as np,cv2,sys
from PIL import Image,ImageDraw,ImageFilter
B='/tmp/w/wts/r96/runtime-text/assets/'
S={'mannequin':('r1188/shades/mannequin.webp',256,256,11),'paper-child':('r1545/shades/paper-child.webp',139,198,11),'mirror-shade':('r1545/shades/mirror-shade.webp',114,170,11),'informant':('r1545/shades/extra-informant.webp',129,189,11),
'clockwork':('r1189/shades/clockwork-legionary.webp',256,256,11),'clockhand':('r1189/shades/clockhand-warden.webp',256,256,11),'parade':('r1189/shades/parade-mannequin.webp',256,256,11),'fishhook':('r1189/shades/fishhook-manuscript.webp',256,256,11),
'trumpet':('r1545/shades/empty-sleeve-trumpet.webp',320,200,9),'furnace':('r200/shades/furnace-taxidermist.webp',115,205,11),'wire':('r1189/shades/wire-bound-dead.webp',256,256,11),
'gunner':('r380/mobs/dys-siege-gunner-v2-walk-d1.webp',256,320,12),'prism':('r380/mobs/dys-prism-stalker-v2-walk-d1.webp',256,320,12),'pulse':('r380/mobs/dys-pulse-raider-v2-walk-d1.webp',256,320,12),'disc':('r380/mobs/dys-disc-v2.webp',256,320,6),
'sac':('r380/mobs/dys-sacshell-v1.webp',240,224,12),'behemoth':('r380/mobs/dys-behemoth-v1.webp',256,256,8),'turnstile':('r380/mobs/reverse-ra-new-v1.webp',154,154,8),'stamp':('r380/mobs/reverse-rc-stamp-v1-right.webp',154,154,4)}
KH={'gunner':360,'behemoth':380,'stamp':300,'disc':200}
S['six']=('r1179/mobs/m081.webp',256,320,4)   # 여섯 물건의 그림자(R3455)
for _i in range(1,15):S.update({'tm%02d%s'%(_i,k):('r1463/tm/%02d/%s.webp'%(_i,f),320,320,n) for k,f,n in (('f','walk_down4',4),('b','walk_up4',4),('s','idle_side4',4),('a','atk_side6',6),('d','atk_down6',6))})   # 감정의 탑(R3454)
for _k,_p in (('cc','r1390/01-core-carrier-executor'),('sg','r1395/109-hando01-dependence-signal-devourer'),('sr','r1395/114-hando03-spirit-sword-replica')):S.update({'%s%s'%(_k,k):('%s/%s.webp'%(_p,f),512,512,n) for k,f,n in (('f','walk_down4',4),('b','walk_up4',4),('s','walk_side6',6),('a','atk_side6',6))})   # R3453 'cc%s'
for _k,_p in (('u57','159-kair09-upper-gatekeeper-57'),('u58','166-kair10-upper-gatekeeper-58'),('u59','173-kair02-upper-gatekeeper-59')):S.update({_k+k:('r1395/%s/%s.webp'%(_p,f),512,512,n) for k,f,n in (('f','walk_down4',4),('b','walk_up4',4),('s','walk_side6',6),('a','atk_side6',6))})   # 상위수문장(R3456)
def canvas(n,f=0,ref=None):
    p,w,h,c=S[n];im=Image.open(B+p).convert('RGBA');q=im.crop(((f%c)*w,(f//c)*h,(f%c)*w+w,(f//c)*h+h));r=im.crop((((ref or 0)%c)*w,((ref or 0)//c)*h,((ref or 0)%c)*w+w,((ref or 0)//c)*h+h))
    bb=r.getbbox();k=min(KH.get(n,340)/(bb[3]-bb[1]),440/(bb[2]-bb[0]));a=np.asarray(q).astype(np.float32);al=a[...,3:]/255
    # 빛깔을 가장자리 밖으로 번지게 한 뒤 키운다(흰 테 없음)
    a=np.concatenate([a[...,:3]*al,al],-1);W,H=int(w*k),int(h*k);b=cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC);b=np.clip(b,0,255);O=np.zeros((512,512,4),np.float32);ox=int(256-(bb[0]+bb[2])/2*k);oy=int(488-bb[3]*k)
    y0,x0=max(0,oy),max(0,ox);y1,x1=min(512,oy+H),min(512,ox+W);O[y0:y1,x0:x1]=b[y0-oy:y1-oy,x0-ox:x1-ox];rgb=O[...,:3]/np.maximum(O[...,3:],1e-3);m=O[...,3]>.55
    return m,np.clip(rgb,0,255)
def dart(n,f=0,ref=None,er=2.2):
    from scipy.ndimage import distance_transform_edt as edt
    m,rgb=canvas(n,f,ref);e=edt(m)>er;ix=edt(~e,return_distances=False,return_indices=True);return m,rgb[ix[0],ix[1]].astype(np.float32)
if __name__=='__main__':
    L=[x.split(':') for x in sys.argv[2:]];z=int(np.ceil(len(L)/2));W=Image.new('RGB',(1024,512*z))
    for i,(n,f) in enumerate(L):
        m,g=canvas(n,int(f));q=np.where(m[...,None],g,(110,112,120)).astype(np.uint8);t=Image.fromarray(q);d=ImageDraw.Draw(t)
        for v in range(50,512,50):
            d.line((v,0,v,511),fill=(70,150,160) if v%100 else (230,220,60));d.line((0,v,511,v),fill=(70,150,160) if v%100 else (230,220,60));d.text((v+1,1),str(v),fill=(255,255,255));d.text((1,v+1),str(v),fill=(255,255,255))
        d.text((6,490),n+' '+f,fill=(255,255,0));W.paste(t,((i%2)*512,(i//2)*512))
    W.save(sys.argv[1],quality=90)
