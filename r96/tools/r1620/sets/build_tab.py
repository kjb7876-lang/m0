import os,json,re,sys,glob
from PIL import Image
from setkit import *
FIN='/tmp/w/bl/fin'
def tab(name):
    r=[]
    for f in sorted(glob.glob(f'{FIN}/{name}_[0-9]*.json'),key=lambda p:int(re.findall(r'_(\d+)\.json',p)[0])):
        m=json.load(open(f));r.append((m['name'],*m['at']))
    return r
