"""merge_x.py <이름표> <본 촬영 시각> <덧촬영 시각> <길이(초)> : 덧촬영(fm_<이름표>x_*)의 한 구간을 본 촬영(fm_<이름표>_*)에 끼운다. 바뀐 자리의 옛 장은 지우고, 기록도 시각을 옮겨 합친다"""
import sys,os,json,shutil
k,tm,ts,ln=sys.argv[1],*map(float,sys.argv[2:5]);off=round((tm-ts)*120)
for m in('2d','3d'):
    A,B=f'/tmp/w/fm_{k}_{m}',f'/tmp/w/fm_{k}x_{m}';a,b=round(tm*120),round((tm+ln)*120)
    for f in os.listdir(A):
        if f.endswith('.jpg') and a<=int(f[:5])<b:os.remove(f'{A}/{f}')
    n=0
    for f in os.listdir(B):
        if f.endswith('.jpg') and a<=int(f[:5])+off<b:shutil.copy(f'{B}/{f}',f'{A}/{int(f[:5])+off:05d}.jpg');n+=1
    J,X=json.load(open(A+'/log.json')),json.load(open(B+'/log.json'));L=[q for q in J['log'] if not(len(q)==7 and tm-1e-6<=q[0]<tm+ln-1e-6)]+[[round(q[0]+tm-ts,3)]+q[1:] for q in X['log'] if len(q)==7 and ts-1e-6<=q[0]<ts+ln-1e-6]
    J['log']=sorted(L,key=lambda q:q[0]);J['n']=sum(f.endswith('.jpg') for f in os.listdir(A));json.dump(J,open(A+'/log.json','w'));print(m,'끼운 장',n,'모두',J['n'])
