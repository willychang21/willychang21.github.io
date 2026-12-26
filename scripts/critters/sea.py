from geo import *
def drop(M,c,s=1,e=.5):
    M.add(lathe([(0,1.7),(.10,1.35),(.38,.75),(.62,.2),(.60,-.28),(.33,-.6),(0,-.68)],lambda a,v,P:paint(mix(grad([(0,'#eaffff'),(.5,'#7fe0f5'),(1,'#2f86d8')],v),'#ffffff',ss(.90,.97,nz(P-[0,-.1,0])@nz(A([-.5,.5,.8])))),g=.9,e=e,s=.8),n=60,m=50),at(c,(0,0,0),.1*s))
def lizard():
    M=Model(**{'t1':((0,.55,-.66),),'t2':((.08,.36,-1.04),'t1'),'t3':((.58,.40,-1.46),'t2'),'neck':((0,1.0,.12),),'head':((0,1.36,.33),'neck'),'eye*':((.18,1.52,.52),'head'),'frill':((0,1.34,.22),'neck'),'fl*':((.20,.80,.16),),'hl*':((.24,.70,-.30),)})
    tail=lambda V:[('t1',ss(-.5,-.8,V[:,2])),('t2',ss(-.95,-1.2,V[:,2])),('t3',ss(.45,.65,V[:,0])*(V[:,2]<-.9))]
    M.on(lambda V:[('neck',ss(.95,1.2,V[:,1])*(V[:,2]>-.1)),*[(n+q,ss(.80,.50,V[:,1])*ss(.1,.28,V[:,0]*k)*(V[:,2]>-.02 if n=='fl' else (V[:,2]<=-.02)&(V[:,2]>-.62))) for q,k in (('L',1),('R',-1)) for n in ('fl','hl')],*tail(V)])
    f=lambda P:smin(smin(smin(ell(P,(0,.80,-.10),(.34,.37,.46),rot(.45,0,0)),limb(P,[(0,.92,.05),(0,1.12,.22),(0,1.32,.30)],[.27,.215,.20]),.14),
        limb(P,[(0,.70,-.40),(0,.52,-.72),(.10,.36,-1.06),(.34,.30,-1.34),(.62,.42,-1.46),(.76,.72,-1.42),(.70,1.02,-1.34),(.50,1.14,-1.26),(.34,1.02,-1.22)],[.27,.20,.155,.125,.10,.09,.085,.08,.07]),.12),
        smin(np.minimum(limb(P*[-1,1,1],[(.18,.82,.14),(.36,.58,.24),(.30,.34,.18),(.33,.10,.34)],[.16,.125,.085,.085]),limb(P,[(.18,.82,.14),(.36,.60,.28),(.32,.40,.36),(.36,.16,.56)],[.16,.125,.085,.085])),
             np.minimum(limb(P*[-1,1,1],[(.20,.72,-.32),(.47,.60,-.26),(.44,.32,-.52),(.48,.09,-.34)],[.21,.185,.10,.09]),limb(P,[(.20,.72,-.32),(.47,.60,-.20),(.44,.32,-.44),(.48,.09,-.22)],[.21,.185,.10,.09])),.05),.09)
    def pf(V,N):
        z,y,x=V[:,2],V[:,1],V[:,0]; belly=ss(.15,.75,N[:,2]*.9-N[:,1]*.55)*ss(.16,.09,np.abs(x))*ss(.42,.6,y)*ss(-.45,-.2,z)
        c=grad([(.0,'#12305c'),(.30,'#1f5f8f'),(.55,'#2f8fae'),(.85,'#46b4c2'),(1.3,'#8adfd8')],y+.12*np.sin(z*3)); 
        st=ss(.35,.6,np.sin(z*17+np.abs(x)*9)); c=mix(c,'#173f78',.75*st*ss(-.1,.5,N[:,1])*ss(-1.1,-.9,z))
        c=mix(c,mix('#fbf4e2','#d8d4cf',ss(.5,1,np.sin(y*46))*.55),belly)
        h=ss(-1.36,-1.42,z)*0; t=ss(.60,.68,x)*(z<-1.0)+ (z<-1.15)*(y>.8); t=np.clip(t,0,1); c=mix(c,mix('#c98a45','#f0c37c',ss(.2,.9,np.sin(y*30+x*20)*.5+.5)),t)
        foot=ss(.16,.06,y)*(z>-.8); c=mix(c,'#0f2548',foot*.8); return paint(c,g=.22+.4*t)
    B=body(f,(-.75,-.03,-1.7),(1.0,1.62,.8),.0085,pf); M.add(B)
    M.on('t2')
    # a gold band where the tail turns into a handle
    for p,q,r in (((.60,.40,-1.455),(.66,.47,-1.455),.105),): 
        d=nz(A(q)-A(p)); M.add(lathe([(.09,-.05),(r,-.05),(r+.022,0),(r,.05),(.09,.05)],flat('#f4c868',m=.9),n=80,m=40),(frame(d)@rot(np.pi/2,0,0),A(p)))
    for s,z,zz in ((1,.60,1),(-1,.38,1)): M.on('fl*'); claws(M,(s*(.36 if s>0 else .33),.06,z),(s*.15,0,1),3,.16,.045,'#dfe9ee','#8fa3b8',.6,.35)
    for s,z in ((1,-.16),(-1,-.28)): M.on('hl*'); claws(M,(s*.48,.06,z),(s*.25,0,1),3,.16,.05,'#dfe9ee','#8fa3b8',.6,.35)
    for s in (1,-1):  # fins at the elbows and knees, like folded umbrellas
        for (x,y,z,L) in ((.36,.60,.18,.34),(.50,.60,-.34,.40)):
            M.on('fl*' if z>0 else 'hl*')
            for j in range(3):
                a=(j-1)*.42; q=A([s*x,y-.02-.05*j,z]); d=nz(A([s*.55,.45-.42*j,-.85])); M.add(leaf([q-d*.02,q+d*L*.45+[0,.03,0],q+d*L*(1-.12*j)],[(0,.05),(.4,.075),(1,.003)],lambda a,v,_:paint(mix(grad([(0,'#1f5f8f'),(.55,'#3fb0cc'),(1,'#d8fff8')],v),'#f4cf7a',ss(.07,.03,np.abs(a))*.9),s=.7,e=.25*ss(.7,1,v)),up=(s*.8,.6,.2),cup=.4,th=.016,n=60,k=26))
    # back fins
    M.on(tail)
    for i in range(6):
        t=i/5; p=A([0,1.12-.09*i-.03*i*i*.5,-.22-.155*i]); M.add(leaf([p+[0,-.06,0],p+[0,.10,-.05],p+[0,.22-.02*i,-.17]],[(0,.10),(.4,.08),(1,.004)],lambda a,v,s:paint(grad([(0,'#1f5f8f'),(.6,'#59d3dd'),(1,'#d8fff8')],v),s=.8,e=.35*ss(.6,1,v)),up=(1,0,0),cup=0,th=.02,n=50,k=24))
    # head
    M.on('head')
    H=at((0,1.44,.40),(.10,0,0))
    g=lambda P:smin(smin(ell(P,(0,.05,-.02),(.235,.20,.25)),ell(P,(0,-.045,.22),(.165,.105,.22)),.09),ell(P,(0,-.10,.05),(.20,.09,.2)),.06)
    def hp(V,N):
        x,y,z=V.T; c=grad([(-.2,'#f7efdd'),(-.06,'#e8efe6'),(.02,'#57bfca'),(.2,'#1f6f9f')],y-.12*ss(.0,.4,z)*0+.0); mask=ss(.02,-.02,np.abs(np.abs(x)-.0)-.05-.10*ss(.0,.25,y))*ss(-.05,.05,z); c=mix(c,'#f8fbf4',mask*.9); c=mix(c,'#123a6b',ss(.012,.0,np.abs(y+.062+.03*z-.05*np.abs(x)*3))*ss(.05,.12,z)*.85)
        c=mix(c,'#0f2f58',ss(.02,.012,np.hypot(np.abs(x)-.045,y+.005))*ss(.36,.40,z)); return paint(c,g=.25)
    hd=body(g,(-.32,-.3,-.36),(.32,.34,.52),.0058,hp); hd=xf(hd,H); M.add(hd)
    for s in (1,-1):
        p=A([s*.18,.075,.13])@H[0].T+H[1]; M.on('eye*'); beye(M,hd,p,.070,.054,s*-.38); M.on('head')
        # brow blades and cheek fins
        M.add(leaf([(s*.10,.13,.26),(s*.20,.17,.12),(s*.30,.26,-.06),(s*.36,.42,-.20)],[(0,.01),(.35,.05),(.7,.045),(1,.003)],lambda a,v,_:paint(grad([(0,'#fbfdf6'),(.6,'#dff3f0'),(1,'#5fd0da')],v),g=.3),up=(s*.3,.9,.4),cup=.25,th=.018,n=80,k=24),H)
    M.add(tube([(0,.17,.12),(0,.30,.14),(0,.44,.10),(0,.60,.02)],[(0,.075),(.3,.055),(1,.003)],lambda a,v:paint(mix(grad([(0,'#fff1c9'),(.4,'#f3c465'),(1,'#fff6d6')],v),'#8f5a24',.5*ss(.6,.9,np.sin(v*30))*(v<.55)),m=.55),n=100,k=36),H)
    M.on('frill')
    # the frill: an umbrella, eight ribs, a scalloped hem
    C=A([0,1.34,.22]); Rm=rot(-.42,0,0); K=10; a0=.62; tot=2*np.pi-2*a0
    def pt(u,v):
        an=-np.pi/2+a0+u*tot; q=u*K; fr=q-np.floor(q); sc=1-.13*np.sin(np.pi*fr)*v**3; R=(.15+.93*v)*sc; z=-.34*(1-np.cos(v*1.35))*-1-.26*v*0+.05*np.sin(np.pi*fr)*v*(1-v)*4*-1
        z=.30*v**2.0-.06*np.sin(np.pi*fr)*np.sin(np.pi*np.clip(v,0,1)); return np.stack([np.cos(an)*R,np.sin(an)*R,z],-1)@Rm.T+C
    def fp(u,v,s):
        q=u*K; fr=q-np.floor(q); m=np.abs(fr-.5)*2; inn=s*FS>0
        base=grad([(0,'#0f2c5e'),(.35,'#1c559a'),(.7,'#3b9fc8'),(.93,'#8fe6e2'),(1,'#e8fff6')],v) if inn else grad([(0,'#123463'),(.5,'#256f9f'),(1,'#7fdcda')],v)
        c=mix(base,'#0d2450',.35*ss(.6,1,m)); hem=ss(.89,.905,v)*ss(.945,.93,v); c=mix(c,'#f4cf7a',hem)
        # rain drops painted in each panel
        dm=np.zeros(len(u))
        for (cu,cv,r) in ((.5,.70,.055),(.30,.52,.036),(.70,.50,.036),(.5,.36,.028)):
            dx=(fr-cu)*(tot/K)*(.15+.93*cv); dy=(v-cv); w=np.where(dy>0,.75,1.25-1.0*0); rr=np.hypot(dx*(1+np.clip(-dy/r,0,3)*.75),dy*np.where(dy>0,1.,.52)); dm=np.maximum(dm,ss(r,r*.82,rr))
        c=mix(c,'#c9fbff',dm*.85); return paint(c,e=np.maximum(dm*.45,.35*ss(.95,1,v)),s=.65,g=.12)
    global FS; FS=1
    fr=sheet(pt,fp,nu=900,nv=200,th=.012,out=(0,0,1)); M.add(fr)
    for i in range(K+1):
        u=i/K; vs=np.linspace(.02,1.0,12); P=pt(np.full(12,min(u,1-1e-9) if i<K else 1-1e-9),vs); n=Rm@A([0,0,1.]); P=P+n*.014
        M.add(tube(P,[(0,.03),(.6,.02),(1,.013)],lambda a,v:paint(grad([(0,'#f3c465'),(1,'#fff1c4')],v),m=.7),n=70,k=18))
        e=P[-1]; o=nz(P[-1]-P[-2]); M.add(ball(e+o*.02,(.032,)*3,flat('#ffe9a8',m=.6),n=24,m=16)); 
        if i%2==0 and 0<i<K: drop(M,e+o*.03+[0,-.24,.02],.95)
    return M
