import json,cv2,numpy as np,sys
O=json.load(open('/tmp/lay.json'));S=int(sys.argv[1])
for z in sys.argv[2:]:
    d=O[z];c=d['cells'];x0=min(q[0] for q in c)-1;y0=min(q[1] for q in c)-1;x1=max(q[0] for q in c)+2;y1=max(q[1] for q in c)+2
    I=np.full(((y1-y0)*S,(x1-x0)*S,3),40,np.uint8);P=lambda x,y:(int((x-x0)*S),int((y-y0)*S))
    for q in c:cv2.rectangle(I,P(q[0],q[1]),P(q[0]+1,q[1]+1),(120,120,120),-1)
    for q in c:
        if q[0]%5==0 and q[1]%5==0:cv2.putText(I,f'{q[0]},{q[1]}',P(q[0],q[1]+.4),0,.3,(200,255,255),1);cv2.circle(I,P(q[0],q[1]),2,(255,255,0),-1)
    for q in d['boxes']:cv2.rectangle(I,P(q[0],q[1]),P(q[2],q[3]),(60,60,170),-1)
    for q in d['walls']:cv2.rectangle(I,P(q[0],q[1]),P(q[2],q[3]),(0,0,0),-1)
    for m in d['marks']:cv2.circle(I,P(m['x'],m['y']),int(m['r']*S),(0,200,0),1);cv2.putText(I,str(m['k'])[:8],P(m['x'],m['y']),0,.32,(0,255,0),1)
    for r in d['rows']:
        if r[4]:continue
        cv2.putText(I,r[0][3:],P(r[1]-.6,r[2]),0,.32,(255,255,255),1);cv2.circle(I,P(r[1],r[2]),2,(0,255,255),-1)
    cv2.imwrite(f'/tmp/lay-{z}.png',I);print(z,I.shape)
