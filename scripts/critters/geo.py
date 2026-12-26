import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates
A=np.asarray
def hx(h): return A([int(h[i:i+2],16)/255 for i in (1,3,5)])
def col(c): return hx(c) if isinstance(c,str) else A(c,float)
def mix(a,b,t):
    t=A(t,float)[...,None]; return col(a)*(1-t)+col(b)*t
def ss(a,b,x): t=np.clip((A(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def grad(stops,x):
    """stops: [(x,color)...]"""
    xs=[s[0] for s in stops]; cs=np.stack([col(s[1]) for s in stops]); x=A(x,float)
    return np.stack([np.interp(x,xs,cs[:,i]) for i in range(3)],-1)
def nz(v,axis=-1): return v/np.maximum(np.linalg.norm(v,axis=axis,keepdims=True),1e-9)
def paint(c,e=0,g=0,m=0,s=0):
    """colour, then how much it glows, shines, is metal, lets light through"""
    n=c.shape[0]; f=lambda x:np.broadcast_to(A(x,float),(n,))
    return np.concatenate([c,np.stack([f(e),f(g),f(m),f(s)],-1)],-1)
class Model:
    """Parts, each tied to a bone. `on` says which one the next parts belong to: a name (`*` stands for L or R,
    by the side the part is on), or f(V) -> [(name, weight)], of which the last with any weight wins and
    shares the point with its parent bone."""
    def __init__(s,**bones):
        s.p=[]; s.names=['root']; s.pivots=[(0,0,0)]; s.parents=[0]; s.tag=None
        for n,b in bones.items(): s.bone(n,*b)
    def bone(s,n,pivot,up='root'):
        for side,k in ((('L',1),('R',-1)) if '*' in n else (('',1),)):
            s.names.append(n.replace('*',side)); s.pivots.append((pivot[0]*k,*pivot[1:])); s.parents.append(s.names.index(up.replace('*',side)))
    def on(s,tag=None): s.tag=tag
    def skin(s,V):
        J=np.zeros(len(V),int); W=np.zeros(len(V)); side='L' if V[:,0].mean()>0 else 'R'
        for n,w in ([(s.tag,1.)] if isinstance(s.tag,str) else s.tag(V) if s.tag else []):
            w=np.broadcast_to(A(w,float),(len(V),)); k=w>.004; J[k]=s.names.index(n.replace('*',side)); W[k]=w[k]
        return J,W
    def add(s,part,T=None,mirror=False):
        for m in ([0,1] if mirror else [0]):
            V,N,F,Q=part
            if T is not None: V,N,F,Q=xf(part,T)
            if m: V=V*[-1,1,1]; N=N*[-1,1,1]; F=F[:,::-1]
            s.p.append((V,N,F,Q,*s.skin(V)))
        return s
    def turn(s,R,t):
        """moves everything made so far, bones too"""
        s.p=[(p[0]@R.T+t,p[1]@R.T,*p[2:]) for p in s.p]; s.pivots=[s.pivots[0]]+[tuple(R@A(p,float)+t) for p in s.pivots[1:]]
    def join(s):
        o=0;Fs=[]
        for p in s.p: Fs.append(p[2]+o); o+=len(p[0])
        V,N,Q,J,W=[np.concatenate([p[i] for p in s.p]) for i in (0,1,3,4,5)]; F=np.concatenate(Fs)
        # contact shade: how crowded the space just off the surface is
        h=.025; lo=V.min(0)-.5; sh=((V.max(0)+.5-lo)/h).astype(int)+1; G=np.zeros(sh,np.float32)
        for X in (V,V[F].mean(1)): i=((X-lo)/h).astype(int); G[i[:,0],i[:,1],i[:,2]]=1
        ao=np.ones(len(V))
        for r,d,k in ((1.6,.05,1.15),(4,.13,1.5),(8,.28,1.2)):
            B=gaussian_filter(G,r); x=((V+N*d-lo)/h-.5).T; ao*=1-np.clip(k*map_coordinates(B,x,order=1),0,.6)
        return V,N,F,Q,J,W,ao
def rot(x=0,y=0,z=0):
    cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return A([[cy,0,sy],[0,1,0],[-sy,0,cy]])@A([[1,0,0],[0,cx,-sx],[0,sx,cx]])@A([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def at(t=(0,0,0),r=(0,0,0),s=1): return rot(*r)@np.diag(np.broadcast_to(A(s,float),(3,))),A(t,float)
def frame(n,up=(0,1,0)):
    """a basis whose z looks along n"""
    z=nz(A(n,float)); x=np.cross(up,z); x=nz(x) if np.linalg.norm(x)>1e-4 else A([1.,0,0]); return np.stack([x,np.cross(z,x),z],1)
def spline(P,n):
    P=A(P,float); m=len(P); t=np.linspace(0,m-1,n); i=np.minimum(t.astype(int),m-2); f=(t-i)[:,None]
    g=lambda k:np.where((k<0)[:,None],2*P[0]-P[1],np.where((k>m-1)[:,None],2*P[-1]-P[-2],P[np.clip(k,0,m-1)]))
    a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def quads(nu,nv,wrap=False):
    i=np.arange((nu if wrap else nu-1))[:,None]*nv+np.arange(nv-1); j=((np.arange(nu if wrap else nu-1)+1)%nu)[:,None]*nv+np.arange(nv-1)
    a,b,c,d=i.ravel(),j.ravel(),(j+1).ravel(),(i+1).ravel(); return np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)])
def fnormals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V)
    for k in range(3): np.add.at(N,F[:,k],n)
    return nz(N)
def surf(P,Q,wrap=False,flip=False):
    """grid P[nu,nv,3]"""
    nu,nv=P.shape[:2]; F=quads(nu,nv,wrap); V=P.reshape(-1,3)
    if flip: F=F[:,::-1]
    return V,fnormals(V,F),F,Q
def lathe(prof,pf,n=360,m=240,mod=None,cap=False):
    """prof [(r,y)] top to bottom or any order; pf(ang,v,P) -> paint; mod(ang,v,r,y)->(r,y,twist)"""
    S=spline([(a,b,0) for a,b in prof],m); a=np.linspace(0,2*np.pi,n,endpoint=False)
    an,v=np.meshgrid(a,np.linspace(0,1,m),indexing='ij'); r=np.maximum(np.broadcast_to(S[:,0],an.shape),0); y=np.broadcast_to(S[:,1],an.shape); tw=0
    if mod: r,y,tw=mod(an,v,r,y)
    P=np.stack([np.sin(an+tw)*r,y*np.ones_like(an),np.cos(an+tw)*r],-1); q=surf(P,pf(an.ravel(),v.ravel(),P.reshape(-1,3)),True); 
    # turn it to look outward
    c=q[0]-q[0].mean(0); 
    if prof[0][1]<prof[-1][1]: q=(q[0],q[1],q[2],q[3])
    else: q=(q[0],-q[1],q[2][:,::-1],q[3])
    return q
def tube(P,rad,pf,n=160,k=40,flat=None,up=(0,0,1)):
    """flat(v): how thin it is along `up`"""
    S=spline(P,n); v=np.linspace(0,1,n); T=nz(np.gradient(S,axis=0)); U=A(up,float); X=nz(np.cross(T,U)); Y=np.cross(X,T)
    r=np.maximum(np.interp(v,*zip(*rad)) if not callable(rad) else rad(v),1e-4); a=np.linspace(0,2*np.pi,k,endpoint=False); f=flat(v) if callable(flat) else (flat or 1)
    G=S[None]+(np.cos(a)[:,None]*r)[...,None]*X[None]+(np.sin(a)[:,None]*r*f)[...,None]*Y[None]
    an,vv=np.meshgrid(a,v,indexing='ij'); q=surf(G,pf(an.ravel(),vv.ravel()),True)
    out=(q[1]*(G-S[None]).reshape(-1,3)).sum(); return q if out>0 else (q[0],-q[1],q[2][:,::-1],q[3])
def leaf(P,wid,pf,up=(0,0,1),cup=.3,th=.018,n=160,k=60,wave=0,wn=3,fold=0):
    """P the midrib, wid [(v,half width)], pf(a,v,side) -> paint, a from -1 to 1 across; bends away from `up` at its edges by cup"""
    S=spline(P,n); v=np.linspace(0,1,n); T=nz(np.gradient(S,axis=0)); U=A(up,float); X=nz(np.cross(T,U)); Y=np.cross(X,T); Y*=np.sign((Y@U).mean()) or 1
    w=np.maximum(np.interp(v,*zip(*wid)) if not callable(wid) else wid(v),1e-4); w=gaussian_filter(w,n/40,mode='nearest') if not callable(wid) else w
    a=np.linspace(-1,1,k); aa,vv=np.meshgrid(a,v,indexing='ij'); W=np.broadcast_to(w,aa.shape)
    z=-cup*W*aa**2+wave*np.sin(vv*wn*2*np.pi+np.sign(aa)*.6)*np.abs(aa)**2*W-fold*W*np.abs(aa)
    M=S[None]+(aa*W)[...,None]*X[None]+z[...,None]*Y[None]; e=th*np.sqrt(np.clip(1-aa**6,0,1))*np.minimum(1,W/.03)
    N=nz(np.cross(np.gradient(M,axis=0),np.gradient(M,axis=1))); N*=np.sign((N*Y[None]).sum()); 
    V=np.concatenate([(M+N*e[...,None]).reshape(-1,3),(M-N*e[...,None]).reshape(-1,3)]); F=quads(k,n)
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
    if (f*N.reshape(-1,3)[F[:,0]]).sum()<0: F=F[:,::-1]
    F=np.concatenate([F,F[:,::-1]+k*n]); NN=np.concatenate([N.reshape(-1,3),-N.reshape(-1,3)])
    return V,NN,F,np.concatenate([pf(aa.ravel(),vv.ravel(),1),pf(aa.ravel(),vv.ravel(),-1)])
def sheet(f,pf,nu=120,nv=120,th=.012,out=None):
    u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij'); M=f(u,v); N=nz(np.cross(np.gradient(M,axis=0),np.gradient(M,axis=1)))
    if out is not None and (N@A(out,float)).sum()<0: N=-N
    V=np.concatenate([(M+N*th).reshape(-1,3),(M-N*th).reshape(-1,3)]); F=quads(nu,nv); g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (g*N.reshape(-1,3)[F[:,0]]).sum()<0: F=F[:,::-1]
    F=np.concatenate([F,F[:,::-1]+nu*nv]); return V,np.concatenate([N.reshape(-1,3),-N.reshape(-1,3)]),F,np.concatenate([pf(u.ravel(),v.ravel(),1),pf(u.ravel(),v.ravel(),-1)])
def ball(c,r,pf,R=None,n=48,m=32):
    """pf(unit) -> paint"""
    a,b=np.meshgrid(np.linspace(0,2*np.pi,n,endpoint=False),np.linspace(0,np.pi,m),indexing='ij'); U=np.stack([np.sin(b)*np.sin(a),np.cos(b),np.sin(b)*np.cos(a)],-1).reshape(-1,3)
    r=np.broadcast_to(A(r,float),(3,)); R=np.eye(3) if R is None else R; F=quads(n,m,True); V=U*r; N=nz(U/r); g=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (g*N[F[:,0]]).sum()<0: F=F[:,::-1]
    return V@R.T+A(c,float),N@R.T,F,pf(U)
# --- fields for bodies: smooth unions of round shapes
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ell(P,c,r,R=None):
    q=P-A(c,np.float32); 
    if R is not None: q=q@R.astype(np.float32)
    r=np.broadcast_to(A(r,np.float32),(3,)); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def limb(P,pts,rad,n=14):
    S=spline(pts,n).astype(np.float32); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rad)),rad); d=None
    for i in range(n-1):
        a,b=S[i],S[i+1]; ab=b-a; t=np.clip(((P-a)@ab)/max(ab@ab,1e-9),0,1); e=np.linalg.norm(P-a-t[...,None]*ab,axis=-1)-(r[i]*(1-t)+r[i+1]*t); d=e if d is None else np.minimum(d,e)
    return d
