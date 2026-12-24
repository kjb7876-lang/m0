# python ren.py 모듈 이름,이름 [칸들] : 입체를 칸마다 그린다(이미 있으면 건너뜀)
import sys,os,time,importlib; sys.path.insert(0,'/tmp/r1640/sig'); from kit import setup,render; import kit,json
mod=importlib.import_module(sys.argv[1]); fs=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(24); res=int(os.environ.get('RES','320')); sm=int(os.environ.get('SM','10'))
for n in sys.argv[2].split(','):
    kit.ZN=int((json.load(open('/tmp/r1640/sig/zoom.json')) if os.path.exists('/tmp/r1640/sig/zoom.json') else {}).get(n,256)); d='/tmp/r1640/sig/raw/%s'%n; os.makedirs(d,exist_ok=True); t=time.time()
    for f in fs:
        p='%s/%02d.png'%(d,f)
        if os.path.exists(p) and os.path.getsize(p)>300 and not os.environ.get('AGAIN'): continue
        setup(res,sm)
        try: mod.OBJ[n](f)
        except Exception:
            import traceback; traceback.print_exc(); break
        render(p)
    print(n,round(time.time()-t,1),flush=True)
