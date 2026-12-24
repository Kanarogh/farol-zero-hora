# Trilhas originais do Farol Zero Hora, sintetizadas do zero: menu, conversa e prólogo. As das noites ficam em trilhas_noites.py.
# Uso: python3 arte-fonte/trilhas.py
import numpy as np, subprocess, os, json
from scipy.signal import fftconvolve, butter, sosfilt, lfilter
SR=44100; R=np.random.default_rng(5); hz=lambda m:440*2**((m-69)/12)
OUT=os.path.join(os.path.dirname(__file__),'..','audio')
def env(n,a,r):
    e=np.ones(n);A=min(int(a*SR),n//2);r_=min(int(r*SR),n-A);e[:A]=np.linspace(0,1,A)**.7
    if r_:e[-r_:]*=np.cos(np.linspace(0,np.pi/2,r_))**1.5
    return e
def T(d):return np.arange(int(d*SR))/SR
def kalimba(m,d):
    t=T(max(d,1.8));f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.28*np.sin(2*np.pi*f*2.99*t)*np.exp(-t*9)+.13*np.sin(2*np.pi*f*5.8*t)*np.exp(-t*22))*env(len(t),.002,.3)
def marimba(m,d):
    t=T(.9);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*6.5)+.3*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*20))*env(len(t),.002,.1)
def violao(m,d):
    n=int(max(d,1.6)*SR);f=hz(m);P=SR/f-.5;p=int(P);fr=P-p;x=np.zeros(n);b=R.uniform(-1,1,p);b=np.convolve(np.r_[b,b,b],np.ones(7)/7,'same')[p:2*p];x[:p]=b-b.mean()
    a=np.zeros(p+3);a[0]=1;g=.996;a[p]-=g*.5*(1-fr);a[p+1]-=g*.5;a[p+2]-=g*.5*fr
    return lfilter([1],a,x)*env(n,.001,.4)*1.6
def sanfona(m,d):
    t=T(d+.12);f=hz(m);y=0;vib=.0022*np.sin(2*np.pi*5.1*t)*np.minimum(1,t/.35)
    for det in(-.0024,.0028):
        ph=2*np.pi*np.cumsum(f*(1+det+vib))/SR
        for k in range(1,11):y=y+np.sin(ph*k+k)*(1/k**1.25)*(1 if k%2 else .62)*(1 if f*k<6500 else 0)
    return y*.22*env(len(t),.05,.14)*(1+.08*np.sin(2*np.pi*5.1*t))
def baixo(m,d):
    t=T(d+.1);f=hz(m);return (np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*4)+.16*np.sin(6*np.pi*f*t)*np.exp(-t*8))*np.exp(-t*1.5)*env(len(t),.006,.12)
def pad(m,d):
    t=T(d+1.4);f=hz(m);y=0
    for det in(-.003,0,.0034):
        for k in range(1,7):y=y+np.sin(2*np.pi*f*(1+det)*k*t+R.uniform(0,6))/k**1.9
    return y*.2*env(len(t),1.1,1.4)
def assobio(m,d):
    t=T(d+.1);f=hz(m)*(1+.006*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/.3));ph=2*np.pi*np.cumsum(f)/SR
    n=sosfilt(butter(2,[hz(m)*.9,hz(m)*1.1],'band',fs=SR,output='sos'),R.normal(size=len(t)))
    return (np.sin(ph)+.1*np.sin(2*ph)+n*.18)*env(len(t),.06,.12)*.8
def ruido(d,lo,hi,dec):
    t=T(d);return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),R.normal(size=len(t)))*np.exp(-t*dec)*env(len(t),.004,.03)