def body(f,lo,hi,h,pf):
    ax=[np.arange(l,u,h,dtype=np.float32) for l,u in zip(lo,hi)]; G=np.empty([len(a) for a in ax],np.float32)
    for i in range(0,len(ax[0]),24): G[i:i+24]=f(np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1))
    G=gaussian_filter(G,.8); V,F,_,_=marching_cubes(G,0,spacing=(h,)*3); g=np.gradient(G); x=(V/h).T; N=nz(np.stack([map_coordinates(k,x,order=1) for k in g],-1)); V=V+A(lo)
    c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
    if (c*N[F[:,0]]).sum()<0: F=F[:,::-1]
    return V,N,F,pf(V,N)
def slab(poly,depth,bev,face,edge=None,T=None):
    """a cut plate: star-shaped outline in x,y; flat faces"""
    p=A(poly,float); 
    if (p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]).sum()<0: p=p[::-1]
    e=nz(np.roll(p,-1,0)-p); no=np.stack([e[:,1],-e[:,0]],1); np_=np.roll(no,1,0); m=(no+np_); m/=np.maximum((m*no).sum(1),.35)[:,None]; q=p-m*bev; n=len(p); z=depth/2; b=bev*.8
    L=[np.c_[q,np.full(n,z)],np.c_[p,np.full(n,z-b)],np.c_[p,np.full(n,-z+b)],np.c_[q,np.full(n,-z)]]; V=[];C=[]
    edge=edge if edge is not None else face
    def tri(a,b,c,k): V.extend([a,b,c]); C.append(k)
    for l,s in ((0,1),(3,-1)):
        c=L[l].mean(0)
        for i in range(n): a,b2=L[l][i],L[l][(i+1)%n]; tri(c,a,b2,0) if s>0 else tri(c,b2,a,0)
    for l in range(3):
        for i in range(n): j=(i+1)%n; a,b1,c1,d=L[l][i],L[l+1][i],L[l+1][j],L[l][j]; tri(a,b1,c1,1); tri(a,c1,d,1)
    V=A(V); N=np.repeat(nz(np.cross(V[1::3]-V[::3],V[2::3]-V[::3])),3,0); k=np.repeat(C,3); Q=np.where(k[:,None]==0,A(face),A(edge)); part=(V,N,np.arange(len(V)).reshape(-1,3),Q)
    if T: part=xf(part,T)
    return part
