# Trilhas de impacto, uma por capítulo + última noite + sem fim. python3 arte-fonte/trilhas_epicas.py [nome...]
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.signal import sawtooth
_a=sys.argv;src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'trilhas.py')).read().split("print(json.dumps(")[0];exec(compile(src,'trilhas.py','exec'))
R=np.random.default_rng(11)
def fil(y,f,tipo='low',o=2):return sosfilt(butter(o,f,tipo,fs=SR,output='sos'),y)
def serra(m,d,dets,vib=0):
    t=T(d);y=0
    for x in dets:y=y+sawtooth(2*np.pi*np.cumsum(hz(m)*(1+x)*(1+vib*np.sin(2*np.pi*5.3*t+x*900)*np.minimum(1,t/.4)))/SR+R.uniform(0,6))
    return t,y/len(dets)
def cordas(m,d,forte=.8,a=.12):
    t,y=serra(m,d+.3,(-.006,-.0025,.001,.0045,.007),.0025);return fil(y,1500+3200*forte)*env(len(t),a,.3)*.8
def spic(m,d=.2,ac=1):
    t,y=serra(m,.24,(-.005,0,.005));n=R.normal(size=len(t))*np.exp(-t*90)*.25
    return fil(y+n,2200+2600*ac)*np.exp(-t*13)*env(len(t),.004,.05)*1.1
def metal(m,d,forte=1):
    t=T(d+.15);f=hz(m);k=np.minimum(1,t/.09)*(.55+.45*np.exp(-t*1.4));y=0;fase=2*np.pi*np.cumsum(f*(1-.012*np.exp(-t*35)))/SR
    for h in range(1,15):
        if f*h<9000:y=y+np.sin(fase*h+h*.4)*np.exp(-(h-1)*(.42-.2*k*forte))
    return np.tanh(y*.5)*env(len(t),.03,.15)*.9
def coro(m,d,vogal='a'):
    t,y=serra(m,d+.8,(-.008,-.003,.002,.0065),.004);F={'a':((750,1),(1150,.6),(2700,.25)),'o':((430,1),(820,.5),(2500,.12))}[vogal]
    y=y+R.normal(size=len(t))*.05;return sum(fil(y,[f*.86,f*1.16],'band')*g for f,g in F)*env(len(t),.28,.8)*2.6
def taiko(v=1,f=62):
    t=T(1.1);p=2*np.pi*np.cumsum(f*(1+1.5*np.exp(-t*28)))/SR;y=np.sin(p)*np.exp(-t*5)+.5*np.sin(p*1.59)*np.exp(-t*11)
    return np.tanh((y+fil(R.normal(size=len(t)),[250,1900],'band')*np.exp(-t*38)*2.2)*1.5*v)*env(len(t),.001,.2)
def caixa(v=1):
    t=T(.3);return (fil(R.normal(size=len(t)),[900,7500],'band')*np.exp(-t*21)*1.5+np.sin(2*np.pi*205*t)*np.exp(-t*28)*.7)*v
def aro(v=1):
    t=T(.12);return (np.sin(2*np.pi*820*t)+fil(R.normal(size=len(t)),3000,'high'))*np.exp(-t*60)*v
def prato(d=2.6,sobe=False):
    t=T(d);n=fil(R.normal(size=len(t)),3200,'high');return n*((t/d)**3 if sobe else np.exp(-t*2.1))*env(len(t),.002,.06)
def sinao(m):
    t=T(4);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*q) for k,a,q in((.5,.5,.7),(1,1,1),(1.19,.6,1.4),(1.5,.4,1.8),(2,.6,2.2),(2.74,.35,3.4),(4.1,.2,6)))*env(len(t),.002,.5)*.5
def grave(m,d):
    t,y=serra(m,d+.1,(-.004,.004));return (np.tanh(fil(y,520)*2)*.6+np.sin(2*np.pi*hz(m)*t)*.7)*env(len(t),.01,.1)
def ac(raiz,menor=True):return [raiz,raiz+7,raiz+12,raiz+(15 if menor else 16)]
# graus sobre Ré menor
G={'Dm':(38,1),'Bb':(34,0),'F':(41,0),'C':(36,0),'Gm':(43,1),'A':(33,0),'Am':(33,1),'Eb':(39,0),'D':(38,0),'G':(43,0)}
class Ep(Faixa):
    def fim(s,kb=80):
        s.seco*=1.;return s.grava(kb)
def melodia(f,inst,t0,b,notas,v,pan=0,rev=.5,tr=0):
    p=0
    for m,d in notas:
        if m:f.toca(t0+p*b,inst(m+tr,d*b*.96),v,pan,rev)
        p+=d
def bate(f,t,b,padrao,som,v,pan=0,rev=.35):
    for q,a in padrao:f.toca(t+q*b,som(a),v*a,pan,rev)
