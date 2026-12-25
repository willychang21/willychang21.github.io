"""Builds Willy, src/world/assets/willy.bin and willy-skin.webp, from two CC0 downloads.

    python3 scripts/build-willy.py HairSample_Male.vrm adventurer.glb

The first is a VRoid Studio sample model (see "The island" in README.md); it is recoloured
here. The second holds the walk, run, idle and wave clips, which are moved onto it. The GLB
must be uncompressed (`gltf-transform copy` undoes meshopt). Needs numpy and Pillow.
"""
import gzip,json,pathlib,struct,io,sys,numpy as np
OUT=pathlib.Path(__file__).parent.parent/'src/world/assets'
from PIL import Image
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);return j,b[28+n:]
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,bn,i):
    a=j['accessors'][i];n=NC[a['type']];dt=np.dtype(CT[a['componentType']]);out=np.zeros((a['count'],n),dt)
    if 'bufferView' in a:
        v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or dt.itemsize*n
        out=np.ndarray((a['count'],n),dt,bn,o,(st,dt.itemsize)).copy()
    if 'sparse' in a:
        s=a['sparse'];iv=j['bufferViews'][s['indices']['bufferView']];ix=np.frombuffer(bn,CT[s['indices']['componentType']],s['count'],iv.get('byteOffset',0)+s['indices'].get('byteOffset',0));vv=j['bufferViews'][s['values']['bufferView']];out[ix]=np.frombuffer(bn,dt,s['count']*n,vv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,n)
    if a.get('normalized'): out=out.astype(float)/np.iinfo(dt).max
    return out
def q2m(q): x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def m2q(m):
    t=np.trace(m)
    if t>0: s=np.sqrt(t+1)*2;q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m)));k,l=(i+1)%3,(i+2)%3;s=np.sqrt(1+m[i,i]-m[k,k]-m[l,l])*2;q=[0]*4;q[i]=s/4;q[k]=(m[k,i]+m[i,k])/s;q[l]=(m[l,i]+m[i,l])/s;q[3]=(m[l,k]-m[k,l])/s
    q=np.array(q);return q/np.linalg.norm(q)
