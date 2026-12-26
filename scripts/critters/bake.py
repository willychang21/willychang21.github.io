"""Models the eight critters and writes them for the game: python3 scripts/critters/bake.py [name ...]
Needs numpy, scipy, scikit-image and meshoptimizer. Files go to src/world/assets/critters/."""
import sys,json,gzip,struct,pathlib
import numpy as np, meshoptimizer as mo
from ctypes import c_void_p as p,c_size_t as z,c_float as f,c_uint as u
import tpe,sea,cmi,sjc
from meshoptimizer.simplifier import lib   # the binding leaves its argument types out
lib.meshopt_simplifyWithAttributes.argtypes=[p,p,z,p,z,z,p,z,p,z,p,z,f,u,p]; lib.meshopt_simplifyWithAttributes.restype=z
ALL={m.__name__:m for m in (tpe.jelly,tpe.crab,sea.lizard,sea.bat,cmi.flower,cmi.pango,sjc.beetle,sjc.ruin)}
OUT=pathlib.Path(__file__).resolve().parents[2]/'src/world/assets/critters'
NEAR,FAR=26000,5000   # triangles, close up and from a distance
def fewer(F,P,X,wt,n,err,opt=mo.SIMPLIFY_PRUNE):
    D=np.zeros(len(F),np.uint32); k=mo.simplify_with_attributes(D,F,P,X,wt,target_index_count=n*3,target_error=err,options=opt); return D[:k].copy()
def bake(name):
    M=ALL[name](); V,N,F,Q,J,W,ao=M.join(); P=V.astype(np.float32); F=F.astype(np.uint32).ravel()
    X=np.c_[Q[:,:3],Q[:,3],N,ao,J*.5].astype(np.float32); wt=np.array([.9,.9,.9,.7,.25,.25,.25,.25,1],np.float32)
    F=fewer(F,P,X,wt,NEAR,.2); G=fewer(F,P,X,wt*.4,FAR,.5)
    if len(G)<FAR*2: G=fewer(F,P,X,wt*.4,FAR,1.,0)   # many small parts: keep them all rather than lose the skin
    F=mo_cache(F,len(P)); G=mo_cache(G,len(P))
    used,first=np.unique(F,return_index=True); order=used[np.argsort(first)]; to=np.zeros(len(P),np.uint32); to[order]=np.arange(len(order)); assert len(order)<65536 and np.isin(G,used).all()
    F,G=to[F],to[G]; V,N,Q,J,W,ao=[a[order] for a in (V,N,Q,J,W,ao)]; lo,hi=V.min(0),V.max(0); u8=lambda a:np.round(np.clip(a,0,1)*255).astype(np.uint8)
    par=np.array(M.parents)[J]; gm=np.where(Q[:,5]>.02,.5+Q[:,5]*.5,np.clip(Q[:,4],0,1)*.49)
    bufs=[np.round(np.c_[(V-lo)/(hi-lo),ao]*65535).astype('<u2'),np.round(np.c_[N,W]*127).astype('i1'),np.c_[u8(Q[:,:3]),u8(Q[:,3])],np.c_[J.astype(np.uint8),par.astype(np.uint8),u8(gm),u8(Q[:,6])],np.r_[F,G].astype('<u2')]
    head=json.dumps(dict(verts=len(V),near=len(F),far=len(G),lo=lo.round(4).tolist(),hi=hi.round(4).tolist(),bones=[[n,p,*np.round(q,4).tolist()] for n,p,q in zip(M.names,M.parents,M.pivots)]),separators=(',',':')).encode(); head+=b' '*(-(len(head)+4)%4)
    raw=struct.pack('<I',len(head))+head+b''.join(b.tobytes() for b in bufs); OUT.mkdir(parents=True,exist_ok=True); z=gzip.compress(raw,9,mtime=0); (OUT/f'{name}.bin').write_bytes(z)
    print(name,'triangles',len(F)//3,len(G)//3,'points',len(V),'bones',len(M.names),'kB',len(z)//1024,'box',lo.round(2),hi.round(2),flush=True)
def mo_cache(F,n):
    D=np.zeros_like(F); mo.optimize_vertex_cache(D,F,vertex_count=n); return D
for n in sys.argv[1:] or ALL: bake(n)