class Faixa:
    def __init__(s,nome,dur):s.nome=nome;s.dur=dur;s.n=int((dur+4.5)*SR);s.seco=np.zeros((s.n,2));s.molh=np.zeros((s.n,2))
    def toca(s,t,y,v,pan=0,rev=.3):
        i=int((t+R.uniform(0,.007))*SR);y=y[:s.n-i]*v;L=np.cos((pan+1)*np.pi/4);D=np.sin((pan+1)*np.pi/4);st=np.stack([y*L,y*D],1)
        s.seco[i:i+len(y)]+=st;s.molh[i:i+len(y)]+=st*rev
    def grava(s,kb=88):
        t=T(2.6);ir=np.stack([sosfilt(butter(1,[180,5200],'band',fs=SR,output='sos'),R.normal(size=len(t))) for _ in'lr'],1)*np.exp(-t*2.6)[:,None];ir/=np.sqrt((ir**2).sum(0))
        w=np.stack([fftconvolve(s.molh[:,c],ir[:,c])[:s.n] for c in(0,1)],1);y=s.seco+w
        y=sosfilt(butter(2,32,'high',fs=SR,output='sos'),y,axis=0);hp=lambda x,f:sosfilt(butter(1,f,'high',fs=SR,output='sos'),x,axis=0)
        y=.42*y+1.0*hp(y,420)+.9*hp(y,1800) # mixagem para alto-falante de celular
        k=int(s.dur*SR);corpo=y[:k].copy();corpo[:s.n-k]+=y[k:]
        g=min(.085/np.sqrt((hp(corpo,350)**2).mean()),.15/np.sqrt((corpo**2).mean()));y*=g;y=np.tanh(y*1.05)/1.05;y[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
        pico=abs(y).max();print(s.nome,'dur',round(s.dur,3),'pico',round(pico,2),'rms',round(float(np.sqrt((corpo**2).mean())*g),3))
        q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-b:a',f'{kb}k',os.path.join(OUT,s.nome+'.mp3')],stdin=subprocess.PIPE);q.communicate((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
        return s.dur
AC={'Dm':[50,57,62,65],'Bb':[46,58,62,65],'F':[53,57,60,65],'Gm':[43,58,62,67],'A7':[45,57,61,67],'C':[48,55,60,64]}
def tema():
    b=60/104;bar=3*b;A='Dm Dm Bb F Gm Dm A7 A7 Dm Dm Bb F Gm A7 Dm Dm'.split();B='F C Dm Bb F C A7 A7 Dm C Bb F Gm A7 Dm Dm'.split()
    mA=[[(74,2),(76,1)],[(77,2),(76,.5),(74,.5)],[(74,2),(70,1)],[(72,3)],[(70,1),(74,1),(79,1)],[(77,2),(74,1)],[(76,2),(73,1)],[(76,3)],[(74,2),(76,1)],[(77,2),(79,1)],[(81,2),(77,1)],[(79,1),(77,1),(72,1)],[(74,1),(77,1),(79,1)],[(76,1.5),(74,.5),(73,1)],[(74,3)],[]]
    mB=[[(81,2),(79,1)],[(76,2),(79,1)],[(77,2),(76,1)],[(74,3)],[(81,2),(84,1)],[(79,2),(76,1)],[(76,1),(77,1),(79,1)],[(76,3)],[(77,1),(81,1),(77,1)],[(79,1),(76,1),(72,1)],[(74,1),(77,1),(74,1)],[(72,3)],[(70,1),(74,1),(77,1)],[(76,1),(73,1),(69,1)],[(74,3)],[]]
    f=Faixa('tema',32*bar)
    for i,(c,m) in enumerate(zip(A+B,mA+mB)):
        t=i*bar;n=AC[c];r=n[0]
        f.toca(t,baixo(r if r<50 else r-12,b*2.2),.5,0,.08)
        for q in(1,2):
            for j,x in enumerate(n[1:]):f.toca(t+q*b+j*.014,violao(x,b),.17,-.35,.25)
        f.toca(t,violao(n[1],b),.13,-.35,.25)
        if i%2==0:
            for x in n[1:3]:f.toca(t,pad(x,bar*(2 if i+1<32 and (A+B)[i+1]==c else 1)),.12,0,.5)
        for q in(1,2):f.toca(t+q*b,ruido(.09,3500,9000,45),.05,.3,.2)
        p=0
        for x,d in m:
            if i<16:f.toca(t+p*b,kalimba(x,d*b),.42,.18,.5)
            else:f.toca(t+p*b,sanfona(x-12,d*b),.3,.15,.4);f.toca(t+p*b,kalimba(x,d*b),.17,.35,.6)
            p+=d
        if i in(14,15,30,31):
            for q,x in enumerate(n[1:]):f.toca(t+q*b,kalimba(x+12,b),.2,.4,.7)
    return f.grava()
def conversa():
    b=60/94;C={'F6':[41,57,60,62],'Dm7':[38,57,60,65],'Gm7':[43,58,62,65],'C7':[36,58,64,67],'Bb7M':[46,57,62,65],'Am7':[45,55,60,64]}
    seq='F6 Dm7 Gm7 C7 F6 Dm7 Gm7 C7 Bb7M C7 Am7 Dm7 Gm7 C7 F6 C7'.split();sw=.16*b
    mel={0:[(0,72,1),(1.5,74,.5),(2,77,1.6)],2:[(0,77,.5),(.5,74,1),(2,70,1.6)],4:[(0,72,1),(1.5,74,.5),(2,77,1),(3,81,1)],5:[(0,79,1.5),(2,77,1.6)],6:[(1,74,.5),(1.5,77,.5),(2,79,1.8)],8:[(0,81,1.5),(1.5,77,.5),(2,74,1.8)],9:[(0,79,1.5),(1.5,76,.5),(2,72,1.8)],10:[(0,76,1),(1.5,79,.5),(2,84,1.8)],11:[(0,81,1),(1.5,77,.5),(2,74,1.6)],12:[(0,74,1),(1.5,77,.5),(2,82,1)],13:[(0,79,1),(1.5,76,.5),(2,74,1)],14:[(0,77,3)]}
    f=Faixa('conversa',64*b)
    for i,c in enumerate(seq):
        t=i*4*b;n=C[c];pr=C[seq[(i+1)%16]][0]
        for q,x in enumerate([n[0],n[1]-12,n[0]+(12 if n[0]<42 else 0),pr+(1 if q0(i) else -1)]):f.toca(t+q*b,baixo(x,b*.8),.42,0,.06)
        for q in(.5,1.5,2.5,3.5):
            for j,x in enumerate(n[1:]):f.toca(t+q*b+sw,marimba(x,b),.26 if q in(1.5,3.5) else .18,-.3+.2*j,.25)
        for q in range(4):
            f.toca(t+q*b,ruido(.16,2500,8000,22),.05 if q%2 else .03,.35,.15)
            f.toca(t+(q+.5)*b+sw,ruido(.05,4500,10000,60),.03,.35,.15)
        for q,x,d in mel.get(i,[]):f.toca(t+q*b+(sw if q%1 else 0),assobio(x,d*b*.9),.24,.1,.55)
    return f.grava()
q0=lambda i:i%2
def noite():
    b=60/72;C=[[38,53,57,64],[34,53,57,62],[41,53,57,60],[36,52,55,62],[38,53,57,64],[34,53,57,62],[43,50,58,62],[33,52,57,62]];f=Faixa('noite',64*b)
    arp=[[69,74,77,76],[65,70,74,77],[65,72,77,79],[67,72,74,76],[69,74,77,81],[70,74,77,74],[67,70,74,79],[69,74,76,73]]
    sinos={1:[(4,89)],3:[(2,88),(5,86)],5:[(3,89),(6,86)],6:[(4,86)],7:[(2,88),(4,85)]}
    for i,n in enumerate(C):
        t=i*8*b
        for x in n[1:]:f.toca(t,pad(x,8*b-.6),.22,R.uniform(-.5,.5),.6)
        f.toca(t,baixo(n[0],3.5*b),.5,0,.1);f.toca(t+5*b,baixo(n[0]+(7 if i%2 else 0),2.6*b),.3,0,.1)
        for k in range(16):
            if k%8 in(3,7) and i%2==0 or k==15:continue
            x=arp[i][[0,1,2,3,2,1,2,1][k%8]];f.toca(t+k*b/2,kalimba(x,b),(.2,.12)[k%2]*(1 if k<8 else .8),.45*np.sin(k*1.3),.7)
        for q,x in sinos.get(i,[]):f.toca(t+q*b,kalimba(x,2),.1,-.5,1.1)
        for q in(0,4):f.toca(t+q*b,ruido(1.6,300,1400,1.8),.035,-.3,.4)
    return f.grava()
if __name__=='__main__':print(json.dumps({'tema':tema(),'conversa':conversa(),'noite':noite()}))