def glob(j,over={}):
    N=j['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};W={}
    def w(i):
        if i in W:return W[i]
        n=N[i];o=over.get(i,{});R=q2m(o.get('rotation',n.get('rotation',[0,0,0,1])));T=np.array(o.get('translation',n.get('translation',[0,0,0])),float);S=np.array(o.get('scale',n.get('scale',[1,1,1])),float)
        L=np.eye(4);L[:3,:3]=R*S;L[:3,3]=T
        if 'matrix' in n:L=np.array(n['matrix'],float).reshape(4,4).T
        W[i]=(w(par[i])@L) if i in par else L;return W[i]
    for i in range(len(N)):w(i)
    return W,par
orth=lambda M:(lambda U,_,V:U@V)(*np.linalg.svd(M[:3,:3]))
j,bn=load(sys.argv[1]);W,par=glob(j);nm={n.get('name'):i for i,n in enumerate(j['nodes'])}
print('rest rot dev',max(np.abs(W[i][:3,:3]-np.eye(3)).max() for i in range(len(j['nodes']))))
hb=j['extensions']['VRM']['humanoid']['humanBones'];keep=[];
order=lambda i:0 if i not in par else 1+order(par[i])
bones=sorted({b['node']:b['bone'] for b in hb}.items(),key=lambda t:order(t[0]));bi={n:k for k,(n,_) in enumerate(bones)}
def near(n):
    while n not in bi:n=par.get(n,bones[0][0]) if n in par else bones[0][0]
    return bi[n]
F=np.array([-1,1,-1.]);bp=np.array([W[n][:3,3] for n,_ in bones])*F;bpar=[near(par[n]) if k else -1 for k,(n,_) in enumerate(bones)]
# atlas
def img(i):
    v=j['bufferViews'][j['images'][j['textures'][i]['source']]['bufferView']];return Image.open(io.BytesIO(bn[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGBA')
slots={5:(0,0,1024),10:(1024,0,1024),11:(0,1024,512),13:(512,1024,512),9:(1024,1024,512),2:(1536,1024,256),1:(1792,1024,256),12:(1536,1280,256),4:(1792,1280,128),3:(1920,1280,128),0:(0,1536,512),7:(512,1536,512),6:(1024,1536,256)}
kind={5:3,10:0,11:0,13:2,9:1,2:4,1:3,12:0,4:4,3:4,0:4,7:4,6:4};blend={0,3,6,7}
A=np.zeros((2048,2048,4),np.uint8)
def lum(a):return (a[...,:3].astype(float)@[.3,.59,.11])/255
for m,(x,y,s) in slots.items():
    im=img(j['materials'][m]['pbrMetallicRoughness']['baseColorTexture']['index']);a=np.array(im.resize((s,s),Image.LANCZOS));l=lum(a)[...,None]
    if m==10: t=np.clip((l-.35)/.65,0,1);c=(np.array([24,52,66])*(1-t)+np.array([74,126,136])*t);a[...,:3]=c
    if m==11: t=np.clip(l/.35,0,1);a[...,:3]=np.array([38,58,98])*(1-t)+np.array([98,134,190])*t
    if m==12: t=np.clip(l/.45,0,1)**.6;a[...,:3]=np.array([120,112,122])*(1-t)+np.array([255,250,242])*t
    if m==2: a[...,:3]=np.clip(np.stack([l[...,0]*265+12,l[...,0]*165+6,l[...,0]*100+4],-1),0,255)
    if m==13: a[...,:3]=np.clip(a[...,:3]*np.array([.95,.95,.88]),0,255)
    A[y:y+s,x:x+s]=a
A[1536:,:1024,:3]=np.where(A[1536:,:1024,3:]>0,np.minimum(A[1536:,:1024,:3],60),[40,30,34]);im=Image.fromarray(A);im.crop((0,0,2048,2048)).save(OUT/'willy-skin.webp',quality=90,alpha_quality=95,exact=True)
P=[];N=[];U=[];Jn=[];Wt=[];K=[];I=[[],[]];M1=[];M2=[];off=0
for mi,me in enumerate(j['meshes']):
    node=[n for n in j['nodes'] if n.get('mesh')==mi][0];sk=j['skins'][node['skin']];jm=np.array([near(x) for x in sk['joints']])
    base={}
    for p in me['primitives']:
        m=p['material']
        if m not in slots:continue
        at=p['attributes'];key=(at['POSITION'],m);idx=acc(j,bn,p['indices'])[:,0].astype(int);used,inv=np.unique(idx,return_inverse=True)
        pos=acc(j,bn,at['POSITION'])[used];uv=acc(j,bn,at['TEXCOORD_0'])[used];x,y,s=slots[m];uv=np.clip(uv,.002,.998) if (uv.min()<-.01 or uv.max()>1.01) else uv
        P.append(pos*F);N.append(acc(j,bn,at['NORMAL'])[used]*F);U.append((uv*s+[x,y])/2048);Jn.append(jm[acc(j,bn,at['JOINTS_0'])[used].astype(int)]);Wt.append(acc(j,bn,at['WEIGHTS_0'])[used]);K.append(np.full(len(used),kind[m]))
        for L,t in ((M1,11),(M2,1)): L.append(acc(j,bn,p['targets'][t]['POSITION'])[used]*F if mi==0 else np.zeros_like(pos))
        I[1 if m in blend else 0].append(inv.reshape(-1)+off);off+=len(used)
P,N,U,Jn,Wt,K,M1,M2=[np.concatenate(z) for z in (P,N,U,Jn,Wt,K,M1,M2)];I0=np.concatenate(I[0]);I1=np.concatenate(I[1]);print(len(P),len(I0)//3,len(I1)//3,P.min(0),P.max(0))
le=bp[[b for _,b in bones].index('leftEye')];print('eye',le);
for X in (.0,.036,.062,.075):
    q=P[(K==3)&(abs(P[:,0]-X)<.008)&(abs(P[:,1]-le[1])<.012)];print(X,q[:,2].max() if len(q) else None)
fc=int(np.nonzero(np.abs(M1).sum(1)+np.abs(M2).sum(1))[0].max())+1
# animation
s,sb=load(sys.argv[2]);SW,spar=glob(s);sn={n.get('name'):i for i,n in enumerate(s['nodes'])}
MAP={'hips':'Hips','spine':'Abdomen','chest':'Torso','upperChest':'Chest','neck':'Neck','head':'Head'}
for a,b in (('left','L'),('right','R')):
    MAP.update({a+'Shoulder':'Shoulder.'+b,a+'UpperArm':'UpperArm.'+b,a+'LowerArm':'LowerArm.'+b,a+'Hand':'Wrist.'+b,a+'UpperLeg':'UpperLeg.'+b,a+'LowerLeg':'LowerLeg.'+b,a+'Foot':'Foot.'+b,a+'Toes':'PT.'+b})
sk=s['skins'][0];ib=acc(s,sb,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);BM={n:np.linalg.inv(m) for n,m in zip(sk['joints'],ib)}
print('src',{k:np.round(BM[sn[v]][:3,3],2).tolist() for k,v in MAP.items() if k in('hips','head','leftUpperArm','leftHand','leftFoot','leftToes','rightHand')});print('dst',{b:np.round(bp[k],2).tolist() for k,(n,b) in enumerate(bones) if b in('hips','head','leftUpperArm','leftHand','leftFoot','leftToes')})
names=[b for _,b in bones];nx={'UpperArm':'LowerArm','LowerArm':'Hand','UpperLeg':'LowerLeg','LowerLeg':'Foot'}
u=lambda v:v/np.linalg.norm(v)
def rot(a,b):
    a,b=u(a),u(b);v=np.cross(a,b);c=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c)
Q={}
CR=np.array([[1,0,0],[0,0,1],[0,-1,0.]])
for b in MAP:
    Q[b]=np.eye(3)
    for a,c in nx.items():
        if b.endswith(a):
            t=b[:-len(a)]+c;Q[b]=rot(bp[names.index(t)]-bp[names.index(b)],CR@(BM[sn[MAP[t]]][:3,3]-BM[sn[MAP[b]]][:3,3]))
    if b.endswith('Hand'):Q[b]=Q[b.replace('Hand','LowerArm')]
hx=SW[sn['Hips']]@np.linalg.inv(BM[sn['Hips']]);scl=np.linalg.norm(hx[:3,0]);print('scale',scl)
CM=np.diag([scl]*3+[1.])@np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1.]]);REF={n:CM@m for n,m in BM.items()};print('hip ref',REF[sn['Hips']][:3,3],SW[sn['Hips']][:3,3])
clips={}
for cn,key in (('idle','Idle_Neutral'),('run','Run'),('walk','Walk'),('wave','Wave')):
    a=[x for x in s['animations'] if x['name'].endswith('|'+key)][0];ch=[(c['target']['node'],c['target']['path'],acc(s,sb,a['samplers'][c['sampler']]['input'])[:,0],acc(s,sb,a['samplers'][c['sampler']]['output']).astype(float)) for c in a['channels'] if c['target']['path']!='scale']
    T=max(c[2].max() for c in ch);nf=max(2,round(T*30));fr=[];hp=[]
    for f in range(nf):
        t=f/nf*T;ov={}
        for n,pth,ti,v in ch:
            k=int(np.clip(np.searchsorted(ti,t,'right')-1,0,len(ti)-1));k2=min(k+1,len(ti)-1);z=0 if k==k2 else (t-ti[k])/(ti[k2]-ti[k]);p,q=v[k],v[k2]
            if pth=='rotation' and p@q<0:q=-q
            r=p*(1-z)+q*z;ov.setdefault(n,{})[pth]=r/np.linalg.norm(r) if pth=='rotation' else r
        G,_=glob(s,ov);w=[];loc=[]
        for k,b in enumerate(names):
            pr=w[bpar[k]] if bpar[k]>=0 else np.eye(3)
            if b in MAP: n=sn[MAP[b]];R=orth(G[n])@orth(REF[n]).T@Q[b]
            else:R=pr
            w.append(R);loc.append(m2q(pr.T@R))
        fr.append(loc);h=sn['Hips'];sc=bp[0][1]/REF[h][1,3];hp.append((G[h][:3,3]-REF[h][:3,3])*sc)
    fr=np.array(fr);hp=np.array(hp);
    if cn in('run','walk'):hp[:,2]-=hp[:,2].mean();hp[:,0]-=hp[:,0].mean()
    hp[:,2]-=hp[:,2].mean();hp[:,0]-=hp[:,0].mean()
    lows=[]
    for f in range(nf):
        wr=[];wp=[]
        for k in range(len(names)):
            L=q2m(fr[f][k]);pk=bpar[k];R=L if pk<0 else wr[pk]@L;p=bp[k] if pk<0 else wp[pk]+wr[pk]@(bp[k]-bp[pk]);wr.append(R);wp.append(p)
        lo=9
        for sd in('left','right'):
            for b,off in((sd+'Foot',[0,-bp[names.index(sd+'Foot')][1],-.06]),(sd+'Toes',[0,-bp[names.index(sd+'Toes')][1],.07])):k=names.index(b);lo=min(lo,(wp[k]+wr[k]@np.array(off))[1])
        lows.append(lo)
    lows=np.array(lows);print('foot low',cn,lows.min().round(3),lows.max().round(3))
    if cn in('idle','wave'):hp[:,1]=-lows
    else:
        hp[:,1]=hp[:,1]-hp[:,1].min();e=lows+hp[:,1];hp[:,1]-=e.min()
    clips[cn]=(T,fr,hp);print(cn,T,nf,np.round(hp.min(0),3),np.round(hp.max(0),3))
# pack
buf=b'';meta={'bones':names,'par':bpar,'pos':np.round(bp,4).tolist(),'n':len(P),'fc':fc,'clips':{}}
def put(k,a):
    global buf
    while len(buf)%4:buf+=b'\0'
    meta[k]=[len(buf),a.size];buf+=a.tobytes()
put('P',P.astype('<f4'));put('U',np.round(U*65535).astype('<u2'));put('N',np.round(np.c_[N/np.linalg.norm(N,axis=1,keepdims=True),np.zeros(len(N))]*127).astype('i1'));put('J',Jn.astype('u1'));Wq=np.round(Wt/Wt.sum(1,keepdims=True)*255).astype(int);Wq[:,0]+=255-Wq.sum(1);put('W',np.clip(Wq,0,255).astype('u1'));put('K',K.astype('u1'));put('I0',I0.astype('<u2' if len(P)<65536 else '<u4'));put('I1',I1.astype('<u2'))
put('M1',np.round(M1[:fc]*3e5).clip(-32767,32767).astype('<i2'));put('M2',np.round(M2[:fc]*3e5).clip(-32767,32767).astype('<i2'))
for k,(T,q,h) in clips.items():meta['clips'][k]={'T':float(T),'n':len(q)};put('q_'+k,np.round(q*32767).astype('<i2'));put('h_'+k,h.astype('<f4'))
mj=json.dumps(meta).encode();mj+=b' '*((4-len(mj)%4)%4);(OUT/'willy.bin').write_bytes(gzip.compress(struct.pack('<I',len(mj))+mj+buf,9,mtime=0));print('bytes',len(mj)+len(buf))
