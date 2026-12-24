"""addrow.py 번호… : 다 지은 보스를 저장소에 넣는다. ① 검사 줄(먼저, 실패를 본다) ② 표 줄·모델 ③ 목록. 이미 있으면 새 값으로 바꾼다"""
import sys,subprocess,shutil,json,re
W='/tmp/wt/';sh=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True,cwd=W).stdout
def put(p,idn,row,order):
    L=open(p).read().split('\n');ks=[j for j,l in enumerate(L) if l.startswith(f' {idn}:')]
    if ks:L[ks[0]]=row
    else:
        pos=[j for j,l in enumerate(L) if any(l.startswith(f' {o}:') for o in order[:order.index(idn)])];L.insert(max(pos)+1,row)
    open(p,'w').write('\n'.join(L))
O=['gate72','slothShell','slothMan','crackedEcho','leviathan','kitchenOverseer','beelzebub','stageDirector','seoyun','ledgerWatcher']
A=[]
for n in sys.argv[1:]:
    r=open(f'/tmp/b2/{n}/row.js').read().rstrip('\n');i=re.match(r' (\w+):',r)[1];g=re.search(r"glb:'([^']+)'",r)[1]
    ft=[] if n=='18' or b'"ftL"' not in open(f'/tmp/b2/{n}/out/k2.glb','rb').read() else ['--feet']      # 떠다니는 몸(발뼈 없음)과 의자째 끌리는 18번은 걷기 미끄러짐을 재지 않는다
    q=subprocess.run(['python3','row_qa.py',n,*ft],cwd='/tmp/b2/pack',capture_output=True,text=True).stdout.rstrip('\n');put(W+'r96/qa/r1591/kinds/b.cjs',i,q,O)
    print(n,i,'앞:',sh(f"ONLY={i} node r96/qa/r1591/r1591-cpu-check.cjs 2>&1 | grep -c '^FAIL'").strip(),'개 실패')
    put(W+'r96/client-source/boss3d-kinds-b.js',i,r,O);shutil.copy(f'/tmp/b2/{n}/out/k2.glb',W+'r96/runtime-text/'+g);A.append((i,g))
print(sh('python3 scripts/sync-r99.py '+' '.join(g for _,g in A)+' | tail -1'))
for i,g in A:print(i,sh(f"ONLY={i} node r96/qa/r1591/r1591-cpu-check.cjs 2>&1 | grep '^FAIL\\|fail' | cut -c1-260"))