def camada(f,t,d,c,v,forte=.7,vc=0,vogal='a'):
    r,m=G[c]
    for j,x in enumerate(ac(r+12,m)[1:]+[r+24]):f.toca(t,cordas(x,d-.1,forte),v,(-.6,-.2,.25,.6)[j%4],.45)
    if vc:
        for j,x in enumerate(ac(r+24,m)[1:]):f.toca(t,coro(x if x<76 else x-12,d-.3,vogal),vc,(-.4,.4,0)[j],.8)
def mar():       # capítulo 1: partida, aventura
    b=60/112;f=Ep('mar',64*b);H='Dm Dm Bb F Gm Bb A A Dm F Bb C Gm A Dm Dm'.split()
    tema1=[(62,2),(64,1),(65,1),(69,3),(67,1),(65,2),(62,2),(60,3),(57,1),(58,1),(62,1),(67,2),(65,2),(62,2),(64,2),(61,2),(57,4)]
    tema2=[(69,2),(65,1),(67,1),(72,2),(69,2),(70,1.5),(69,.5),(67,1),(65,1),(67,3),(64,1),(70,1),(69,1),(67,1),(65,1),(64,2),(61,2),(62,6)]
    for i,c in enumerate(H):
        t=i*4*b;r,m=G[c];n=ac(r+24,m);f.toca(t,grave(r if r>35 else r+12,3.8*b),.3,0,.1);camada(f,t,4*b,c,.12 if i<8 else .17,.5 if i<8 else .9,.06 if i>=8 else 0)
        for k in range(16):f.toca(t+k*b/4,spic(n[[0,1,2,1,3,1,2,1][k%8]],ac=1 if k%4==0 else .4),.2 if k%4==0 else .11,-.35,.3)
        bate(f,t,b,[(0,1),(1.5,.6),(2,.8),(3,.5),(3.5,.6)] if i<8 else [(0,1),(.75,.6),(1.5,.8),(2,1),(2.75,.6),(3.25,.6),(3.5,.8)],taiko,.55)
        bate(f,t,b,[(1,.8),(3,.9)],caixa,.13 if i<8 else .22,.2)
        if i in(7,15):f.toca(t+2*b,prato(2*b,True),.22,0,.3);bate(f,t,b,[(2.5,.5),(3,.7),(3.25,.8),(3.5,.9),(3.75,1)],taiko,.5)
        if i in(0,8):f.toca(t,prato(),.24,.1,.5)
    melodia(f,metal,0,b,tema1,.34,.15);melodia(f,metal,32*b,b,tema2,.42,.15);melodia(f,cordas,32*b,b,tema2,.2,-.3,.6,12);return f.fim()
def abismo():    # capítulo 2: baleia e gelo, imenso e lento
    b=60/78;f=Ep('abismo',48*b);H='Dm Dm Bb Bb Gm Gm A A Dm F Eb A'.split()
    mel=[(69,3),(68,1),(69,2),(62,2),(65,3),(64,1),(62,4),(67,3),(65,1),(62,2),(70,2),(69,4),(64,2),(61,2)]
    for i,c in enumerate(H):
        t=i*4*b;r,m=G[c];n=ac(r+36,m);f.toca(t,grave(r,3.9*b),.42,0,.15);camada(f,t,4*b,c,.15,.45,.15,'o')
        for q in(0,2.5):f.toca(t+q*b,metal(r+12,1.3*b,1.1),.36 if q==0 else .24,-.15,.6)
        for k in range(8):f.toca(t+k*b/2,kalimba(n[[3,1,2,0,3,2,1,2][k]]+(12 if k%3==0 else 0),b),.15,.6*(-1)**k,1.1)
        bate(f,t,b,[(0,1),(.5,.55),(2.5,.9)]+([(3,.6),(3.5,.8)] if i%2 else []),lambda a:taiko(a,48),.8,0,.6)
        bate(f,t,b,[(2,1)],caixa,.16,0,.9)
        if i%4==3:f.toca(t+2*b,prato(2*b,True),.24,0,.4)
        if i%4==0:f.toca(t,prato(3.4),.22,0,.6)
    melodia(f,coro,0,b,mel,.42,.1,.8);melodia(f,cordas,32*b,b,[(74,3),(77,1),(81,4),(79,3),(75,1),(73,4)],.26,.3,.7);return f.fim()
