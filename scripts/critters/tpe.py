from geo import *
CREAM,TEA,CAR,COCO='#fff1d8','#eeb074','#b5571f','#4a1f1c'
def pearl(M,c,r):
    def pf(U): f=ss(.35,-.9,U[:,1]); h=ss(.86,.94,U@nz(A([-.35,.75,.55]))); return paint(mix(mix('#3a1418','#e0742a',f*.9),'#ffe9c8',h),e=f*.55+h*.6,g=1,s=.5)
    M.add(ball(c,r,pf))
def jelly():
    M=Model(**{'cap':((0,1.1,0),),'eye*':((.165,.80,.355),),'arm*':((.32,.52,.12),),**{f'r{i}':((.3*np.sin((i+.5)/3*np.pi),.26,.3*np.cos((i+.5)/3*np.pi)),) for i in range(6)}}); M.on('cap')
    drip=lambda a:1.30+.10*np.sin(a*5+.6)+.07*np.sin(a*3+2)+.04*np.sin(a*8)
    def mod(a,v,r,y):
        k=ss(.45,.95,r); hem=np.cos(a*7); foam=ss(-.012,.02,y-drip(a))*ss(.05,.3,v-.4)
        return r*(1+.055*hem*k)+.022*foam, y-.075*hem*k+.0*foam,0
    def pf(a,v,P):
        y=P[:,1]; r=np.hypot(P[:,0],P[:,2]); under=v<.36
        c=grad([(.92,'#ffcf7a'),(1.0,'#c5611f'),(1.12,'#a9481c'),(1.34,'#e09a57'),(1.6,'#f3c48c')],y)
        # the pearls that show through the tea
        n=14; best=np.zeros(len(a)); 
        for i in range(n):
            t=i/n*2*np.pi+.2; cy=1.16+.055*(i%2); d=np.hypot(((a-t+np.pi)%(2*np.pi)-np.pi)*.86,(y-cy)*1.0); best=np.maximum(best,ss(.075,.062,d)); c=mix(c,'#ffb45a',ss(.092,.078,d)); c=mix(c,'#5a2019',ss(.074,.064,d)); c=mix(c,'#ffdca0',ss(.022,.014,np.hypot(((a-t+np.pi)%(2*np.pi)-np.pi)*.86+.025,y-cy-.025)))
        f=ss(-.004,.004,y-drip(a)); line=ss(.03,.012,np.abs(y-drip(a)+.012)); c=mix(c,'#93401d',line*.55); 
        top=grad([(1.2,'#f7d2a2'),(1.45,'#fff0d9'),(1.8,'#fffaf0')],y); top=mix(top,'#eec08c',.55*ss(.9,1,np.sin(a*3+r*11))*ss(.12,.3,r)); c=mix(c,top,f)
        gill=.5+.5*np.sin(a*42); uc=mix(mix('#fbe3bd','#e59a54',ss(.25,.9,r)),'#c9743a',ss(.75,1,gill)*.6*ss(.2,.5,r)); c=np.where(under[:,None],uc,c)
        rim=ss(.045,.0,np.abs(v-.41))*(1-f); return paint(mix(c,'#ffd486',rim*.8),e=rim*.55,g=.55*f+.35*(1-f),s=.75)
    M.add(lathe([(.1,1.24),(.45,1.2),(.78,1.06),(.93,.98),(.97,1.06),(.88,1.33),(.62,1.62),(.3,1.76),(0,1.80)],pf,n=900,m=420,mod=mod))
    # the paper straw, grown into a curl
    M.add(tube([(0,1.68,0),(-.03,1.98,0),(.03,2.28,0),(.23,2.47,0),(.47,2.42,0),(.55,2.22,0),(.43,2.07,0),(.29,2.13,0),(.30,2.25,0),(.38,2.27,0)],[(0,.17),(.12,.135),(.5,.105),(.85,.06),(1,.022)],
      lambda a,v:paint(mix(grad([(0,'#fff3e0'),(1,'#ffe2a0')],v),grad([(0,'#c33a35'),(.6,'#e8563c'),(1,'#ff9a3d')],v),ss(-.15,.15,np.sin(a+v*42))),g=.5,e=.55*ss(.7,1,v)),n=900,k=90))
    M.add(tube([(.21*np.sin(t),1.735+.02*np.sin(3*t),.21*np.cos(t)) for t in np.linspace(0,2*np.pi,24)],[(0,.045),(1,.045)],flat('#fffaf0',g=.6),n=160))
    # face
    M.on()
    f=lambda P:smin(ell(P,(0,.80,0),(.43,.40,.38)),limb(P,[(0,.62,0),(0,.42,-.02),(.0,.22,-.02)],[.26,.15,.05]),.12)
    M.add(body(f,(-.6,.05,-.6),(.6,1.3,.6),.0075,lambda V,N:paint(mix(grad([(.2,'#a34a20'),(.45,'#f0ac62'),(.66,'#ffe3b4'),(.9,'#fff3da')],V[:,1]),'#f29a62',.5*spots(V,[(.31,.70,.30),(-.31,.70,.30)],.085,.9)),s=1,e=.16,g=.15)))
    M.on('eye*'); eye(M,(.165,.80,.355),(.38,.02,.92),.058,.105,'#e8611c','#fff6cf',-.10)
    M.on()
    for s in (0,):  # a small mark on the brow
        M.add(leaf([(0,.985,.36),(0,1.03,.33),(0,1.09,.27)],[(0,.0),(.4,.035),(1,.0)],flat('#c9602a'),up=(0,.3,1),th=.008,n=40,k=20))
    # collar of dripping cream
    for i in range(9):
        t=i/9*2*np.pi; d=A([np.sin(t),0,np.cos(t)]); L=.86+.14*(i%2)
        M.add(leaf([d*.20+[0,.55,0],d*.34+[0,.55,0],d*.47*L+[0,.45,0],d*.50*L+[0,.31,0],d*.46*L+[0,.22,0]],[(0,.06),(.35,.105),(.62,.085),(.85,.05),(1,.004)],
          lambda a,v,s:paint(grad([(0,'#ffeed2'),(.55,'#fff8ea'),(.82,'#f5b56b'),(1,'#d2691e')],v)*(1-.10*ss(.12,.0,np.abs(a)))[:,None]*(.96 if s>0 else .8),s=.6,g=.3),up=d+[0,.6,0],cup=.45,th=.02))
    # ribbons, each with a pearl
    for i in range(6):
        t=(i+.5)/6*2*np.pi; d=A([np.sin(t),0,np.cos(t)]); q=A([np.cos(t),0,-np.sin(t)]); w=(-1)**i; long=1.0 if i%2 else .8
        p=[d*.12+[0,.42,0],d*.30+q*.03*w+[0,.24,0],d*.33+q*.10*w+[0,.02,0],d*.24+q*.06*w+[0,-.22*long,0],d*.27-q*.06*w+[0,-.45*long,0],d*.40-q*.06*w+[0,-.60*long,0]]
        M.on(lambda V:[(f'r{i}',ss(.30,-.05,V[:,1]))]); M.add(leaf(p,[(0,.04),(.3,.085),(.6,.10),(.85,.055),(1,.012)],lambda a,v,s:paint(mix(grad([(0,'#ffe9c6'),(.4,'#f0a95f'),(.75,'#c0561f'),(1,'#ffb04a')],v),'#fff0cf',.8*ss(.75,.95,np.abs(a))),e=.5*ss(.8,1,v),s=.8,g=.2),up=d,cup=-.35,wave=.12,wn=1.6,th=.012))
        M.on(f'r{i}'); pearl(M,p[-1]+d*.05+[0,-.05,0],.075+.02*(i%2))
    # two long arms in front
    M.on(lambda V:[('arm*',ss(.3,.6,np.abs(V[:,0])))])
    for s in (1,-1):
        p=[(s*.30,.52,.12),(s*.52,.44,.2),(s*.78,.52,.26),(s*.98,.72,.26),(s*1.08,.92,.2)]
        M.add(leaf(p,[(0,.035),(.35,.07),(.7,.135),(.88,.10),(1,.006)],lambda a,v,_:paint(mix(grad([(0,'#fff0d6'),(.45,'#f3b36c'),(.8,'#cf6324'),(1,'#ffb84f')],v),'#ffe3ae',.75*np.maximum(ss(.8,.95,np.abs(a)),ss(.06,.0,np.abs(a)))*ss(.2,.4,v)),e=.6*ss(.84,1,v),s=.7,g=.2),up=(-s*.4,.5,.8),cup=.3,th=.02))
    return M
