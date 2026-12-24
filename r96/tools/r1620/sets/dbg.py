import sys;sys.path.insert(0,'/tmp/w/sets');sys.path.insert(0,'/tmp/w/bl')
import importlib,traceback;M=importlib.import_module(sys.argv[1]);o=M.Slots.wall
def w(s,art,near,side=None,**k):
    p=o(s,art,near,side,**k)
    if not p and 'room' not in k: print('  none',s.z.id[-2:],art,near,side)
    return p
M.Slots.wall=w
for k in sys.argv[2:]:
    try: z=getattr(M,'z'+k)();print(k,'ok props',len(z.d['props']),'glow',len(z.d['glow']))
    except Exception as e: print(k,type(e).__name__,str(e)[:200],traceback.extract_tb(e.__traceback__)[1].lineno)
