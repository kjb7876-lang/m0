"""대수문장 01 원화 다듬기: 바탕에서 묻어온 희뿌연 얼룩을 지우고, 배경을 뗄 때 뚫린 작은 구멍(빛나는 틈·팔의 밝은 점)을 메우고, 살짝 또렷하게. clean.py → art/_v.png"""
from paths30 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from gcut import *
from scipy.ndimage import binary_fill_holes,binary_opening,binary_dilation
A=ART9+'/'
def lab(a):return cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
def fix(v,out=True):
    a=np.asarray(Image.open(A+v+'.png').convert('RGBA')).astype(np.float32).copy();a[930:]=0;H,W=a.shape[:2]      # 930 아래는 바닥 그림자
    al=a[...,3];L=lab(a);chroma=np.hypot(L[...,1]-128,L[...,2]-128)
    # 얼룩: 덜 불투명하고 빛깔이 없는 밝은 자리. 진한 몸에서 이어진 것도 문턱 아래면 지운다
    st=(al<236)&(al>0)&(chroma<13)&(L[...,0]>95);k=np.clip((al-200)/40,0,1);a[...,3]=np.where(st,0,np.where(al<236,al*np.clip((al-70)/120,0,1),al))
    m=a[...,3]>90;l,n=cc(m,np.ones((3,3)));z=np.bincount(l.ravel());z[0]=0;m2=np.isin(l,np.where(z>=60)[0]);a[...,3]*=m2
    # 구멍 메우기: 몸 안에 갇힌 작은 빈 자리
    f=a[...,3]>140;h=binary_fill_holes(f)&~f;l,n=cc(h);z=np.bincount(l.ravel());z[0]=0;s=np.isin(l,np.where((z>0)&(z<210))[0]);s=binary_dilation(s,iterations=2)&binary_fill_holes(f)
    im=cv2.inpaint(np.clip(a[...,:3],0,255).astype(np.uint8),s.astype(np.uint8),3,cv2.INPAINT_TELEA).astype(np.float32);a[s,:3]=im[s];a[s,3]=255
    a=bleed(a);q=a[...,:3];g=cv2.GaussianBlur(q,(0,0),1.2);q=q+(q-g)*(.55 if v!='C' else 0.);a[...,:3]=np.clip(q,0,255)
    if out:Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA').save(A+'_'+v+'.png')
    return a,st,s
if __name__=='__main__':
    V=sys.argv[1:] or ['S','SR','SA','F','FA','B','BA','C'];T=[]
    for v in V:
        a,st,s=fix(v);print(v,'얼룩',int(st.sum()),'메운 구멍',int(s.sum()))
