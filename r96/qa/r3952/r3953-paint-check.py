# R3953 이름과 원화에 있는 색이 입체 모델에도 있는가: 불길 속의 용의 불씨, 입양기억 청람잔영의 남빛. 모델 안 그림과 겉칠을 같은 자리끼리 잰다.
import io,json,re,struct,sys,colorsys
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[2];S=(R/'client-source/mob-3d-hf-r1410.js').read_text(encoding='utf8')
bad=0;n=0
def ok(c,m,x=''):
    global bad,n;n+=1
    if not c:bad+=1;print('FAIL',m,x)
lum=lambda p:.3*p[0]+.59*p[1]+.11*p[2]
def hsv(p):return colorsys.rgb_to_hsv(*[c/255 for c in p])
def load(kind):
    row=re.search(r'^\s*'+kind+r':\{.*$',S,re.M).group(0);d=(R/'runtime-text'/re.search(r"glb:'([^']+)'",row).group(1)).read_bytes()
    k=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+k]);b=d[28+k:];v=j['bufferViews'][j['images'][0]['bufferView']];o=v.get('byteOffset',0)
    old=Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB');m=re.search(r"paint:'([^']+)'",row);f=R/'runtime-text'/m.group(1) if m else None
    ok(bool(f and f.exists()),kind+' 겉칠이 있다')
    ok(bool(f and f.exists() and f.stat().st_size<=200000),kind+' 겉칠이 가볍다(20만 바이트 이하)')
    if f:
        for q in('runtime-inputs.json','runtime-manifest.json'):ok(m.group(1) in (R/q).read_text(encoding='utf8'),kind+' '+q)
    new=Image.open(f).convert('RGB') if f and f.exists() else old;ok(new.size==old.size,kind+' 크기가 같다')
    w,h=old.width//8,old.height//8;px=lambda im:[tuple(t) for t in zip(*[iter(im.resize((w,h),Image.BOX).tobytes())]*3)]
    P,Q=px(old),px(new);z=[(p,q) for p,q in zip(P,Q) if lum(p)>16];return z   # 빈 자리는 뺀다
def rank(z):
    a=[lum(p) for p,_ in z];b=[lum(q) for _,q in z];rk=lambda a:{i:r for r,i in enumerate(sorted(range(len(a)),key=a.__getitem__))};x,y=rk(a),rk(b);N=len(a);return 1-6*sum((x[i]-y[i])**2 for i in range(N))/(N*(N*N-1))
z=load('emberDragon');fire=lambda q:(lambda h,s,v:h<.12 and s>.6 and v>.35)(*hsv(q))
f0=sum(fire(p) for p,_ in z)/len(z);f=sum(fire(q) for _,q in z)/len(z)
ok(f>=.05,'용의 비늘 틈에 불씨가 보인다(5% 이상)',(round(f0,3),round(f,3)));ok(f<=.22,'온몸이 타지는 않는다: 바탕은 재빛 비늘(22% 이하)',round(f,3))
k=[(p,q) for p,q in z if not fire(q)];d=sum(abs(lum(p)-lum(q)) for p,q in k)/len(k);ok(d<=6,'불씨가 없는 비늘은 원래 밝기',round(d,1))
hot=[q for _,q in z if fire(q)];ok(bool(hot) and max(map(lum,hot))-min(map(lum,hot))>60,'불씨는 깊은 곳이 붉고 가운데가 밝다')
z=load('adoptedEcho');cloth=[(p,q) for p,q in z if lum(p)<95 and p[2]>=p[0]];face=[(p,q) for p,q in z if lum(p)>130]
b=lambda q:(lambda h,s,v:.58<h<.72 and s>.28)(*hsv(q))
r=sum(b(q) for _,q in cloth)/len(cloth);ok(r>=.85,'두루마기가 남빛이다(85% 이상)',(round(sum(b(p) for p,_ in cloth)/len(cloth),2),round(r,2)))
m=[sum(q[i] for _,q in cloth)/len(cloth) for i in range(3)];ok(45<=lum(m)<=95 and m[2]>1.35*m[0],'검게 가라앉지도 형광으로 뜨지도 않는다',[round(x) for x in m]);ok(max(hsv(q)[1] for _,q in cloth)<.8,'물감처럼 튀는 자리가 없다')
r=sum(hsv(q)[1]<.25 for _,q in face)/max(1,len(face));ok(r>=.9,'민얼굴과 손은 푸르게 물들지 않는다',round(r,2));ok(rank(z)>.93,'옷 주름이 그대로다',round(rank(z),3))
print(f'FAIL {bad} / {n}' if bad else f'PASS {n}');sys.exit(bool(bad))
