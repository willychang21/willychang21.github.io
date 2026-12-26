from geo import *
V0,V1,V2,EL='#2a1645','#5b2f8f','#a86be8','#e3b8ff'
BONE,BONE2='#f1ebe6','#b7a9c2'
def chip(M,T,z,glow='#c78bff',body0='#241a3a',pins=5,gold='#f1c25e',mark=True):
    """the plate itself: a dark package, gold rim, traces, a live die"""
    sq=lambda r,c:[(r-c,-r),(r,-r+c),(r,r-c),(r-c,r),(-r+c,r),(-r,r-c),(-r,-r+c),(-r+c,-r)]
    M.add(slab(sq(z,z*.16),.085*z/.3,.02*z/.3,one('#d9b265',m=.8),one('#8f6530',m=.7)),T)
    def fn(u,v): return np.stack([(u*2-1)*z*.90,(v*2-1)*z*.90,np.full_like(u,.0465*z/.3)],-1)
    k=z/.3
    tr=[]
    for a in range(4):
        R=rot(0,0,a*np.pi/2)[:2,:2]
        for L in ([(.0,.13),(.0,.27)],[(.06,.13),(.06,.17),(.12,.23),(.12,.27)],[(-.06,.13),(-.06,.17),(-.12,.23),(-.12,.27)],[(.10,.13),(.13,.155),(.19,.155),(.215,.18),(.215,.215)]): tr.append([R@(A(p)*k) for p in L])
    dots=A([L[-1] for L in tr])
    def pf(u,v,s):
        p=np.stack([(u*2-1)*z*.90,(v*2-1)*z*.90],-1); q=np.abs(p).max(1); d=segd(p,tr)
        c=mix(body0,'#3d2c62',ss(.2*k,.0,np.linalg.norm(p-[-.08*k,.1*k],axis=1))); w=ss(.0085*k,.005*k,d); c=mix(c,glow,w); dd=np.min(np.linalg.norm(p[:,None]-dots[None],axis=2),1); w2=ss(.018*k,.014*k,dd); c=mix(c,'#fff0ff',w2)
        fr=ss(.122*k,.119*k,q)*ss(.103*k,.106*k,q); c=mix(c,gold,fr); return paint(c,e=np.maximum(w*.55,w2*.8)*(s>0),g=.25,m=fr*.8)
    q=sheet(fn,pf,nu=420,nv=420,th=.002,out=(0,0,1)); M.add(q,T)
    die=[(.075*k*np.cos(t),.075*k*np.sin(t)) for t in np.arange(4)*np.pi/2]
    M.add(slab(die,.10*k,.022*k,one('#f6e6ff',e=.75),one(glow,e=.7)),(T[0],T[1]+T[0]@A([0,0,.045*k])))
    if pins:
        for a in range(4):
            for i in range(pins):
                x=(i-(pins-1)/2)*z*1.45/pins; R=T[0]@rot(0,0,a*np.pi/2); P=[(x,z*.96,0),(x,z*1.10,.0),(x,z*1.17,-.03*k),(x,z*1.19,-.085*k)]
                M.add(tube([R@A(p)+T[1] for p in P],[(0,.018*k),(1,.013*k)],flat(gold,m=.85),n=30,k=12,up=R@A([0,0,1.]),flat=.6))