def fantasma():  # capítulo 3: caixinha de música e coro sombrio, em 3
    b=60/138;f=Ep('fantasma',96*b);H='Dm Dm Eb Eb Dm Dm A A Gm Gm Eb Eb A A Dm Dm'.split()*2
    cx=[(81,1),(77,1),(74,1),(81,2),(82,1),(79,1),(75,1),(70,1),(79,2),(75,1),(77,1),(74,1),(69,1),(77,2),(74,1),(76,1),(73,1),(69,1),(73,3),(82,1),(79,1),(74,1),(82,2),(79,1),(79,1),(75,1),(70,1),(82,2),(79,1),(81,1),(76,1),(73,1),(79,1),(77,1),(76,1),(74,6)]
    for i,c in enumerate(H):
        t=i*3*b;r,m=G[c];n=ac(r+24,m);f2=i>=16
        f.toca(t,grave(r,2.7*b),.36,0,.1);bate(f,t,b,[(0,1)]+([(1.5,.6),(2,.8)] if f2 else [(2.5,.5)]),lambda a:taiko(a,54),.62,0,.6)
        for q in(1,2):
            for x in n[1:]:f.toca(t+q*b,spic(x,ac=.8),.15 if not f2 else .22,.3,.4)
        if i%2==0:camada(f,t,6*b,c,.09 if not f2 else .16,.6,.1 if not f2 else .2,'o' if not f2 else 'a')
        if f2:
            for k in range(6):f.toca(t+k*b/2,spic(n[[0,1,2,3,2,1][k]],ac=.7),.16,-.4,.3)
            bate(f,t,b,[(1,.6),(2,.7)],caixa,.17)
        if i%8==0:f.toca(t,sinao(62),.4,-.2,.9)
        if i in(15,31):f.toca(t,prato(3*b,True),.26,0,.4)
        if i==16:f.toca(t,prato(3),.3,0,.5)
    melodia(f,kalimba,0,b,cx,.34,.2,.9);melodia(f,kalimba,48*b,b,cx,.26,.2,.9);melodia(f,metal,48*b,b,cx,.36,-.1,.6,-12);return f.fim()
def tempestade():# capítulo 4: urgência
    b=60/150;f=Ep('tempestade',96*b);H='Dm Dm Bb C Dm Dm Gm A Dm F Bb Dm Gm F Gm A Dm Bb F C Gm Bb A A'.split()
    m1=[(74,3),(72,.5),(74,.5),(77,2),(76,1),(72,1),(74,6),(None,2),(74,3),(72,.5),(74,.5),(77,2),(81,2),(79,2),(77,1),(74,1),(76,3),(73,1)]
    m2=[(81,3),(79,1),(77,2),(74,2),(77,3),(76,1),(72,4),(74,2),(77,2),(82,3),(81,1),(81,4),(76,2),(73,2)]
    for i,c in enumerate(H):
        t=i*4*b;r,m=G[c];n=ac(r+24,m);f.toca(t,grave(r if r>35 else r+12,.7*b),.4,0,.05)
        for k in range(8):f.toca(t+k*b/2,grave((r if r>35 else r+12)+(12 if k in(3,6) else 0),b*.36),.27,0,.05)
        for k in range(16):
            if k%4!=3 or i>=16:f.toca(t+k*b/4,spic(n[[0,0,1,0,2,0,3,2][k%8]],ac=1 if k%4==0 else .5),.24 if k%4==0 else .14,-.4,.2)
        bate(f,t,b,[(0,1),(.75,.6),(1.5,.9),(2.25,.6),(3,.9),(3.5,.7)],taiko,.6,-.1);bate(f,t,b,[(1,1),(3,1)]+([(3.75,.5)] if i%2 else []),caixa,.27,.15)
        for k in range(8):f.toca(t+k*b/2,aro(.4+.4*(k%2)),.05,.5,.1)
        camada(f,t,4*b,c,.1 if i<8 else .16,.9,.16 if i>=16 else 0)
        if i%4==0:
            for x in ac(r+12,m):f.toca(t,metal(x,.8*b,1.3),.28,.2,.5)
            f.toca(t,prato(2),.24,0,.4)
        if i%8==7:f.toca(t,prato(4*b,True),.26,0,.3);bate(f,t,b,[(2,.7),(2.25,.7),(2.5,.8),(2.75,.9),(3.25,1),(3.75,1)],taiko,.55)
    melodia(f,cordas,0,b,m1,.27,.25,.5);melodia(f,metal,32*b,b,m1[:-2]+[(76,3),(73,1)],.36,.1,.5,-12);melodia(f,metal,64*b,b,m2,.36,.1,.5,-12);melodia(f,cordas,64*b,b,m2,.24,-.2,.6);return f.fim()
