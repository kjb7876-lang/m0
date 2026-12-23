import sys;sys.path.insert(0,'/tmp/w/bl')
from lib1 import *
from mk import michaela
import paint
def fin(n,**k):
    img,m,P=paint.finish(n,**k);print('FIN',n,m['w'],m['h'],flush=True);return img,m,P
JOBS={}
#  문은 모두 바로 선다(1차 심사: 기울어진 문이 그림이 틀어진 것처럼 읽혔다)
from lib2 import *
from lib3 import *
K=('castle','school','ward','hotel','tavern','steel','rose','studio','kairo','dojo','lift','train')
for k in K: JOBS['g_door_%s_n'%k]=(lambda k=k:leaned(k,0),{});JOBS['g_door_%s_w'%k]=(lambda k=k:leaned(k,-90),{})
for i in range(6):
    ins={1:None,3:'button',4:'glass'}.get(i)
    JOBS['g_frame%d_n'%i]=(lambda i=i,ins=ins:grp(eframe,i,ins),{});JOBS['g_frame%d_w'%i]=(lambda i=i,ins=ins:move(grp(eframe,i,ins),(0,0,0),-90),{})
def mk():
    rig,b=michaela(45,H=1.78,pose={'Spine_Chest':[((1,0,0),6)],'Head':[((1,0,0),16)],'Arm_L':[((0,1,0),-52),((0,0,1),14)],'Arm_R':[((0,1,0),50),((0,0,1),-16)],'Forearm_L':[((0,1,0),-10)],'Forearm_R':[((0,1,0),8)]})
JOBS['rg_michaela']=(mk,{'k':3})
JOBS['rg_arm_a']=(lambda:move(grp(armchair),(0,0,0),90),{});JOBS['rg_arm_b']=(lambda:move(grp(armchair),(0,0,0),0),{});JOBS['rg_arm_c']=(lambda:move(grp(armchair,(.20,.17,.14)),(0,0,0),-90),{})
JOBS['rg_arm_w']=(lambda:move(grp(armchair),(0,0,0),180),{})
JOBS['rg_rtable']=(lambda:(rtable(),glass((.0,.0,.52),1.25),glass((.17,-.10,.52),1.25,.35)),{})
JOBS['rg_desk']=(lambda:(desk(),record((.10,-.02,.787),0),lampdesk((-.55,-.12,.785))),{})
for i in range(3): JOBS['g_root%d_n'%i]=(lambda i=i:grp(roots,i),{});JOBS['g_root%d_w'%i]=(lambda i=i:move(grp(roots,i),(0,0,0),-90),{})
JOBS['g_rootdoor_n']=(lambda:grp(rootdoor),{});JOBS['g_rootdoor_w']=(lambda:move(grp(rootdoor),(0,0,0),-90),{})
JOBS['g_opendoor_n']=(lambda:grp(opendoor),{});JOBS['g_opendoor_w']=(lambda:move(grp(opendoor),(0,0,0),-90),{})
JOBS['g_floorlamp']=(floorlamp,{});JOBS['g_roselamp']=(roselamp,{})
#  보물상자(사몽 모든 구역 공용): 닫힘·열림
JOBS['g_chest_closed']=(lambda:grp(chest),{'k':4});JOBS['g_chest_open']=(lambda:grp(chest,True),{'k':4})
JOBS['s01_wall_slit_n']=(lambda:grp(slit),{'k':4});JOBS['s01_wall_slit_w']=(lambda:move(grp(slit),(0,0,0),-90),{'k':4})
JOBS['s01_hang_pendant']=(lambda:grp(pendant),{'k':3})
if __name__=='__main__':
    for n in sys.argv[1:]:
        f,kw=JOBS[n];kw=dict(kw);reset();light();f();m=shoot(n,k=kw.pop('k',2),ss=2,samples=kw.pop('samples',28));fin(n,**kw)
