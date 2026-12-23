"""타락천사 기사 4판 — 원화에서 큰 조각을 통째로 뜬다: 날개 두 겹(깃면), 비늘띠, 앞다리 갑옷판"""
import numpy as np, cv2
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from knight_art import S,F,A,SW,cut,even,sharpen,lum
from swatch import Art
from paths import ART,OUT
D=ART+'/SW-2D-R1395_029_'
WD=Art(D+'walk_down4_r1.png',512,0);WU=Art(D+'walk_up4_r1.png',512,0);AD=Art(D+'atk_down6_r1.png',512,2)
P=lambda s:[tuple(map(float,q.split(','))) for q in s.split()]
def biggest(m,t=.4):
    lab,n=nd.label(m>t)
    if n<2:return m
    k=1+np.argmax(nd.sum(m>t,lab,range(1,n+1)));return m*nd.binary_dilation(lab==k,iterations=2)
# ---- 날개: 바깥 겹(밝은 덮깃+긴 칼깃) 과 안쪽 겹(어두운 둘째 칼깃+날개 팔)
OUT_IN=P("392,72 384,92 372,97 352,104 340,112 330,118 322,132 316,145 311,138 307,150 304,171 299,160 297,176 294,196 292,216 288,214 284,206 277,221 272,210 266,198 262,190 262,210 256,235 251,226 246,248 241,273 236,250 232,248 229,262 225,280 220,298 224,328 217,320 215,345 211,372 206,395 207,420 208,445 207,470 209,500 213,538 196,560 176,590 170,600 164,660")
OUTPOLY=OUT_IN+P("40,670 40,50 392,50")
def saw(pts,teeth,side):
    """잘린 자리를 곧은 칼자국 대신 깃 끝처럼 들쭉날쭉하게. teeth (길이, 깊이) 되풀이, side 안쪽 방향 부호"""
    q=np.array(pts,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];o=[];t=0.;k=0
    at=lambda x:np.array([np.interp(x,L,q[:,0]),np.interp(x,L,q[:,1])])
    while t<L[-1]:
        w,d=teeth[k%len(teeth)];p=at(t);r=at(min(t+w,L[-1]));n=np.array([-(r-p)[1],(r-p)[0]]);n/=np.linalg.norm(n)+1e-9;o+=[tuple(p),tuple(p+(r-p)*.78+n*side*d)];t+=w;k+=1
    return o+[tuple(q[-1])]
IN_CUT=saw(P("322,452 344,440 350,424 358,406 366,392 362,374 355,356 351,340 364,332 380,326 390,315 396,303 412,294 428,284 442,274 452,262"),((9,6),(7,3),(11,8),(6,3),(10,5)),-1)
INPOLY=P("392,72 384,92 372,97 352,104 335,116 318,138 306,168 294,200 284,206 262,205 250,230 238,258 228,285 222,315 214,350 208,385 204,415 206,440 214,432 226,478 262,482 300,470")+IN_CUT+P("440,238 400,205 380,170 396,70")
def sheet(poly,x0,y0,x1,y1,feather=1.0,src=A):
    k=4;im=Image.new('L',((x1-x0)*k,(y1-y0)*k),0);ImageDraw.Draw(im).polygon([((x-x0)*k,(y-y0)*k) for x,y in poly],fill=255)
    m=np.asarray(im.resize((x1-x0,y1-y0),Image.BOX)).astype(np.float32)/255;m=cv2.GaussianBlur(m,(0,0),feather*.6)
    c=src.fill[y0:y1,x0:x1].copy();a=src.al[y0:y1,x0:x1]/255.;return c,np.clip(m*a,0,1).astype(np.float32)