def xf(p,T): R,t=T; return p[0]@R.T+t,nz(p[1]@np.linalg.inv(R)),(p[2][:,::-1] if np.linalg.det(R)<0 else p[2]),p[3]
def one(c,**k): return paint(col(c)[None],**k)[0]
def flat(c,**k): return lambda *a:paint(np.broadcast_to(col(c),(len(a[0]),3)).copy(),**k)
def eye(M,c,n,w,h,ring,core,tilt=0,e=1.0,rw=.62,mirror=True,bulge=.35):
    """a glowing almond: a coloured ring and a pale heart"""
    def pf(U): r=np.hypot(U[:,0],U[:,1]); k=ss(rw+.1,rw-.1,r); return paint(mix(ring,core,k),e=e*(.35+.65*k))
    M.add(ball(c,(w,h,w*bulge),pf,frame(n)@rot(0,0,tilt)),mirror=mirror)
def spots(P,C,r,soft=.15):
    """0..1 mask of round marks at C (points) with radius r"""
    k=np.zeros(len(P)); 
    for c,q in zip(C,np.broadcast_to(r,(len(C),))): k=np.maximum(k,ss(q,q*(1-soft),np.linalg.norm(P-A(c),axis=1)))
    return k

def snap(part,p):
    V,N=part[0],part[1]; i=np.argmin(((V-A(p,float))**2).sum(1)); return V[i],N[i]
