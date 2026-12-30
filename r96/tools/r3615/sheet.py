import cv2,sys,numpy as np
# sheet.py 지역… : 지역마다 전(왼쪽)·후(오른쪽) 한 장
for z in sys.argv[1:]:
    a,b=[cv2.imread(f'/tmp/w/shots/{z}-{t}-0.png') for t in('o','n')];c=[i[100:800,250:1350].copy() for i in(a,b)]
    for i,t in zip(c,('before','after')):cv2.putText(i,f'{z} {t}',(14,36),0,1,(0,0,0),5);cv2.putText(i,f'{z} {t}',(14,36),0,1,(255,255,255),2)
    cv2.imwrite(f'/mnt/project-files/r3615/before-after/{z}.jpg',np.hstack([c[0],np.full((700,8,3),255,np.uint8),c[1]]),[1,90])