SHEETS={'wOut':(OUTPOLY,56,52,396,660),'wIn':(INPOLY,196,60,476,488)}
def wing(n):
    """날개 한 겹: 원화 색 그대로. 안쪽 겹은 바깥 겹에 가려 있던 왼쪽 끝을 이웃한 어두운 깃 색으로 메운다"""
    poly,*b=SHEETS[n];c,m=sheet(poly,*b);m=biggest(m)
    if n=='wIn':
        x0,y0,x1,y1=b;_,o=sheet(OUTPOLY,*b);o=cv2.dilate((o>.3).astype(np.uint8),np.ones((9,9),np.uint8));fill=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),o,5,cv2.INPAINT_TELEA).astype(np.float32);w=cv2.GaussianBlur(o.astype(np.float32),(0,0),2)[...,None];c=c*(1-w)+fill*.82*w
    return c,m
# ---- 비늘띠: 뿌리(가운데 줄)→끝(자락). u 0 위쪽(앞 띠 밑) · 1 아래쪽(톱니)
def B(p,w,sz,fl=0,**k):return dict(p=S(p,w),sz=sz,fl=fl,t=k.pop('t',104),k=k.pop('k',.18),**k)
LAME={
 'lA':B([(554,515),(541,529),(526,539),(511,550),(502,560)],[11,12,12,11,8],(64,176),thr=36),
 'lB':B([(555,534),(541,548),(526,558),(510,570),(500,582)],[11,12,13,12,8],(64,184),thr=36),
 'lC':B([(551,560),(536,576),(519,590),(501,601),(484,615),(473,631)],[12,13,14,14,12,8],(72,256),thr=36),
 'lD':B([(550,590),(534,606),(513,621),(496,635),(484,650)],[12,14,14,13,9],(72,224),thr=36),
 'lM1':B([(455,655),(438,669),(421,680),(404,692),(384,709)],[11,12,12,11,8],(64,216),thr=36),
 'lM2':B([(455,679),(437,694),(419,705),(401,716),(384,727)],[11,12,12,12,9],(64,216),thr=36),
 'lM3':B([(438,704),(419,716),(400,727),(380,736),(360,741)],[11,12,12,12,9],(64,208),thr=36),
 'lM4':B([(421,727),(401,744),(379,752),(353,757),(327,763)],[12,14,14,13,8],(72,248),thr=36),
 'lM5':B([(413,755),(392,771),(366,778),(339,784),(312,796),(285,816),(257,837)],[13,14,14,14,12,9,4],(72,416),thr=36),
 'lT1':B([(437,640),(415,668),(389,695),(361,718),(333,738),(297,757)],[9,11,12,12,11,5],(64,416),thr=30),
 'lR2':B([(617,609),(640,621),(663,633),(683,648),(702,664),(720,700)],[10,12,12,11,9,4],(64,320),fl=1,thr=36),
 'lR0':B([(556,500),(578,521),(601,537),(624,553)],[9,11,11,8],(64,216),fl=1,thr=34),
 'lR1':B([(561,478),(586,503),(609,522),(634,558)],[9,11,11,6],(64,240),fl=1,thr=34),
 'lN1':B([(484,303),(458,313),(433,330),(408,349),(393,366)],[11,14,14,12,7],(80,264),thr=40),
 'lN2':B([(499,334),(467,346),(434,361),(404,381),(376,404)],[10,13,14,12,6],(72,328),thr=40),
 'lN3':B([(497,352),(470,367),(445,380),(416,398)],[11,13,13,8],(72,232),thr=40),
 # 팔: 윗팔에 겹겹이 걸친 톱니판 넷, 아래팔 감은 띠 둘, 손목 덮개
 'lU1':B([(484,304),(469,309),(455,313),(442,321),(428,334)],[8,12,13,12,7],(80,208),thr=40),
 'lU2':B([(500,342),(486,345),(471,349),(458,354),(447,360)],[8,12,13,11,7],(80,192),thr=40),
 'lU3':B([(466,369),(450,371),(434,376),(419,384),(405,395)],[6,10,11,9,5],(72,216),thr=40),
 'lU4':B([(456,386),(441,390),(427,395),(413,401),(400,411)],[7,9,9,8,5],(64,200),thr=40),
 'lF1':B([(438,433),(425,433),(411,438),(399,445),(388,454),(379,466)],[6,6.5,7,7,6,3],(48,232),thr=40),
 'lF2':B([(421,459),(409,463),(400,470),(391,482)],[6,7,7,5],(48,152),thr=40),
 'lF3':B([(413,522),(405,514),(395,512),(383,520)],[9,10,10,8],(72,136),thr=40),
 'lK1':B([(561,364),(541,377),(521,391),(498,407)],[10,12,12,8],(64,200),thr=36),
 'lK2':B([(557,391),(537,405),(517,419),(497,437)],[9,11,11,8],(64,200),thr=36),
}
from swatch import spline
from knight_art import matte,trim
def cutlame(n):
    q=LAME[n];c,a,L=A.strip(q['p'],q['sz']);H,W=a.shape
    if q['fl']:c=c[:,::-1];a=a[:,::-1]
    l=cv2.GaussianBlur(lum(c).astype(np.float32),(0,0),1.3);m=(a/255.).astype(np.float32);u=(np.arange(W)+.5)/W
    # 아래 톱니: 가운데에서 아래쪽으로 내려가다 어두운 틈을 만나면 끊는다. 위쪽은 앞 띠 밑으로 들어가므로 그대로 둔다
    on=(l>q.get('thr',36))&(m>.4);mid=int(W*.52);b=np.zeros_like(on)
    for r in range(H):
        row=on[r];k=mid
        while k<W and (row[k] or row[k:min(W,k+3)].any()):k+=1
        b[r,:k]=1
    e=b.sum(1).astype(float);e=nd.median_filter(e,7);e=np.maximum(e,W*.66)
    for g in (range(1,H),range(H-2,-1,-1)):   # 톱니는 살리되 한 줄에 1.6칸 넘게 튀지 않는다(빗살처럼 갈라진 홈 막기)
        for r in g:nb=e[r-1] if g.step>0 else e[r+1];e[r]=min(max(e[r],nb-1.6),nb+1.6)
    e=np.minimum(nd.gaussian_filter1d(e,.8),W-1.);x=np.arange(W)[None]+.5
    mm=np.clip(e[:,None]-x+.5,0,1);v=(np.arange(H)+.5)/H
    tipL=np.clip((x/W-np.interp(v,[0,.72,.9,1],[-.1,-.1,.14,.46])[:,None])*W*.5+.5,0,1);tipR=np.clip((np.interp(v,[0,.80,.93,1],[1.1,1.1,.86,.54])[:,None]-x/W)*W*.5+.5,0,1)
    m=biggest(m*mm*tipL*tipR);c=even(c,np.maximum(m,1e-3),q['t'],q['k'],con=1.06);return sharpen(c,.35,.9),m