def eyeon(M,part,p,w,h,ring,core,tilt=0,out=.0,**k):
    c,n=snap(part,p); eye(M,c+n*out,n,w,h,ring,core,tilt,**k)
def segd(p,segs):
    """distance in the plane to a set of polylines"""
    d=np.full(len(p),9.)
    for L in segs:
        for a,b in zip(L[:-1],L[1:]):
            a,b=A(a,float),A(b,float); ab=b-a; t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1); d=np.minimum(d,np.linalg.norm(p-a-t[:,None]*ab,axis=1))
    return d
def claws(M,c,d,n,L,w,col0,col1,spread=.5,drop=.5):
    d=nz(A(d,float)); s=np.cross([0,1,0],d)
    for i in range(n):
        k=(i-(n-1)/2)/max(1,(n-1)/2) if n>1 else 0; e=nz(d+s*k*spread); q=A(c)+s*k*w*1.5
        M.add(tube([q,q+e*L*.5+[0,.02,0],q+e*L+[0,-L*drop,0]],[(0,w),(.45,w*.85),(1,.002)],lambda a,v:paint(mix(col0,col1,ss(.15,.8,v)),g=.5),n=60,k=24))
def beye(M,part,p,w,h,tilt=0,rim='#0e1c3c',iris=('#e88a1e','#ffe27a'),out=.003,slit=.16,bulge=.4,look=(0,0),glow=.25):
    """an animal's eye: a dark lid line, a graded iris, a narrow pupil, one small light"""
    c,n=snap(part,p)
    def pf(U):
        r=np.hypot(U[:,0],U[:,1]); x,y=U[:,0]-look[0],U[:,1]-look[1]; q=mix(rim,mix(iris[0],iris[1],ss(.5,-.6,U[:,1])),ss(.82,.74,r)); q=mix(q,rim,.6*ss(.25,.7,U[:,1])*ss(.9,.7,r)); q=mix(q,'#10060c',ss(slit*1.25,slit*.85,np.hypot(x,y*.42*1.0))*ss(.80,.7,r)); hl=ss(.17,.13,np.hypot(x+.30,(y-.36))); return paint(mix(q,'#ffffff',hl),e=(.12+glow*ss(.82,.7,r)+.5*hl),g=.3)
    M.add(ball(c+n*out,(w,h,w*bulge),pf,frame(n)@rot(0,0,tilt),72,48))