def beetle():
    M=Model(**{'head':((0,.80,.50),),'jaw*':((.12,.70,.74),'head'),'spark':((0,.90,1.38),'head'),'ely*':((.08,1.02,.08),),'soft*':((.24,.93,-.10),)}) 
    # body
    def f(P):
        d=ell(P,(0,.78,-.42),(.40,.27,.58),rot(-.20,0,0)); d=smin(d,ell(P,(0,.86,.22),(.36,.25,.28)),.07); return smin(d,ell(P,(0,.76,.56),(.23,.17,.20)),.05)
    def pf(V,N):
        x,y,z=V.T; c=grad([(.45,'#1d1030'),(.75,'#3a1f63'),(1.05,'#6b3aa6')],y); c=mix(c,'#14091f',.8*ss(.75,.95,np.abs(np.sin(z*17)))*ss(.2,-.2,N[:,1])); return paint(c,g=.45)
    B=body(f,(-.6,.35,-1.2),(.6,1.3,.95),.0085,pf); M.add(B)
    # wing cases, lifted; bone edges, traces inside
    for s in (1,-1):
        def fn(u,v,s=s):
            w=.46*np.sqrt(np.clip(1-(np.abs(v-.42)/np.where(v<.42,.425,.585))**2.4,0,1)); x=w*u; z=.10-1.40*v; y=.30*np.sin(np.pi*(.06+.94*v))**.7*(1-.55*u**2)*np.clip(w/.2,0,1)
            P=np.stack([x,y,z],-1); R=rot(.16,-.30,0)@rot(0,0,.42); P=P@R.T+A([.06,1.02,-.04]); return P*[s,1,1]
        seg=[[(.0,.10),(.45,.10),(.62,.20),(.62,.52)],[(.0,.24),(.32,.24),(.44,.32),(.44,.62),(.30,.74)],[(.0,.40),(.22,.40),(.28,.46),(.28,.60)],[(.62,.38),(.80,.46),(.80,.60)],[(.44,.62),(.58,.72)]]
        def wp(u,v,q):
            top=q*ORI>0; p=np.stack([u*.5,v*1.4],-1); d=segd(p,[[(a*.5,b*1.4) for a,b in L] for L in seg]); w=ss(.016,.010,d); dt=np.min(np.stack([np.hypot(p[:,0]-L[-1][0]*.5,p[:,1]-L[-1][1]*1.4) for L in seg]),0); w=np.maximum(w,ss(.034,.028,dt)); hole=ss(.016,.012,dt); w=w*(1-hole)
            c=grad([(0,'#7d45c4'),(.4,'#4a2683'),(.85,'#2c1650'),(1,'#7d45c4')],v); c=mix(c,'#a974ee',.35*ss(.5,.0,u)); edge=np.maximum(ss(.86,.90,u),np.maximum(ss(.95,.985,v),ss(.045,.02,v))); c=mix(c,EL,w); c=mix(c,mix(BONE,BONE2,ss(.2,1,v)),edge); inner=mix('#c593ff','#5b2f8f',u); c=c if top else inner; return paint(c,g=.6*top,e=w*.6 if top else .15,s=.2)
        global ORI; ORI=1; M.on('ely*'); M.add(sheet(fn,wp,nu=260,nv=460,th=.022,out=(0,1,0)))
        # the soft wing beneath
        M.on('soft*')
        M.add(leaf([(s*.24,.93,-.10),(s*.62,.98,-.50),(s*1.10,.98,-.92),(s*1.52,.88,-1.24)],[(0,.03),(.3,.17),(.7,.25),(.92,.14),(1,.01)],lambda a,v,_:(lambda k:paint(mix(grad([(0,'#8d55d8'),(.6,'#b27cf0'),(1,'#dcb8ff')],v),'#ffffff',k*.7),e=.10+.30*k,s=.8))(np.maximum(ss(.05,.02,np.abs(a)),ss(.06,.02,np.abs(((v*7+np.abs(a)*1.6)%1)-.5)))),up=(0,1,.2),cup=.12,th=.007,n=200,k=80))
    M.on()
    # shield with the chip set into it
    th=[(.00,.36),(.15,.31),(.33,.36),(.42,.20),(.38,-.04),(.43,-.26),(.26,-.23),(.12,-.33),(0,-.29)]; th=th+[(-x,y) for x,y in th[::-1][1:-1]]
    T=(rot(-.86,0,0),A([0,1.085,.27])); M.add(slab(A(th)*1.13,.10,.035,one(BONE,g=.2),one(BONE2)),T); M.add(slab(A(th)*.93,.135,.02,one('#4a2683',g=.5),one('#2c1650')),T)
    chip(M,(T[0],T[1]+T[0]@A([0,.01,.095])),.205,pins=5)
    for s in (1,-1):  # shoulder horns
        M.add(tube([(s*.36,1.12,.08),(s*.58,1.28,.06),(s*.70,1.50,.12),(s*.66,1.70,.24)],[(0,.10),(.4,.075),(1,.003)],lambda a,v:paint(mix(grad([(0,BONE2),(.45,BONE),(.75,'#c593ff'),(1,'#f3dcff')],v),'#8d7ba0',.5*ss(.7,1,np.sin(v*50))*(v<.55)),g=.35,e=.5*ss(.7,1,v)),n=120,k=36))
    # skull-like face
    M.on('head')
    fa=[(0,.24),(.10,.20),(.22,.24),(.25,.08),(.17,-.05),(.13,-.20),(.05,-.29),(0,-.31)]; fa=fa+[(-x,y) for x,y in fa[::-1][1:-1]]; F=(rot(-.34,0,0),A([0,.80,.755])); M.add(slab(fa,.09,.035,one(BONE,g=.25),one(BONE2)),F)
    M.add(slab([(0,.15),(.045,.06),(0,-.16),(-.045,.06)],.13,.02,one('#c593ff',e=.5),one('#7d45c4')),F)
    for s in (1,-1): M.add(slab([(s*.055,.02),(s*.175,.10),(s*.165,.035),(s*.09,-.03)],.112,.008,one('#fbeaff',e=.75),one('#b05cff',e=.6)),F)
    # stag jaws: forked, with a spark between
    def jaw(P): return smin(limb(P,[(.10,.70,.74),(.34,.68,.92),(.44,.76,1.18),(.34,.88,1.42),(.16,.95,1.54)],[.085,.085,.07,.045,.006]),limb(P,[(.42,.76,1.16),(.28,.80,1.22),(.19,.86,1.24)],[.055,.035,.005]),.03)
    M.on('jaw*'); M.add(body(jaw,(0,.5,.6),(.6,1.1,1.66),.0068,lambda V,N:paint(grad([(.75,'#3a1f63'),(.92,'#6b3aa6'),(1.06,BONE2),(1.2,BONE),(1.34,'#a86be8'),(1.54,'#d9b0ff')],V[:,2]),g=.35,e=.42*ss(1.38,1.52,V[:,2]))),mirror=True)
    M.on('spark'); M.add(ball((0,.90,1.38),.045,lambda U:paint(mix('#b05cff','#ffffff',ss(.2,.9,U[:,2])),e=1)))
    rn=np.random.default_rng(5)
    for s in (1,-1): 
        P=[A([s*.17,.94,1.52]),A([s*.12,.99,1.46]),A([s*.10,.90,1.44]),A([s*.04,.93,1.39])]; M.add(tube([p for p in P],[(0,.010),(1,.014)],flat('#d9a8ff',e=.7),n=60,k=10))
        M.on('head'); M.add(tube([(s*.20,.90,.78),(s*.42,.98,1.0),(s*.70,1.12,1.06),(s*.96,1.30,.96),(s*1.10,1.34,.80)],[(0,.03),(.6,.018),(1,.012)],lambda a,v:paint(mix('#3a1f63','#f1c25e',ss(.45,.5,np.sin(v*40)*.5+.5)),m=.5),n=160,k=16)); M.add(ball((s*1.11,1.34,.79),.032,flat(EL,e=.9)))
    R=rot(-.17,0,0); M.turn(R,A([0,.10,0]))
    for i,z0 in enumerate((.34,.02,-.32)): M.bone(f'leg{i}*',(.24,.80+z0*.17,z0))
    # six legs: gold pins from a violet thigh
    for s in (1,-1):
        for i,(z0,z1,o) in enumerate(((.34,.72,.92),(.02,.0,1.10),(-.32,-.74,1.02))):
            M.on(f'leg{i}*')
            k=A([s*.66,.98,(z0+z1)/2]); M.add(tube([(s*.22,.80+z0*.17,z0),(s*.46,.90,z0*.6+z1*.4),k],[(0,.085),(.5,.105),(1,.06)],lambda a,v:paint(grad([(0,'#2a1645'),(.6,'#5b2f8f'),(1,'#a86be8')],v),g=.5),n=60,k=28))
            M.add(ball(k,.066,flat('#d9a24c',m=.9)))
            e=A([s*o,0,z1*1.12]); m=(k+e)/2+A([s*.16,.12,0]); M.add(tube([k,m,e],[(0,.055),(.35,.082),(.7,.05),(1,.004)],lambda a,v:paint(mix(grad([(0,'#c98f38'),(.45,'#f1c25e'),(.75,BONE),(1,'#ffffff')],v),'#7d45c4',.9*ss(.03,.02,np.abs(v-.52))),m=.75*ss(.75,.55,v),g=.3),n=100,k=24,flat=.55,up=(0,0,1)))
            M.add(leaf([k+[0,-.02,0],k+A([s*.12,.10,0]),k+A([s*.17,.24,-.02])],[(0,.05),(.4,.05),(1,.003)],flat(BONE,g=.3),up=(0,0,1),cup=.2,th=.018,n=40,k=16))
    return M
