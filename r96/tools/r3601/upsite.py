"""upsite.py : 4430 이 내보내는 판을 wt11 의 목록과 같게 맞춘다(다른 파일만 git 이나 작업칸에서 가져온다)"""
import json,hashlib,os,subprocess
W='/tmp/wt11/';S='/tmp/wt10/r96/hospital-three-pc/site/';m=json.load(open(W+'r96/runtime-manifest.json'));sha=lambda b:hashlib.sha256(b).hexdigest();T=set(json.load(open(W+'r96/runtime-inputs.json'))['textPaths']);bad=[]
C='/tmp/sp31/site.sha.json';K=json.load(open(C)) if os.path.exists(C) else {}
for r in m['files']:
    p=S+r['path']
    try:st=os.stat(p);k=[st.st_size,int(st.st_mtime)]
    except OSError:bad.append(r);continue
    c=K.get(r['path'])
    if not(c and c[:2]==k):c=K[r['path']]=[*k,sha(open(p,'rb').read())]
    if c[2]!=r['sha256']:bad.append(r)
print('다른 파일',len(bad),'가운데 글 갈래',sum(r['path'] in T for r in bad));q=subprocess.Popen(['git','-C',W,'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE);no=[]
for r in bad:
    n=r['path'];f=W+'r96/runtime-text/'+n;b=open(f,'rb').read() if os.path.exists(f) else None
    if b is None or sha(b)!=r['sha256']:
        q.stdin.write(f'HEAD:r96/runtime-text/{n}\n'.encode());q.stdin.flush();h=q.stdout.readline().split()
        if h[-1]==b'missing':no.append(n);continue
        b=q.stdout.read(int(h[2]));q.stdout.read(1)
    if sha(b)!=r['sha256']:no.append(n);continue
    os.makedirs(os.path.dirname(S+n),exist_ok=True);open(S+n+'.tmp','wb').write(b);os.replace(S+n+'.tmp',S+n);st=os.stat(S+n);K[n]=[st.st_size,int(st.st_mtime),r['sha256']]
json.dump(K,open(C,'w'));open(S+'web-manifest-r62.json','wb').write(open(W+'r96/runtime-manifest.json','rb').read());print('못 맞춤',len(no),no[:5])
