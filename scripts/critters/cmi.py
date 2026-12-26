from geo import *
GOLD=[(0,'#e08a14'),(.5,'#ffc42e'),(1,'#fff0a0')]
def husk(M,P,w,up,tip='#e9f2a0',**k):
    M.add(leaf(P,[(0,w*.55),(.3,w),(.62,w*.82),(.85,w*.4),(1,.003)],lambda a,v,s:paint(mix(mix(grad([(0,'#dfe9a0'),(.25,'#8fc25a'),(.65,'#3f8f3f'),(1,tip)],v),'#f3f7cf',.55*ss(.80,.95,np.abs(a))),'#2f6f35',.55*ss(.75,1,np.cos(a*22))*ss(.06,.2,v)*ss(1,.7,v)),s=.7,g=.15,e=.25*ss(.9,1,v)),up=up,**k))
def flower():
    M=Model(**{'stem':((0,.1,0),),'head':((0,1.12,0),'stem'),'eye*':((.185,1.37,.38),'head'),'leaf*':((.24,1.52,-.12),'head'),'pop*':((1.17,1.36,.42),)}); M.on('head')
    low=lambda V:[('stem',ss(.05,.5,V[:,1]))]
    # the cob: a tall hat of kernels
    R,C=17,11
    def mod(a,v,r,y):
        q=(v*R)%1; i=np.floor(v*R); u=(a/(2*np.pi)*C+.0*i)%1; k=np.clip(1-(np.abs(q-.5)*2)**3.2,0,1)*np.clip(1-(np.abs(u-.5)*2)**3.2,0,1); return r*(.88+.15*np.sqrt(k)),y,.35*v
    def cp(a,v,P):
        q=(v*R)%1; i=np.floor(v*R); u=(a/(2*np.pi)*C)%1; k=np.clip(1-(np.abs(q-.5)*2)**3.2,0,1)*np.clip(1-(np.abs(u-.5)*2)**3.2,0,1); j=np.floor(a/(2*np.pi)*C); h=(np.sin(i*12.9+j*78.2)*43758.5)%1
        c=mix('#a24a12',mix(grad([(0,'#ffb01e'),(.55,'#ffd23f'),(1,'#fff3b0')],v),'#fff6c8',ss(.55,.1,q)*.45),ss(.05,.45,k)); lit=(h>.86); c=mix(c,'#fff8d0',lit*ss(.2,.6,k)*.8); return paint(c,g=.7*ss(.3,.8,k),s=.6,e=lit*ss(.2,.6,k)*.55)
    T=at((0,1.60,-.05),(-.10,0,-.10)); prof=[(.30,-.14),(.405,0),(.42,.18),(.385,.42),(.30,.68),(.18,.90),(.0,1.02)]
    M.add(lathe(prof,cp,n=900,m=700,mod=mod),T)
    # silk
    for i in range(7):
        t=i/7*2*np.pi+.3; d=A([np.sin(t),0,np.cos(t)]); L=1+.25*(i%3)
        p=[A([0,.93,0]),A([0,1.12,0])+d*.05,A([0,1.24*1,0])+d*.20*L,A([0,1.18,0])+d*.36*L,A([0,1.04-.05*(i%2),0])+d*.42*L]
        M.add(leaf(p,[(0,.035),(.5,.05),(1,.003)],lambda a,v,s:paint(grad([(0,'#f2d27a'),(.55,'#d9743a'),(1,'#8d2f3c')],v),s=.6,g=.2),up=d+[0,.8,0],cup=.4,th=.014,n=90,k=20),T)
    # the face: a pale bulb under the kernels
    f=lambda P:smin(ell(P,(0,1.36,0),(.44,.36,.42)),limb(P,[(0,1.15,0),(0,.95,0),(0,.70,0)],[.26,.13,.12]),.14)
    def pf(V,N):
        y=V[:,1]; an=np.arctan2(V[:,0],V[:,2]); c=grad([(.75,'#7fb04e'),(.98,'#dbe6a4'),(1.18,'#fff7dc'),(1.45,'#fffbea'),(1.62,'#ffe39a')],y); w=.055*np.abs(((an*3/np.pi)%2)-1); c=mix(c,'#f0a92c',ss(1.50,1.53,y-w*2.0)); c=mix(c,'#c6701a',.8*ss(.014,.0,np.abs(y-1.505-w*2.0))); return paint(c,s=.5,g=.12)
    M.on(lambda V:[('stem',1),('head',ss(.95,1.2,V[:,1]))])
    B=body(f,(-.5,.66,-.5),(.5,1.75,.5),.007,pf); M.add(B)
    M.on('eye*')
    for s in (1,-1):
        c,n=snap(B,(s*.185,1.37,.38)); Q=frame(n)@rot(0,0,s*-.30)
        M.add(ball(c,(.066,.074,.026),lambda U:paint(mix('#f08a24','#8b2f12',np.maximum(ss(.80,.92,np.hypot(U[:,0],U[:,1])),ss(.17,.11,np.abs(U[:,1]+.02))*ss(.8,.7,np.abs(U[:,0])))),g=.5,e=.12),Q,64,40))
    M.on('head'); c,n=snap(B,(0,1.52,.38)); M.add(ball(c,(.035,.06,.015),flat('#fff3b0',e=.9),frame(n)))
    # husk: two great leaves up, more folded back
    M.on('leaf*')
    for s in (1,-1): husk(M,[(s*.24,1.52,-.12),(s*.50,1.86,-.16),(s*.92,2.36,-.10),(s*1.42,2.46,.02),(s*1.66,2.06,.12),(s*1.62,1.72,.16)],.235,(-s*.75,.75,.35),cup=.45,wave=.06,n=240,k=80)
    M.on('head')
    for i in range(7):
        t=(i+.5)/7*2*np.pi; 
        d=A([np.sin(t),0,np.cos(t)]); husk(M,[d*.26+[0,1.08,0],d*.46+[0,1.12,0],d*.66+[0,1.00,0],d*.74+[0,.80,0],d*.70+[0,.64,0]],.175,d+[0,1,0],cup=.4)
    # stem with its nodes, and the skirt
    M.on(low)
    M.add(lathe([(0,.0),(.24,.02),(.30,.18),(.25,.36),(.17,.50),(.20,.53),(.17,.57),(.125,.74),(.15,.77),(.125,.80),(.12,.95)],lambda a,v,P:paint(mix(grad([(0,'#8a4a22'),(.25,'#c98a3a'),(.5,'#9fc25a'),(1,'#5f9f45')],v),'#f4e08a',.8*np.maximum(ss(.03,.0,np.abs(P[:,1]-.53)),ss(.03,.0,np.abs(P[:,1]-.77)))),g=.2),n=160,m=200))
    for r,(n,y,o,L,w) in enumerate([(8,.62,.62,.52,.10),(9,.42,.86,.40,.115)]):
        for i in range(n):
            t=(i+.5*r)/n*2*np.pi; d=A([np.sin(t),0,np.cos(t)]); husk(M,[d*.13+[0,y,0],d*(o*.5)+[0,y+.02,0],d*(o*.82)+[0,y-L*.52,0],d*o+[0,y-L,0]],w,d+[0,1,0],tip='#f2c94a' if r==0 else '#e9f2a0',cup=.35)
    # two bursts of popcorn it throws
    for c,s in (((1.18,1.42,.42),1),((-1.16,1.30,.42),.9)):
        M.on('popL' if c[0]>0 else 'popR'); rn=np.random.default_rng(int(c[1]*100)); D=nz(rn.normal(size=(9,3)))
        def g(P,D=D):
            d=ell(P,(0,0,0),(.11,.10,.11))
            for q in D: d=smin(d,ell(P,q*.115,(.072,)*3),.022)
            return d
        q=body(g,(-.25,)*3,(.25,)*3,.006,lambda V,N:paint(mix('#ffb52e','#fff9e2',ss(.085,.135,np.linalg.norm(V,axis=1))),e=.38*ss(.13,.07,np.linalg.norm(V,axis=1))+.08,s=.6)); M.add(q,(np.eye(3)*s,A(c)))
        for i in range(7):
            t=i/7*2*np.pi+.2; e=A([np.cos(t)*.32,np.sin(t)*.32,.03*np.sin(3*t)])*s+c; M.add(ball(e,(.030,.040,.022),lambda U:paint(mix('#ffb01e','#fff6c0',ss(-.3,.7,U[:,1])),e=.65),rot(0,0,t)))
    return M