# ---- 앞다리: 허벅지판→무릎→정강이→발목 한 장
LEG=dict(p=S([(245,291),(245,318),(244,345),(243,370),(242,395),(242,420),(243,443),(243,458)],[20,21.5,22,19,17.5,15.5,14,15]),sz=(112,432))
LEGB=dict(p=S([(236,366),(238,380),(241,395),(242,410),(243,424)],[17,17,15,13,12]),sz=(96,176))
def strip_raw(src,q,t=100,k=.25,sh=.6):
    c,a,L=src.strip(q['p'],q['sz']);m=np.ones(a.shape,np.float32);return sharpen(even(c,m,t,k),sh,1.2),m
if __name__=='__main__':
    im=Image.new('RGB',(2000,1500),(60,96,72));d=ImageDraw.Draw(im);x=4;y=4
    def put(c,m,n,s=1):
        global x,y
        h,w=m.shape
        if x+w+6>2000:x=4;y+=460
        im.paste(Image.fromarray(np.clip(c*1.3,0,255).astype(np.uint8)),(x,y+12),Image.fromarray((m*255).astype(np.uint8)));d.text((x,y),n,fill=(255,255,0));x+=w+8
    for n in LAME:put(*cutlame(n),n)
    put(*strip_raw(WD,LEG),'leg');y+=460;x=4
    for n in SHEETS:put(*wing(n),n)
    im.save(OUT+'/art4.jpg',quality=92)
