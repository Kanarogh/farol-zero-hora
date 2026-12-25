# Efeitos, vozes das falas e motores dos barcos, com instrumentos gravados. python3 arte-fonte/efeitos_som.py
import os,sys,json,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from gravados import gm,SR
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio');R=np.random.default_rng(8)
f=lambda x,q,t='low',o=1:sosfilt(butter(o,q,t,fs=SR,output='sos'),x)
def junta(dur,*ev):
    y=np.zeros(int(dur*SR))
    for t,x,v in ev:i=int(t*SR);x=x[:max(0,len(y)-i)];y[i:i+len(x)]+=x*v/(abs(x).max()+1e-9)
    return y
def sala(y,q=.25,cauda=1.6):
    t=np.arange(int(cauda*SR))/SR;ir=f(f(R.normal(size=len(t)),2600),200,'high')*np.exp(-t*4.2)*np.minimum(1,t/.01);ir/=np.sqrt((ir**2).sum());return y+fftconvolve(y,ir)[:len(y)]*q
def grava(nome,y,pico,kb=80):
    y=f(y,8500);y=y/abs(y).max()*pico;n=int(.12*SR);y[-n:]*=np.linspace(1,0,n)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',f'{kb}k',f'{OUT}/{nome}.mp3'],input=y.astype('<f4').tobytes(),check=True)
D5=74
def efeitos():
    s=gm(14,D5,1.4,88,0,1.6);grava('fx-porto',sala(junta(3,(0,s,1),(.34,s,.7),(.0,gm(11,D5+12,.8,60),.22))),.42)
    grava('fx-barril',sala(junta(1.6,(0,gm(12,69,.2,90),.8),(.09,gm(12,74,.2,90),.9),(.18,gm(108,81,.6,90),1),(.18,gm(9,93,.4,60),.18))),.42)
    grava('fx-bonus',sala(junta(1.8,*[(i*.09,gm(108,m,.6,85),1) for i,m in enumerate((74,78,81,86))])),.38)
    grava('fx-vitoria',sala(junta(4.2,*[(i*.085,gm(46,m,1.2,88),.8) for i,m in enumerate((62,69,74,76,81,86,88,93))],(.68,gm(48,62,1.7,70),.45),(.68,gm(48,69,1.7,70),.4),(.68,gm(48,74,1.7,70),.45),(.68,gm(60,57,1.6,60),.3),(.7,gm(9,98,1,60),.2)),.35),.5)
    # naufrágio: cordas graves que descem, tímpano macio e bolhas
    grava('fx-naufragio',sala(junta(2.6,(0,gm(48,50,.5,84),.8),(0,gm(47,38,.6,70),.8),(.42,gm(48,46,.5,80),.8),(.84,gm(48,45,1.1,78),.9),(.84,gm(43,33,1.1,74),.6)),.3),.42)
    # óleo no fim: fagote desanimado
    grava('fx-oleo',sala(junta(2.2,(0,gm(70,57,.24,84),.9),(.3,gm(70,56,.24,82),.9),(.6,gm(70,55,.24,80),.9),(.9,gm(70,50,.8,82),1))),.36)
    # serpente acorda: contrabaixo em trêmulo, dois passos
    grava('fx-serpente',sala(junta(1.4,(0,gm(44,50,.34,92),.8),(.3,gm(44,51,.55,100),1),(0,gm(43,38,.3,80),.6),(.3,gm(43,39,.5,86),.6))),.4)
    # buzina do farol
    grava('fx-buzina',sala(junta(2.8,(0,gm(58,38,1.6,78),.9),(0,gm(60,45,1.6,74),.7),(.02,gm(60,50,1.6,70),.5)),.4),.42)
# vozes: uma nota curta de cada instrumento em Dó4, tocada mais aguda ou mais grave conforme a letra
VOZES={'nina':(12,72,.10,85),'lia':(108,72,.12,80),'tito':(13,72,.08,70),'caio':(12,60,.12,88),'bento':(70,48,.09,78),'dalva':(21,55,.08,80),'mare':(52,60,.16,70)}
def vozes():
    for n,(p,m,d,v) in VOZES.items():
        y=gm(p,m,d,v,0,.16);grava('voz-'+n,junta(.34,(0,y,1)),.4,64)
# ---------- motores: batidas gravadas de tambor abafado e madeira, em laço de 8 s, mais bolhas no casco ----------
def bolhas(add,t,dur,f0,f1,v,n):
    for _ in range(n):
        q=f0+R.random()*(f1-f0);L=.05+R.random()*.07;u=np.arange(int(L*SR))/SR/L;add(t+R.random()*dur,np.sin(np.pi*u)**2*np.sin(2*np.pi*np.cumsum(q*(1+.7*u))/SR)*v*(.5+R.random()*.5))
def casco(nome,monta):
    D=8;N=D*SR;y=np.zeros(N)
    def add(t,x):np.add.at(y,(int(t*SR)+np.arange(len(x)))%N,x)
    monta(add,lambda n,g:[g(k*D/n+R.uniform(-.05,.05)*D/n,k) for k in range(n)])
    y=f(y,2600,o=2);h=f(y,300,'high');y/=np.sqrt((h**2).mean());y*=.03;y=np.tanh(y*1.6)/1.6
    z=np.concatenate([y[-SR//2:],y,y[:SR//2]]) # meio segundo de sobra de cada lado: o laço toca de 0,5 a 8,5 s, sem emenda
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','64k',f'{OUT}/casco-{nome}.mp3'],input=z.astype('<f4').tobytes(),check=True);print(nome,'pico',round(abs(z).max(),3))
def cascos():
    P=lambda n,v,lp:(lambda y:f(y,lp)/abs(y).max())(gm(0,n,.12,v,128,.25))
    a,b,g,h=P(62,80,1900),P(64,72,1500),P(41,80,1100),P(36,70,1000);w,x=P(77,60,2200),P(76,56,2400);bo=P(60,70,2600)
    def barco(add,n):n(36,lambda t,k:add(t,(a if k%2 else b)*(.55+.15*R.random())));bolhas(add,0,8,380,760,.16,26)
    def cargueiro(add,n):n(18,lambda t,k:(add(t,g*(.8+.1*R.random())),add(t+.02,b*.75)));bolhas(add,0,8,280,500,.15,16)
    def lancha(add,n):n(84,lambda t,k:add(t,bo*(.42+.12*R.random()+.08*np.sin(k/84*6.283*3))));bolhas(add,0,8,600,1200,.16,34)
    def bote(add,n):n(5,lambda t,k:(add(t,w*.5),add(t+.11,x*.3),bolhas(add,t+.2,.7,380,1000,.42,14)))
    def balsa(add,n):n(24,lambda t,k:(add(t,h*.45),add(t+.025,b*(.8 if k%2 else .6))));n(3,lambda t,k:add(t+.6,f(gm(43,50+k%2,.5,50),1200)*.9));bolhas(add,0,8,300,560,.15,16)
    for k,m in(('barco',barco),('cargueiro',cargueiro),('lancha',lancha),('bote',bote),('balsa',balsa)):casco(k,m)
if __name__=='__main__':efeitos();vozes();cascos()