def zerohora():  # última noite: a valsa do menu, gigante; termina em Ré maior
    b=60/126;f=Ep('zerohora',96*b);A='Dm Dm Bb F Gm Dm A A Dm Dm Bb F Gm A Dm Dm'.split();B='F C Dm Bb F C A A Dm C Bb F G A D D'.split()
    mA=[(74,2),(76,1),(77,2),(76,.5),(74,.5),(74,2),(70,1),(72,3),(70,1),(74,1),(79,1),(77,2),(74,1),(76,2),(73,1),(76,3),(74,2),(76,1),(77,2),(79,1),(81,2),(77,1),(79,1),(77,1),(72,1),(74,1),(77,1),(79,1),(76,1.5),(74,.5),(73,1),(74,6)]
    mB=[(81,2),(79,1),(76,2),(79,1),(77,2),(76,1),(74,3),(81,2),(84,1),(79,2),(76,1),(76,1),(77,1),(79,1),(76,3),(77,1),(81,1),(77,1),(79,1),(76,1),(72,1),(74,1),(77,1),(74,1),(72,3),(71,1),(74,1),(79,1),(76,1),(73,1),(69,1),(78,6)]
    for i,c in enumerate(A+B):
        t=i*3*b;r,m=G[c];n=ac(r+24,m);g=i>=16
        f.toca(t,grave(r if r>35 else r+12,2.8*b),.36,0,.1);bate(f,t,b,[(0,1),(1.5,.6),(2,.8)] if not g else [(0,1),(1,.7),(1.5,.7),(2,.9),(2.5,.8)],taiko,.6,0,.5)
        bate(f,t,b,[(1,.7),(2,.8)],caixa,.14 if not g else .23,.1)
        for k in range(12 if g else 6):q=k*b/(4 if g else 2);f.toca(t+q,spic(n[[0,1,2,3,2,1][k%6]],ac=.7),.15,-.4,.3)
        camada(f,t,3*b,c,.13 if not g else .18,.8,.12 if not g else .24)
        if i%8==0:f.toca(t,prato(2.8),.27,0,.5);f.toca(t,sinao(62 if i<16 else 65),.26,-.3,.9)
        if i in(15,31):f.toca(t,prato(3*b,True),.28,0,.3);bate(f,t,b,[(1,.7),(1.5,.8),(2,.9),(2.25,.9),(2.5,1),(2.75,1)],taiko,.5)
    melodia(f,metal,0,b,mA,.38,.1,.5,-12);melodia(f,cordas,0,b,mA,.14,-.3,.5);melodia(f,metal,48*b,b,mB,.42,.1,.6,-12);melodia(f,cordas,48*b,b,mB,.26,-.3,.6);melodia(f,coro,48*b,b,mB,.3,.3,.8,-12);return f.fim()
def semfim():    # modo recorde: percussão e groove
    b=60/120;f=Ep('semfim',96*b);H='Dm Dm F C Dm Dm Bb A'.split()*3
    rf=[(0,62),(.75,65),(1.5,69),(2,67),(2.75,65),(3.5,62)]
    for i,c in enumerate(H):
        t=i*4*b;r,m=G[c];n=ac(r+24,m);nv=i//8
        for q,o in((0,0),(.75,0),(1.5,12),(2.25,0),(3,7),(3.5,12)):f.toca(t+q*b,grave((r if r>35 else r+12)+o,b*.42),.38,0,.05)
        for q,x in rf:
            y=min((z+12*k for z in n for k in(0,1)),key=lambda z:abs(z-x));f.toca(t+q*b,marimba(y+12,b),.42,.25,.35);f.toca(t+q*b,spic(y,ac=.9),.17,-.25,.25)
        bate(f,t,b,[(0,1),(1.5,.7),(2.5,.9),(3.25,.6)],taiko,.6);bate(f,t,b,[(1,1),(3,1)],caixa,.24)
        for k in range(16):f.toca(t+k*b/4,aro(.9 if k%4==2 else .4),.05,.45,.1)
        if nv:camada(f,t,4*b,c,.12+.03*nv,.8,.14 if nv==2 else 0)
        if nv==2:
            for k in range(16):f.toca(t+k*b/4,spic(n[[0,1,2,3][k%4]],ac=.6),.13,-.5,.2)
        if i%8==0:f.toca(t,prato(2.2),.25,0,.4)
        if i%8==7:f.toca(t+2*b,prato(2*b,True),.25,0,.3);bate(f,t,b,[(2,.6),(2.75,.8),(3.5,.9),(3.75,1)],taiko,.55)
    m=[(74,1.5),(77,1.5),(76,1),(74,4),(72,1.5),(69,1.5),(72,1),(67,4),(74,1.5),(77,1.5),(81,1),(77,2),(74,2),(74,1.5),(70,1.5),(74,1),(73,4)]
    melodia(f,metal,32*b,b,m,.34,.1,.5,-12);melodia(f,metal,64*b,b,m,.38,.1,.5,-12);melodia(f,cordas,64*b,b,m,.24,-.2,.5);return f.fim()
D={}
for fn in(mar,abismo,fantasma,tempestade,zerohora,semfim):
    if len(_a)<2 or fn.__name__ in _a[1:]:D[fn.__name__]=round(fn(),6)
print(json.dumps(D))
