"""떠 있는 조각 검사용: 튀는 돌(ck*)의 크기 표만 0 으로 바꾼 사본을 만든다. nostone.py 들어갈것 나올것"""
import sys,json,struct
a=open(sys.argv[1],'rb').read();n,=struct.unpack('<I',a[12:16]);J=json.loads(a[20:20+n]);k9=[0]
def walk(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if isinstance(k,str) and k[:2]=='ck' and k[2:].isdigit() and isinstance(v,list):o[k]=[[0,0]];k9[0]+=1
            else:walk(v)
    elif isinstance(o,list):
        for v in o:walk(v)
walk(J);j=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*(-len(j)%4);r=a[20+n:]
open(sys.argv[2],'wb').write(b'glTF'+struct.pack('<II',2,20+len(j)+len(r))+struct.pack('<II',len(j),0x4E4F534A)+j+r);print('돌 표',k9[0])