def bat():
    M=Model(**{'t1':((0,.55,-.08),),'t2':((0,.0,-.12),'t1'),'head':((0,1.28,.08),),'eye*':((.150,1.505,.36),'head'),'ear*':((.17,1.68,.08),'head'),'wing*':((.18,1.28,-.02),),'drops':((0,0,0),)})
    wing=lambda V:[('wing*',ss(.2,.42,np.abs(V[:,0])))]; tail=lambda V:[('t1',ss(.64,.42,V[:,1])),('t2',ss(.15,-.15,V[:,1]))]
    M.on(lambda V:[('head',ss(1.22,1.36,V[:,1])),*tail(V)])
    f=lambda P:smin(smin(ell(P,(0,1.02,.04),(.29,.36,.26)),ell(P,(0,1.50,.12),(.285,.25,.26)),.10),smin(ell(P,(0,1.42,.36),(.12,.085,.12)),limb(P,[(0,.86,0),(0,.62,-.06),(0,.45,-.1)],[.24,.15,.07]),.05),.08)
    def pf(V,N):
        x,y,z=V.T; c=grad([(.5,'#1c2f66'),(.9,'#2d5a9c'),(1.3,'#4b8fc4'),(1.75,'#2f5fa6')],y); face=ss(.30,.24,np.hypot(x*1.0,(y-1.44)*1.12))*ss(.18,.28,z); c=mix(c,'#f1f5f2',face); c=mix(c,'#2f5fa6',ss(.05,.03,np.abs(x))*ss(1.47,1.56,y)*face)
        ch=ss(.22,.15,np.hypot(x,(y-1.0)*.7))*ss(.1,.2,z); c=mix(c,'#dbe9ee',ch); c=mix(c,'#17264f',ss(.05,.04,np.hypot(x*.8,y-1.455))*ss(.43,.46,z)); return paint(c,g=.12)
    B=body(f,(-.4,.33,-.3),(.4,1.82,.56),.0065,pf); M.add(B)
    M.on('eye*'); [beye(M,B,(s*.150,1.505,.36),.070,.060,s*-.35,look=(-s*.12,0)) for s in (1,-1)]
    # ruff
    M.on()
    for r,(n,y,L,rr) in enumerate([(13,1.22,.34,.20),(11,1.27,.27,.19)]):
        for i in range(n):
            t=(i+.5*r)/n*2*np.pi; d=A([np.sin(t),0,np.cos(t)]); p=A([0,y,.05])+d*rr*[1.1,1,1]
            M.add(leaf([p,p+d*.13+[0,.02,0],p+d*.20+[0,-L*.55,0],p+d*.17+[0,-L,0]],[(0,.06),(.35,.10),(.7,.06),(1,.003)],lambda a,v,s:paint(grad([(0,'#5b9fd0'),(.45,'#d9ecf0'),(1,'#ffffff')],v),g=.1,s=.3),up=d+[0,.6,0],cup=.35,th=.016,n=60,k=24))
    # ears
    M.on('ear*')
    M.add(leaf([(.15,1.66,.08),(.25,1.88,.04),(.36,2.12,-.02),(.40,2.40,-.10)],[(0,.085),(.3,.155),(.65,.105),(1,.003)],lambda a,v,s:paint(mix(grad([(0,'#2f5fa6'),(.7,'#2a4c92'),(1,'#7fe6f0')],v),mix('#9fdcea','#f4c9d8',ss(.8,.1,v)),(ss(.68,.5,np.abs(a))*ss(.95,.75,v) if s*1>0 else 0*a)),s=.5,e=.5*ss(.85,1,v)),up=(.25,.1,1),cup=-.55,th=.02,n=120,k=50),mirror=True)
    # the ferrule crest
    M.on('head')
    M.add(tube([(0,1.72,.10),(0,1.90,.08),(0,2.14,.0)],[(0,.07),(.25,.05),(.3,.075),(.38,.045),(1,.004)],flat('#f4c868',m=.85),n=120,k=36))
    M.add(ball((0,1.70,.30),(.045,.065,.03),lambda U:paint(mix('#3fb7e8','#f2ffff',ss(.2,.8,U[:,1])),e=.9)))
    M.on(wing)
    # wings: an umbrella opened in two halves
    W=A([.62,1.62,-.10]); tips=[(1.02,2.36,-.34),(1.70,2.16,-.42),(2.04,1.58,-.40),(1.84,.98,-.28),(1.26,.62,-.12),(.62,.60,-.02)]; root=A([.20,1.02,-.08])
    def rib(T): T=A(T,float); d=T-W; return [W,W+d*.35+[0,.07,.05],W+d*.7+[0,.06,.04],T]
    Rb=[spline(rib(t),100) for t in tips]+[spline([W,(.42,1.40,-.06),(.28,1.18,-.06),root],100)]
    for j in range(len(Rb)-1):
        P0,P1=Rb[j],Rb[j+1]
        def fn(u,v):
            i=v*99; k=np.minimum(i.astype(int),98); w=(i-k)[...,None]; a=P0[k]*(1-w)+P0[k+1]*w; b=P1[k]*(1-w)+P1[k+1]*w; m=a*(1-u[...,None])+b*u[...,None]; s=np.sin(np.pi*u)[...,None]
            return m-(m-W)*s*.20*v[...,None]**2+A([0,0,-.10])*s*np.sin(np.pi*v*.9)[...,None]
        def wp(u,v,s,j=j):
            m=np.abs(u-.5)*2; c=grad([(0,'#1a2c63'),(.35,'#254f9c'),(.68,'#3f9fd0'),(.9,'#9deaf0'),(1,'#f0fffb')],v); c=mix(c,'#13224f',.4*ss(.55,1,m)); hem=ss(.885,.90,v)*ss(.94,.925,v); c=mix(c,'#f4cf7a',hem); sw=ss(.05,.03,np.abs(v-.62-.10*np.cos(u*2*np.pi)))+ss(.03,.015,np.abs(v-.48-.08*np.cos(u*2*np.pi))); c=mix(c,'#bff6fb',np.clip(sw,0,1)*.75); return paint(c,e=np.clip(sw,0,1)*.3+.35*ss(.95,1,v),s=.8,g=.15)
        M.add(sheet(fn,wp,nu=160,nv=260,th=.010),mirror=True)
    for j,P in enumerate(Rb):
        M.add(tube(P[::6]+[0,0,.012],[(0,.042),(.5,.028),(1,.014)],lambda a,v:paint(grad([(0,'#f0c060'),(1,'#fff1c4')],v),m=.7),n=100,k=18),mirror=True)
        if j<6: o=nz(P[-1]-P[-6]); M.add(ball(P[-1]+o*.02,(.036,)*3,flat('#ffe9a8',m=.6),n=24,m=16),mirror=True)
    f2=body(lambda P:smin(limb(P,[(.14,1.26,.0),(.36,1.42,-.03),(.62,1.62,-.1)],[.12,.085,.075]),ell(P,(.62,1.62,-.1),(.10,.10,.085)),.04),(0,1.1,-.3),(.8,1.8,.2),.007,lambda V,N:paint(mix('#4b8fc4','#2a4c92',ss(.1,.6,V[:,0])))); M.add(f2,mirror=True)
    claws(M,W+[.02,.07,.03],(.3,0,1),1,.18,.045,'#fff6dc','#e2b45a',0,-.6); claws(M,W*[-1,1,1]+[-.02,.07,.03],(-.3,0,1),1,.18,.045,'#fff6dc','#e2b45a',0,-.6)
    M.on()
    for s in (1,-1):
        M.add(body(lambda P:limb(P,[(s*.13,.86,.06),(s*.17,.70,.16),(s*.16,.58,.13)],[.11,.075,.045]),(-.4,.4,-.1),(.4,1.02,.4),.007,flat('#2a4c92'))); claws(M,(s*.16,.57,.14),(s*.05,0,1),3,.12,.03,'#fff1c4','#d9a441',.6,.7)
    # the tail is the handle
    M.on(tail)
    p=[(0,.62,-.07),(0,.35,-.12),(0,.02,-.12),(0,-.30,-.09),(.04,-.55,-.05),(.18,-.68,0),(.36,-.62,.04),(.42,-.45,.05)]
    M.add(tube(p,[(0,.10),(.25,.06),(.5,.055),(.62,.075),(.9,.08),(1,.055)],lambda a,v:paint(np.where((v<.50)[:,None],mix('#2a4c92','#4b8fc4',v*2),mix('#a8632e','#f0b970',ss(.2,.9,np.sin(a*2+v*34)*.5+.5))),g=.55),n=400,k=60))
    q=spline(p,200)[100]; M.add(lathe([(.05,-.06),(.085,-.06),(.105,0),(.085,.06),(.05,.06)],flat('#f4c868',m=.9),n=80,m=40),at(q)); M.add(ball(spline(p,200)[-1],(.062,)*3,flat('#f4c868',m=.9)))
    M.on('drops')
    for c,s in (((.62,.05,.25),1.1),((-.55,-.12,.2),.85),((-.92,.30,.05),.65),((.98,.32,-.05),.7)): drop(M,c,s,.7)
    return M
