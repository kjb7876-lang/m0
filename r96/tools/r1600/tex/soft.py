import numpy as np,ctypes as C
L=C.CDLL('/tmp/w/tex/libsoft.so');fp=lambda a:a.ctypes.data_as(C.POINTER(C.c_float));ip=lambda a:a.ctypes.data_as(C.POINTER(C.c_int))
def raster(tri,W,H,grow=0.):
    tri=np.ascontiguousarray(tri,np.float32).reshape(-1,9);i=np.empty(W*H,np.int32);b=np.zeros((W*H,3),np.float32);z=np.empty(W*H,np.float32);L.raster(fp(tri),len(tri),W,H,ip(i),fp(b),fp(z),C.c_float(grow));return i.reshape(H,W),b.reshape(H,W,3),z.reshape(H,W)
_k=None
def bvh(tri):
    global _k;_k=np.ascontiguousarray(tri,np.float32).reshape(-1,9);L.bvh(fp(_k),len(_k))
def ao(P,N,rays,dist,bias=1e-3):
    P=np.ascontiguousarray(P,np.float32);N=np.ascontiguousarray(N,np.float32);d=np.array(dist,np.float32);o=np.empty((len(P),len(d)),np.float32);L.ao(fp(P),fp(N),len(P),rays,fp(d),len(d),C.c_float(bias),fp(o));return o
def cast(O,D,tm=10.):
    O=np.ascontiguousarray(O,np.float32);D=np.ascontiguousarray(D,np.float32);t=np.empty(len(O),np.float32);h=np.empty(len(O),np.int32);L.cast(fp(O),fp(D),len(O),C.c_float(tm),fp(t),ip(h));return t,h
def view(V,F,yaw,el,H,c,W_,H_):
    """orthographic: returns face id, bary, depth and the camera axes"""
    y,e=np.radians(yaw),np.radians(el);f=-np.array([np.sin(y)*np.cos(e),np.sin(e),np.cos(y)*np.cos(e)]);r=np.array([np.cos(y),0,-np.sin(y)]);u=np.cross(r,f)*1.;u=np.cross(r,f);s=H_/H;p=V-np.array(c,float)
    x=p@r*s+W_/2;yy=H_/2-p@u*s;z=-(p@f);q=np.stack([x,yy,z],1)[F].reshape(-1,9);i,b,zb=raster(q,W_,H_);return i,b,zb,(r,u,f)
def tex(im,uv):
    """bilinear, uv origin top left (glTF)"""
    H,W=im.shape[:2];x=np.clip(uv[...,0]*W-.5,0,W-1.001);y=np.clip(uv[...,1]*H-.5,0,H-1.001);x0=x.astype(int);y0=y.astype(int);a=(x-x0)[...,None];b=(y-y0)[...,None];return (im[y0,x0]*(1-a)+im[y0,x0+1]*a)*(1-b)+(im[y0+1,x0]*(1-a)+im[y0+1,x0+1]*a)*b

def sky(P,N,rays=24,mx=4.,bias=1e-3):
    P=np.ascontiguousarray(P,np.float32);N=np.ascontiguousarray(N,np.float32);o=np.empty(len(P),np.float32);L.sky(fp(P),fp(N),len(P),rays,C.c_float(bias),C.c_float(mx),fp(o));return o
