"""swapgrid.py <glb…> : 그림이 바뀌는 때가 게임 화면 칸(1/60초)과 똑같이 겹치는 동작을 센다. 겹치면 한 칸 동안 새 그림이 옛 자세로 보인다. 겹치는 것이 있으면 1 로 끝난다"""
import sys,json,struct
bad=0
def walk(o,p=''):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='vis' and isinstance(v,list):yield p,v
            else:yield from walk(v,p+'/'+str(k))
    elif isinstance(o,list):
        for i,v in enumerate(o):yield from walk(v,p+'/'+str(i))
for f in sys.argv[1:]:
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);c=t=0
    for p,v in walk(j):
        for x in v:
            if isinstance(x,list) and x and x[0]>0:
                t+=1;c+=min(abs(x[0]*60-round(x[0]*60)),abs(x[0]*60+.8-round(x[0]*60+.8)))<2e-4
    print(f.split('/')[-1],'바뀌는 때',t,'겹침',c);bad+=c+(t==0)
sys.exit(1 if bad else 0)