def crab():
    M=Model(**{'cup':((0,.70,-.12),),'stalk*':((.14,.66,.60),),'eye*':((.20,.95,.76),'stalk*'),'claw*':((.36,.50,.36),),'leg0*':((.38,.50,.18),),'leg1*':((.38,.50,-.02),),'leg2*':((.38,.50,-.22),)}); M.on('cup'); T=at((0,.62,-.16),(-.30,0,.10))
    # the cup it lives in: brown sugar runs down through the milk
    fac=lambda a:(np.abs(((a/(2*np.pi)*10)%1)-.5)*2)
    streak=lambda a:.52+.26*np.sin(a*3+1)+.17*np.sin(a*7+.5)+.10*np.sin(a*13)
    def cp(a,v,P):
        y=P[:,1]; sw=a+.35*np.sin(y*5+a*2); c=grad([(-.1,'#5a2418'),(.15,'#a8561f'),(.45,'#f0c08a'),(.95,'#fff2dd')],y); k=ss(-.03,.03,y-1.02+streak(sw)*(.75)); c=mix(c,mix('#8a3a17','#3d1614',ss(.35,1,y)),k*.93); k2=ss(.03,.0,np.abs(y-1.02+streak(sw)*.75)); c=mix(c,'#ffb45e',k2*.75)
        for i in range(17):
            t=i*2.39996; cy=.10+.17*((i*7)%5)/4; d=np.hypot(((a-t+np.pi)%(2*np.pi)-np.pi)*.47,y-cy); c=mix(c,'#ffb25a',ss(.085,.072,d)); c=mix(c,'#34110f',ss(.068,.058,d)); c=mix(c,'#ffd9a0',ss(.018,.01,np.hypot(((a-t+np.pi)%(2*np.pi)-np.pi)*.47+.022,y-cy-.022)))
        return paint(c,g=.75,s=.45,e=k2*.12)
    M.add(lathe([(0,-.05),(.36,-.05),(.45,.02),(.50,.2),(.57,.5),(.65,.88),(.67,.98),(.60,1.0),(.4,.96),(0,.95)],cp,n=1000,m=420,mod=lambda a,v,r,y:(r*(1-.02*fac(a)),y,0)),T)
    # rim of jade and gold
    ring=lambda r,y,w,h,c,**k:M.add(lathe([(r-w,y-h),(r,y-h),(r+w,y-h*.6),(r+w*1.1,y),(r+w,y+h*.6),(r,y+h),(r-w,y+h)],flat(c,**k),n=240,m=50),T)
    ring(.655,.985,.045,.055,'#4fb996',g=.8); ring(.668,.925,.03,.02,'#f0c060',m=.9); ring(.47,.05,.03,.028,'#f0c060',m=.9)
    for i in range(10):
        t=i/10*2*np.pi; M.add(ball(A([np.sin(t)*.715,.985,np.cos(t)*.715])@T[0].T+T[1],(.035,.035,.022),flat('#d9fff0',e=.55),T[0]@rot(0,t,0),24,16))
    # a peak of milk foam
    def fm(a,v,r,y): k=ss(0,.25,v)*ss(1,.7,v); return r*(1+.10*np.sin(a*6+v*7.5)*k),y,0
    M.add(lathe([(.62,.98),(.66,1.06),(.56,1.17),(.47,1.2),(.50,1.27),(.36,1.40),(.30,1.42),(.30,1.48),(.14,1.62),(.05,1.74),(.0,1.77)],lambda a,v,P:paint(mix(grad([(0,'#f2c594'),(.35,'#ffeed6'),(1,'#fffdf6')],v),'#e3a468',.55*ss(.5,1,-np.sin(a*6+v*7.5))*ss(1,.6,v)),g=.35,s=.6),n=500,m=300,mod=fm),T)
    M.add(tube([(.0,1.72,.0),(.02,1.82,.02),(.09,1.88,.05),(.14,1.85,.07)],[(0,.05),(.6,.03),(1,.004)],flat('#fffdf6',s=.5)),T)
    for i,(t,r,y,q) in enumerate([(.5,.50,1.17,.10),(1.0,.45,1.24,.085),(-.35,.52,1.15,.09),(2.6,.48,1.18,.1),(3.6,.5,1.16,.09),(5.0,.5,1.17,.095)]): pearl(M,A([np.sin(t)*r,y,np.cos(t)*r])@T[0].T+T[1],q)
    # the straw: a chimney, and its gun
    st=lambda a,v:paint(mix(mix('#fff4e2','#ffdca6',v),mix('#c8362f','#ee6238',v),ss(-.12,.12,np.sin(a+v*26))),g=.6)
    p=[(-.26,.95,-.12),(-.33,1.35,-.18),(-.42,1.75,-.24),(-.48,1.93,-.22),(-.53,2.02,-.10),(-.57,2.05,.06)]; M.add(tube(p,[(0,.115),(1,.115)],st,n=700,k=90),T)
    e=A(p[-1]); d=nz(e-A(p[-2])); F=frame(d)
    q=(lathe([(.0,-.10),(.07,-.10),(.095,.005),(.15,.02),(.165,-.03),(.15,-.10),(.12,-.12)],lambda a,v,P:paint(mix('#2a0f12','#f2c25c',ss(.3,.42,v)),m=ss(.3,.42,v)*.9,e=0),n=90,m=80)); M.add(xf(xf(q,(rot(np.pi/2,0,0),A([0,0,0.]))),(F,e)),T)
    # the crab
    M.on()
    def f(P):
        d=ell(P,(0,.56,.24),(.50,.27,.40)); d=smin(d,ell(P,(0,.50,.52),(.30,.20,.22)),.12); return d
    M.add(body(f,(-.7,.1,-.4),(.7,1,.9),.0075,lambda V,N:paint(mix(grad([(.3,'#ffe2b8'),(.47,'#f7a45c'),(.62,'#d9582c'),(.8,'#a8341f')],V[:,1]+.10*np.abs(np.sin(V[:,0]*9))*.6),'#ffd08a',.8*spots(V,[(0,.76,.52),(.2,.76,.44),(-.2,.76,.44)],.045)),g=.3)))
    for s in (1,-1):
        M.on('stalk*'); M.add(tube([(s*.14,.66,.60),(s*.17,.80,.68),(s*.19,.90,.70)],[(0,.055),(1,.04)],lambda a,v:paint(mix('#c9482a','#ffcf93',v))))
        M.add(ball((s*.19,.95,.71),(.085,.105,.085),lambda U:paint(mix('#ffe9c9','#cf5a2e',ss(.1,.7,U[:,1])),g=.5)))
    M.on('eye*'); eye(M,(.20,.95,.782),(.18,.0,1),.045,.07,'#e07018','#fff3c4',-.12)
    # claws, the left one heavy
    def claw(c,z,R,name):
        def g(P):
            Q=(P)/1.0; d=ell(Q,(0,0,0),(.22,.17,.13)); d=smin(d,limb(Q,[(.10,.07,0),(.28,.20,.01),(.44,.17,.03),(.53,.02,.04)],[.115,.10,.065,.012]),.05); d=smin(d,limb(Q,[(.08,-.09,0),(.27,-.13,.01),(.40,-.09,.03),(.47,.01,.04)],[.09,.075,.045,.01]),.04); return smin(d,limb(Q,[(-.15,0,0),(-.33,.03,-.05)],[.10,.07]),.05)
        def pf(V,N):
            t=V[:,0]+.35*V[:,1]*0; c=grad([(-.3,'#8a2a1c'),(-.05,'#cf4c28'),(.16,'#f39a55'),(.36,'#ffe9c8'),(.53,'#fff9ec')],t); c=mix(c,'#ffd79a',.85*spots(V,[(-.02,.12,.08),(.08,.03,.12),(-.09,.02,.12)],[.04,.03,.028])); return paint(c,g=.45)
        q=body(g,(-.5,-.4,-.3),(.7,.42,.3),.0065,pf); q=(q[0]*z,*q[1:]); M.add(q,(R,A(c)))
    M.on('claw*'); claw((.70,.42,.62),1.18,rot(0,-1.05,.25)@rot(0,0,.1),'l'); claw((-.62,.36,.62),.80,rot(0,np.pi+1.05,0)@rot(0,0,.15),'r')
    for s,z in ((1,1),(-1,1)): M.add(tube([(s*.36,.5,.36),(s*.52,.55,.50),(s*(.64 if s>0 else .56),.44,.60)],[(0,.10),(1,.085)],lambda a,v:paint(grad([(0,'#a8341f'),(1,'#e0622f')],v),g=.3)))
    # legs: curved blades
    for s in (1,-1):
        for i,(z,o,h) in enumerate([(.22,.92,.62),(-.02,1.02,.66),(-.28,.98,.60)]):
            p=[(s*.38,.50,z*.8),(s*.62,h,z),(s*.84,h-.10,z*1.25),(s*o,.24,z*1.5),(s*(o+.02),0,z*1.6)]
            M.on(f'leg{i}*'); M.add(tube(p,[(0,.06),(.22,.095),(.45,.115),(.75,.065),(1,.004)],lambda a,v:paint(mix(grad([(0,'#8a2a1c'),(.3,'#cf4c28'),(.52,'#5fc2a0'),(.72,'#c9f0dc'),(1,'#fdfcf0')],v),'#2f8a70',.8*ss(.03,.0,np.abs(v-.47))),g=.45),flat=.6,up=(0,0,1)))
    return M