def ruin():
    M=Model(**{'ant*':((.20,1.26,.46),),**{f'leg{i}*':((.44,.98,z),) for i,z in enumerate((.30,.02,-.30,-.62))},'sh0':((0,1.42,-1.18),),'sh1':((.40,1.60,-.98),),'sh2':((-.36,1.56,-1.26),)}); ST,ST2,WD,WD2,AM='#cdb491','#8f7657','#5a3a2c','#33201c','#ffa23a'
    def plate(poly,T,d=.12,inset=.80,groove=None,mirror=False,z=1):
        """a stone cover over dark wood, with a lit groove cut across it"""
        parts=[slab(poly,d,.022,one(ST),one(ST2),T),slab(A(poly)*inset,d*1.22,.012,one(WD),one(WD2),T)]
        c=A(poly).mean(0); 
        for L in groove or []:
            for a,b in zip(L[:-1],L[1:]):
                a,b=A(a,float),A(b,float); e=nz(b-a); n=A([-e[1],e[0]]); w=.014; parts.append(slab([a-e*w-n*w,b+e*w-n*w,b+e*w+n*w,a-e*w+n*w],d*1.36,.004,one('#ffc861',e=.85),one('#ff7a1c',e=.6),T))
        for p in parts: M.add(p,mirror=mirror)
    # the package: a long carapace of three plates, notch at the front like pin one
    T0=lambda y,z,r:(rot(-np.pi/2+r,0,0),A([0,y,z]))
    A1=[(0,.30),(.10,.30),(.16,.36),(.40,.36),(.50,.24),(.50,-.20),(.42,-.28),(0,-.28)]; m=lambda L:L+[(-x,y) for x,y in L[::-1] if x>0]
    g1=lambda s:[[(s*.12,-.16),(s*.12,.0),(s*.22,.10),(s*.22,.20)],[(s*.24,-.16),(s*.24,-.04),(s*.34,.06),(s*.34,.18)]]
    plate(m(A1),T0(1.02,.0,.10),.20,.84,g1(1)+g1(-1))
    A2=[(0,.20),(.40,.20),(.46,.12),(.40,-.22),(.30,-.30),(0,-.24)]; plate(m(A2),T0(1.06,-.50,-.18),.17,.80,[[(-.24,.08),(-.24,-.04),(-.12,-.12),(.12,-.12),(.24,-.04),(.24,.08)]])
    A3=[(0,.16),(.30,.16),(.34,.08),(.24,-.26),(0,-.40)]; plate(m(A3),T0(.94,-.96,-.42),.14,.76,[[(0,.06),(0,-.22)]])
    # under body, turned in wood and brass
    M.add(lathe([(0,.62),(.20,.64),(.30,.72),(.33,.80),(.30,.86),(.34,.90),(.30,.96),(0,.98)],lambda a,v,P:paint(mix(WD,'#c9954a',ss(.02,.012,np.abs(P[:,1]-.90))),m=ss(.02,.012,np.abs(P[:,1]-.90))*.8),n=200,m=100),(np.diag([1.0,1,1.5]),A([0,.02,-.15])))
    # the eye: brass rings, petals, a square die that burns
    E=(rot(-.10,0,0),A([0,.98,.52])); 
    def ring(r,w,h,c,z,**k): M.add(lathe([(r-w,z-h),(r+w,z-h),(r+w*1.1,z),(r+w,z+h),(r-w,z+h),(r-w,z-h)],flat(c,**k),n=200,m=60),(E[0]@rot(np.pi/2,0,0),E[1]))
    M.add(slab([(.30*np.cos(t),.30*np.sin(t)) for t in np.arange(8)*np.pi/4+np.pi/8],.24,.03,one(ST),one(ST2)),E); ring(.225,.028,.03,'#d9a24c',.13,m=.9); ring(.165,.012,.02,'#8f5f2c',.135,m=.8)
    M.add(slab([(.20*np.cos(t),.20*np.sin(t)) for t in np.arange(24)*np.pi/12],.25,.01,one('#241312'),one('#241312')),E)
    M.add(slab([(.115*np.cos(t),.115*np.sin(t)) for t in np.arange(4)*np.pi/2],.33,.035,one('#fff1c4',e=1),one('#ff7a1c',e=.9)),E)
    for i in range(8):
        t=i*np.pi/4+np.pi/8; M.add(slab([(.135,-.012),(.185,-.018),(.185,.018),(.135,.012)],.262,.003,one('#ffb040',e=.8),one('#ff7a1c',e=.6)),(E[0]@rot(0,0,t),E[1]))
    for s in (1,-1):  # brow plates and feelers
        M.on(); plate([(s*.03,.31),(s*.30,.30),(s*.46,.42),(s*.40,.18),(s*.31,.12),(s*.24,.20)],(E[0]@rot(-.12,0,0),E[1]+[0,.02,.06]),.09,.72)
        P=[A([s*.20,1.26,.46]),A([s*.36,1.46,.58]),A([s*.62,1.60,.60]),A([s*.92,1.62,.48])]
        M.on('ant*')
        for a,b,w in zip(P[:-1],P[1:],(.05,.043,.034)):
            d=nz(b-a); L=np.linalg.norm(b-a); Q=frame(np.cross(d,[0,0,1.]) ,d); Q=np.stack([np.cross(d,nz(np.cross(d,[0,0,1.]))),d,nz(np.cross(d,[0,0,1.]))],1); M.add(slab([(-w,.02),(w,.02),(w*.8,L-.03),(-w*.8,L-.03)],w*1.6,.012,one(ST),one(ST2)),(Q,a)); M.add(ball(a,w*1.05,flat('#d9a24c',m=.9)))
        M.add(slab([(0,.13),(.05,0),(0,-.13),(-.05,0)],.05,.018,one('#fff1c4',e=.9),one('#ff7a1c',e=.8)),(np.eye(3),P[-1]+A([s*.06,.02,0])))
    M.on()
    # eight legs bent like the pins of a package
    for s in (1,-1):
        for i,(z,o,q) in enumerate([(.30,.98,.50),(.02,1.10,.10),(-.30,1.12,-.42),(-.62,1.0,-.98)]):
            h=A([s*.44,.98,z]); k=A([s*(o-.22),1.22-.05*abs(i-1),(z*.5+q*.5)]); f=A([s*o,.42,q]); g=A([s*(o+.05),0,q*1.06])
            M.on(f'leg{i}*'); M.add(ball(h,.062,flat('#b98238',m=.9))); M.add(ball(k,.068,flat('#b98238',m=.9))); M.add(ball(f,.045,flat('#b98238',m=.9)))
            def bone(a,b,w0,w1,lit):
                d=nz(b-a); L=np.linalg.norm(b-a); n=nz(np.cross(d,[0,0,1.])*s*1.0); n=nz(np.cross(d,A([0,0,1.]))) ; n=n*np.sign(n@A([s,.3,0]) or 1); Q=np.stack([np.cross(d,n),d,n],1)
                pol=[(-w0*.6,.03),(w0*.6,.03),(w0,L*.25),(w1,L-.04),(-w1,L-.04),(-w0,L*.25)]; M.add(slab(pol,w0*1.1,.02,one(ST),one(ST2)),(Q,a)); c=A(pol).mean(0); M.add(slab((A(pol)-c)*[.62,.74]+c,w0*1.34,.01,one(WD),one(WD2)),(Q,a))
                if lit: M.add(slab([(-.013,L*.28),(.013,L*.28),(.013,L*.70),(-.013,L*.70)],w0*1.5,.003,one('#ffc861',e=.85),one('#ff7a1c',e=.6)),(Q,a))
            bone(h,k,.085,.07,False); bone(k,f,.115,.06,True)
            d=nz(g-f); L=np.linalg.norm(g-f); n=A([0,0,1.]); x=np.cross(d,n); M.add(slab([(-.065,.02),(.065,.02),(.045,L*.45),(0,L),(-.045,L*.45)],.075,.014,one('#e0ab54',m=.8),one('#9a6a30',m=.7)),(np.stack([np.cross(d,nz(n-d*(n@d))),d,nz(n-d*(n@d))],1),f))
    # stone pauldrons over the knees
    for s in (1,-1):
        for i,(z,o,q) in enumerate(((.30,.98,.50),(.02,1.10,.10),(-.30,1.12,-.42),(-.62,1.0,-.98))):
            M.on(f'leg{i}*')
            k=A([s*(o-.17),1.235-.05*abs(z*2),(z*.5+q*.5)]); T=(rot(0,s*(np.pi/2-.25*0),0)@rot(-.55,0,0),k); plate([(-.10,.10),(0,.20),(.10,.10),(.085,-.12),(0,-.20),(-.085,-.12)],T,.07,.68,[[(0,-.06),(0,.07)]])
    # broken pieces that still float behind it
    for i,(c,r,z) in enumerate((((0,1.42,-1.18),(.3,.2,.5),.16),((.40,1.60,-.98),(.6,.5,.2),.10),((-.36,1.56,-1.26),(.2,-.4,.9),.12))):
        M.on(f'sh{i}')
        T=(rot(*r),A(c)); plate(A([(-1,-.6),(0,-1),(1,-.5),(.8,.6),(-.1,1),(-.9,.5)])*z,T,.07,.7,[[(-.4*z,-.1*z),(.4*z,.1*z)]])
    return M
