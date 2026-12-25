# 통과한 몹만 떼어 붙이기: python3 mkpart.py <대상 작업 나무> <기준 커밋> kind,kind,…  (HEAD = /home/user/m0)
import subprocess,sys,re,os,tempfile
T,BASE,ks=sys.argv[1],sys.argv[2],set(sys.argv[3].split(','));H='/home/user/m0';g=lambda rev,p:subprocess.run(['git','-C',H,'show',rev+':'+p],capture_output=True,text=True).stdout
CS='r96/client-source/';A=g('HEAD',CS+'mob-3d-hf-r1410.js');rows={m[1]:(m[0],m[2]) for m in re.finditer(r"^ (\w+):\{glb:'assets/(r20[0-3]\d)/[^\n]*\n",A,re.M)};mine=set(rows)
def strip(s,p):
    if p.endswith('r1410.js'):
        for k in mine-ks:s=s.replace(rows[k][0],'')
    if p.endswith('r1396.js'):s=''.join(l for l in s.splitlines(1) if not any("EXTRA['r1410:%s']"%k in l for k in mine-ks))
    def own(m):
        it=[x for x in m[1].split(',') if x and not any(x.endswith(":'%s'"%k) for k in mine-ks)];return 'const OWN={'+','.join(it)+'}'
    return re.sub(r'const OWN=\{([^}]*)\}',own,s)
F=[CS+'mob-3d-hf-r1410.js',CS+'mob3d-master-r1396.js']+[CS+'mob-3d-r%s.js'%n for n in ('1316','1317','1322','1322c','1329','1330','1343','1382')]+['r96/qa/mob3d/lib.cjs','r96/tools/mob3d/wire.py']
for p in F:
    b=g(BASE,p);x=strip(g('HEAD',p),p);d=tempfile.mkdtemp();open(d+'/b','w').write(b);open(d+'/x','w').write(x);r=subprocess.run(['git','merge-file','-L','대상','-L','기준','-L','우리',T+'/'+p,d+'/b',d+'/x']);print(p,'충돌' if r.returncode else 'ok',r.returncode)