def pango():
    M=Model(**{'t1':((0,.72,-.82),),'t2':((.12,.44,-1.20),'t1'),'t3':((.80,.44,-1.52),'t2'),'head':((0,1.04,.60),),'eye*':((.17,1.10,.96),'head'),'ear*':((.14,1.15,.78),'head'),'fl*':((.24,.82,.36),),'hl*':((.28,.78,-.38),)})
    tail=lambda V:[('t1',ss(-.65,-1.0,V[:,2])),('t2',ss(-1.1,-1.35,V[:,2])),('t3',ss(.55,.75,V[:,0])*(V[:,2]<-1.2))]
    M.on(lambda V:[*[(n+q,ss(.80,.50,V[:,1])*ss(.1,.25,V[:,0]*k)*(V[:,2]>0 if n=='fl' else (V[:,2]<=0)&(V[:,2]>-.8))) for q,k in (('L',1),('R',-1)) for n in ('fl','hl')],*tail(V)])
    sp=[(0,.98,.62),(0,1.12,.40),(0,1.22,.02),(0,1.05,-.42),(.0,.72,-.82),(.12,.44,-1.20),(.42,.34,-1.50),(.80,.44,-1.52),(1.02,.72,-1.40)]
    rd=[.20,.30,.42,.40,.27,.19,.14,.10,.05]
    def f(P):
        d=limb(P-A([0,-.16,0],np.float32),sp[:5],[.20,.28,.37,.36,.24],24); d=smin(d,limb(P,sp[4:],[.22,.15,.11,.08,.04],24),.10)
        q=np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1); d=smin(d,limb(q,[(.22,.84,.34),(.36,.56,.46),(.34,.30,.40),(.36,.09,.54)],[.19,.145,.11,.115]),.07); return smin(d,limb(q,[(.24,.80,-.42),(.44,.56,-.30),(.42,.30,-.50),(.45,.09,-.34)],[.24,.20,.115,.12]),.08)
    def pf(V,N):
        x,y,z=V.T; c=grad([(.0,'#5a3320'),(.18,'#8a5a30'),(.42,'#d9b06a'),(.75,'#f7e6b8'),(1.1,'#e8c070')],y); c=mix(c,'#fff6dc',ss(-.1,-.7,N[:,1])*ss(.3,.5,y)); c=mix(c,'#7f9f45',.75*ss(.25,.6,np.sin(y*24+np.abs(x)*5))*ss(.52,.44,y)*ss(.16,.22,y)); return paint(c,g=.12)
    B=body(f,(-.75,-.04,-1.75),(1.2,1.35,.95),.0085,pf); M.add(B)
    for s in (1,-1): M.on('fl*'); claws(M,(s*.36,.07,.60),(s*.12,0,1),3,.20,.05,'#6a4526','#f6e2b0',.55,.35); M.on('hl*'); claws(M,(s*.45,.07,-.28),(s*.2,0,1),3,.17,.048,'#6a4526','#f6e2b0',.55,.35)
    for s in (1,-1):  # husk cuffs and a mane down the chest
        for (x,y,z,o) in ((.36,.52,.44,0),(.44,.50,-.32,0)):
            M.on('fl*' if z>0 else 'hl*')
            for j in range(5):
                t=(j-2)*.62+(s*np.pi/2*.55); d=A([np.sin(t),0,np.cos(t)]); p=A([s*x,y,z]); husk(M,[p+d*.07+[0,.05,0],p+d*.155+[0,.05,0],p+d*.215+[0,-.05,0],p+d*.235+[0,-.17,0]],.066,d+[0,.7,0],cup=.4,th=.015)
    M.on()
    for j in range(7):
        t=(j-3)*.34; d=A([np.sin(t),0,np.cos(t)]); p=A([0,.90,.50]); husk(M,[p+d*.16+[0,.08,0],p+d*.25+[0,.02,0],p+d*.29+[0,-.14,0],p+d*.25+[0,-.30-.05*(j%2),0]],.085,d+[0,.5,0],tip='#f2c94a',cup=.35,th=.016)
    M.on(tail)
    # the armour: rows of kernels laid like roof tiles from neck to tail
    S=spline(sp,400); r=np.interp(np.linspace(0,1,400),np.linspace(0,1,9),rd); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(S,axis=0),axis=1))]; TT=nz(np.gradient(S,axis=0)); u0=nz(A([0,1.,0])-TT*TT[:,1:2]); X=np.cross(u0,TT)
    pos=.10; row=0; rng=np.random.default_rng(4)
    while pos<s_[-1]-.05:
        i=min(np.searchsorted(s_,pos),399); R=r[i]; wide=1.62 if S[i,2]>-.75 else 1.9; n=max(3,int(round(2*wide*R/.155))); 
        w=wide*R/n*1.12; L=w*1.75
        for k in range(n+ (row%2)):
            an=((k+.5*(1-row%2))/n*2-1)*wide; 
            if abs(an)>wide+.02: continue
            o=np.cos(an)*u0[i]+np.sin(an)*X[i]; lift=R*(1.0 if S[i,2]<-.75 else 1.06); c=S[i]+o*(lift-.0)+(-A([0,.10,0])*(S[i,2]>-.75)*0)
            h=rng.random(); v0=i/399; glow=h>.90; mid=abs(an)<.2; t=nz(TT[i]*1.0+o*.34); q=frame(o-t*(o@t),TT[i]); Z=nz(o-t*(o@t)); Q=np.stack([np.cross(t,Z),t,Z],1)
            top=grad([(0,'#ffd84e'),(.5,'#ffbf26'),(1,'#e8892a')],np.array([v0]))[0]
            def kp(U,top=top,glow=glow):
                e=ss(-.2,.95,U[:,1]); base=mix(mix('#b85a14',top,ss(-.75,.1,U[:,2]+U[:,1]*.4)),'#fff2b4',ss(.35,.95,U[:,1])*.85); return paint(mix(base,'#fffbe0',.6*glow),g=.65,s=.5,e=.5*glow*ss(-.3,.6,U[:,2]))
            M.add(ball(c+o*.012,(w*.94,L*.72,w*.42),kp,Q,30,22))
        pos+=w*1.28; row+=1
    # head
    M.on('head')
    H=at((0,1.02,.84),(.16,0,0)); 
    g=lambda P:smin(smin(ell(P,(0,.03,-.04),(.235,.215,.26)),ell(P,(0,-.05,.22),(.125,.095,.24)),.10),ell(P,(0,-.03,-.24),(.2,.2,.2)),.1)
    def hp(V,N):
        x,y,z=V.T; c=grad([(-.16,'#fff8e2'),(-.03,'#fbe9bd'),(.05,'#e0a94e'),(.22,'#b87630')],y+.04*ss(.1,.4,z)); m=ss(.02,-.02,np.abs(np.abs(x)-.13)-.045-.02*np.sin(z*6))*ss(-.14,-.02,y)*ss(.24,.12,z)*ss(-.1,.02,z); c=mix(c,'#5d8f3e',m*.85); c=mix(c,'#fff8e2',ss(.035,.02,np.abs(x))*ss(.0,.06,y)); c=mix(c,'#3a1c16',ss(.075,.06,np.sqrt(x*x+(y+.03)**2+(z-.455)**2))); c=mix(c,'#6e3a22',.8*ss(.008,.0,np.abs(y+.088+.02*z))*ss(.12,.2,z)); return paint(c,g=.15+.5*ss(.42,.44,z))
    hd=xf(body(g,(-.3,-.26,-.5),(.3,.3,.52),.0058,hp),H); M.add(hd)
    M.on('eye*')
    for s in (1,-1): beye(M,hd,A([s*.17,.065,.12])@H[0].T+H[1],.066,.052,s*-.42,'#3a1c16',('#4f9a34','#d8f07a'))
    # ears and mane are husk; a tuft of silk on the crown
    for s in (1,-1):
        M.on('ear*'); husk(M,[A(p)@H[0].T+H[1] for p in [(s*.14,.13,-.06),(s*.30,.33,-.12),(s*.50,.50,-.22),(s*.72,.50,-.36)]],.115,(-s*.5,.3,.8),cup=.55,th=.02)
        M.on('head')
        for j,(y,o) in enumerate([(.02,.42),(-.12,.36),(.10,.40)]): husk(M,[A(p)@H[0].T+H[1] for p in [(s*.17,y,-.10),(s*(.26+.03*j),y+.0,-.24),(s*o,y-.05,-.44),(s*(o+.03),y-.16,-.58)]],.085,(s*.8,.6,.1),cup=.35,th=.018)
    husk(M,[A(p)@H[0].T+H[1] for p in [(0,.20,.02),(0,.32,-.08),(0,.40,-.26),(0,.36,-.42)]],.10,(0,1,.3),cup=.5)
    for i in range(6):
        t=(i-2.5)/2.5; p=[(t*.05,.21,.05),(t*.10,.36,.06),(t*.18,.48,-.02),(t*.26,.50,-.16)]; M.add(leaf([A(q)@H[0].T+H[1] for q in p],[(0,.022),(.5,.03),(1,.003)],lambda a,v,s:paint(grad([(0,'#ffe9a0'),(.5,'#e8923a'),(1,'#a2383a')],v),s=.6),up=(0,.5,1),cup=.3,th=.012,n=60,k=16))
    # the tail ends in silk
    M.on('t3')
    e=S[-1]; d=nz(S[-1]-S[-12])
    for i in range(9):
        t=i/9*2*np.pi; o=np.cos(t)*A([1,0,0])+np.sin(t)*A([0,0,1]); L=.42+.12*(i%3); M.add(leaf([e-d*.08,e+d*.12+o*.06,e+d*L*.8+o*.17,e+d*L*1.1+o*.24+[0,-.08,0]],[(0,.03),(.45,.05),(1,.003)],lambda a,v,s:paint(grad([(0,'#ffe9a0'),(.5,'#e8923a'),(1,'#a2383a')],v),s=.6,g=.15),up=-o+d*.4,cup=.35,th=.013,n=70,k=18))
    for i in range(4):
        t=i/4*2*np.pi+.4; o=np.cos(t)*A([1,0,0])+np.sin(t)*A([0,0,1]); husk(M,[e-d*.14,e+d*.06+o*.12,e+d*.20+o*.24,e+d*.22+o*.36],.07,-o+d,cup=.35,th=.016)
    return M
