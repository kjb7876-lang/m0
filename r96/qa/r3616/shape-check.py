# R3616: 새 그림이 옛 그림과 같은 자리에 서는가(윤곽 겹침, 바닥·좌우 끝 차이 px), 옛 그림이 그대로 남지 않았는가
import json,sys
from PIL import Image,ImageChops,ImageFilter
base=sys.argv[1];D=json.load(sys.stdin);C={};out={}
def im(p):
    if p not in C:C[p]=Image.open(base+'/'+p).convert('RGBA')
    return C[p]
for k,q in D.items():
    b=(q['new'][1],q['new'][2],q['new'][1]+q['new'][3],q['new'][2]+q['new'][4]);n,o=im(q['new'][0]).crop(b),im(q['old'][0]).crop(b)
    a,c=[i.getchannel('A').point(lambda v:255 if v>60 else 0) for i in(n,o)];h=lambda m:m.histogram()[255];both=h(ImageChops.darker(a,c));uni=h(ImageChops.lighter(a,c));A,B=a.getbbox() or(0,0,0,0),c.getbbox() or(0,0,0,0)
    d=ImageChops.difference(n.convert('RGB').convert('L'),o.convert('RGB').convert('L'));t=ImageChops.multiply(d,c).tobytes();out[k]={'size':im(q['new'][0]).size,'iou':both/max(1,uni),'foot':abs(A[3]-B[3]),'side':max(abs(A[0]-B[0]),abs(A[2]-B[2])),'same':sum(t)/max(1,h(c))<1.5}
print(json.dumps(out))
