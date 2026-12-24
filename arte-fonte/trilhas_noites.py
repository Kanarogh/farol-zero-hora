# Trilhas de fundo das noites: uma por capítulo, a última noite e o modo sem fim. Composição e síntese próprias.
# python3 arte-fonte/trilhas_noites.py [nome...]     gera os mp3
# python3 arte-fonte/trilhas_noites.py --confere     só confere as notas da melodia contra os acordes
import sys,os,json,subprocess
from itertools import combinations
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.signal import fftconvolve
from trilhas import Faixa,T,env,hz,violao,sanfona,kalimba,ruido,butter,sosfilt,SR,OUT
R=np.random.default_rng(21)

# ---------- instrumentos ----------
def soma(m,d,brilho,dets,vib=.002,a=.3,r=.6,sopro=0,atraso=.35):
    """Naipe: várias vozes levemente desafinadas, somando só os harmônicos que cabem (sem aspereza digital)."""
    t=T(d+r);f=hz(m);y=np.zeros(len(t));sobe=np.minimum(1,t/atraso)
    for x in dets:
        fase=2*np.pi*np.cumsum(f*(1+x)*(1+vib*np.sin(2*np.pi*(4.7+R.uniform(0,.9))*t+R.uniform(0,6))*sobe))/SR+R.uniform(0,6)
        for k in range(1,24):
            if f*k>7000:break
            y+=np.sin(fase*k)*brilho(f*k)/k
    if sopro:y+=sosfilt(butter(2,[f*.9,min(f*3,9000)],'band',fs=SR,output='sos'),R.normal(size=len(t)))*sopro
    return y/len(dets)*env(len(t),a,r)
def cordas(m,d):return soma(m,d,lambda f:1/(1+(f/1500)**2),(-.005,-.0018,.0012,.0044),.0025,.55,.9)*.55
def violino(m,d):return soma(m,d,lambda f:1/(1+(f/2300)**2),(-.0022,.0004,.003),.0042,.13,.35)*.62
def coro(m,d):return soma(m,d,lambda f:.25+np.exp(-((f-480)/260)**2)+.6*np.exp(-((f-900)/300)**2)+.1*np.exp(-((f-2600)/500)**2) if f<3600 else .02,(-.006,-.002,.0023,.0058),.004,.45,.9,.05)*.5
def flauta(m,d):
    t=T(d+.16);f=hz(m);s=np.minimum(1,t/.45);v=np.sin(2*np.pi*4.9*t);p=2*np.pi*np.cumsum(f*(1+.0035*v*s))/SR
    n=sosfilt(butter(2,[f*.85,f*2.2],'band',fs=SR,output='sos'),R.normal(size=len(t)))
    return (np.sin(p)+.3*np.sin(2*p+.4)+.12*np.sin(3*p)+.04*np.sin(4*p)+n*.05)*(1+.07*v*s)*env(len(t),.07,.17)*.75
def piano(m,d,forca=.6):
    """Piano de feltro: ataque macio, agudos morrem antes, duas cordas quase iguais."""
    t=T(max(d,.5)+1.3);f=hz(m);y=np.zeros(len(t))
    for x,g in((-.0004,.55),(.0005,.45)):
        for k in range(1,12):
            q=k*f*(1+x)*np.sqrt(1+.00035*k*k)
            if q>6500:break
            q0=(f/262)**.55;y+=g*k**-1.25*np.exp(-(k-1)*(.55-.32*forca))*np.sin(2*np.pi*q*t+k)*(.75*np.exp(-t*(1.5+.55*k)*q0)+.25*np.exp(-t*(.45+.25*k)*q0))
    b=sosfilt(butter(2,[180,900],'band',fs=SR,output='sos'),R.normal(size=len(t)))*np.exp(-t*70)*.12
    return (y+b)*env(len(t),.005,1.1)*1.25
def caixinha(m,d):
    t=T(max(d,2.4));f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.32*np.sin(2*np.pi*f*2.003*t)*np.exp(-t*4)+.1*np.sin(2*np.pi*f*5.41*t)*np.exp(-t*16))*env(len(t),.002,.4)*.8
def contra(m,d):
    t=T(d+.15);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*q) for k,a,q in((1,1,1),(2,.6,1.6),(3,.28,3),(4,.12,5)))*env(len(t),.012,.15)
def acord(m,d):return sosfilt(butter(1,2600,fs=SR,output='sos'),sanfona(m,d))
def bumbo():t=T(.5);return np.sin(2*np.pi*np.cumsum(74*(1+.7*np.exp(-t*30)))/SR)*np.exp(-t*9)*env(len(t),.004,.1)+.25*np.sin(2*np.pi*185*t)*np.exp(-t*22)
def chocalho(d=.09):return ruido(d,3800,8500,42)
def toque(f=640):t=T(.14);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.6*t))*np.exp(-t*42)*env(len(t),.002,.03)

# ---------- harmonia ----------
NOTA={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};TIPO={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'7M':(0,4,7,11),'9':(0,4,7,14)}
def acorde(s):
    s,_,b=s.partition('/');k=2 if s[1:2]=='b' else 1;r=NOTA[s[0]]-(k==2);b=(NOTA[b[0]]-(b[1:]=='b')) if b else r
    return [(r+i)%12 for i in TIPO[s[k:]]],b%12
def vozes(cs,lo=55):
    """Três vozes por acorde, sempre com a terça, sem semitom entre elas, escolhidas perto das anteriores para andarem pouco."""
    antes=None;S=[]
    for c in cs:
        pc=acorde(c)[0];g=[m for m in range(lo-1,lo+17) if m%12 in pc]
        op=[v for v in combinations(g,3) if len({x%12 for x in v})==3 and pc[1] in[x%12 for x in v] and all(3<=y-x<=7 for x,y in zip(v,v[1:])) and (len(pc)==3 or pc[3] in[x%12 for x in v])]
        antes=min(op,key=lambda v:sum(abs(x-y) for x,y in zip(v,antes or (57,62,66)))+.3*abs(sum(v)/3-62));S.append(list(antes))
    return S
def grave(c,lo=41):b=acorde(c)[1];return lo+(b-lo)%12

# ---------- partituras: (batidas do compasso, bpm, acordes, melodia por compasso) ----------
P_=None # pausa
A1=[[(69,1.5),(72,.5),(77,2)],[(76,1),(74,.5),(72,.5),(67,2)],[(69,1.5),(74,.5),(77,1.5),(76,.5)],[(74,3),(72,.5),(70,.5)],[(69,1.5),(72,.5),(77,1),(79,1)],[(79,1.5),(77,.5),(74,2)],[(74,1),(77,1),(74,1.5),(72,.5)],[(72,3),(P_,1)]]
A2=A1[:4]+[[(81,1.5),(79,.5),(77,2)],[(74,1),(77,1),(82,1.5),(81,.5)],[(79,1.5),(77,.5),(76,1),(72,1)],[(77,3),(P_,1)]]
TA=[[(74,2),(76,1)],[(77,2),(76,.5),(74,.5)],[(74,2),(70,1)],[(72,3)],[(70,1),(74,1),(79,1)],[(77,2),(74,1)],[(76,2),(73,1)],[(76,3)],[(74,2),(76,1)],[(77,2),(79,1)],[(81,2),(77,1)],[(79,1),(77,1),(72,1)],[(74,1),(77,1),(79,1)],[(76,1.5),(74,.5),(73,1)],[(74,3)],[(P_,3)]]
TB=[[(81,2),(79,1)],[(76,2),(79,1)],[(77,2),(76,1)],[(74,3)],[(81,2),(84,1)],[(79,2),(76,1)],[(76,1),(77,1),(79,1)],[(76,3)],[(77,1),(81,1),(77,1)],[(79,1),(76,1),(72,1)],[(74,1),(77,1),(74,1)],[(72,3)],[(71,1),(74,1),(79,1)],[(76,1),(73,1),(69,1)],[(78,3)],[(P_,3)]]
T1=[[(69,2),(74,1),(77,3)],[(76,2),(74,1),(72,3)],[(74,2),(77,1),(82,3)],[(81,3),(77,3)],[(79,2),(77,1),(74,3)],[(77,2),(76,1),(74,3)],[(70,2),(74,1),(77,3)],[(76,3),(73,3)]]
T2=[[(69,2),(74,1),(77,3)],[(79,2),(77,1),(76,3)],[(77,2),(82,1),(86,3)],[(84,3),(81,3)],[(82,2),(81,1),(79,3)],[(81,2),(79,1),(77,3)],[(76,3),(73,3)],[(74,6)]]
S1=[[(72,.5),(77,1),(76,.5),(77,1),(81,1)],[(81,.5),(79,.5),(77,1),(74,2)],[(74,.5),(77,1),(74,.5),(82,1.5),(81,.5)],[(79,3),(P_,1)],[(72,.5),(77,1),(76,.5),(77,1),(81,1)],[(84,.5),(81,.5),(77,1),(81,2)],[(82,.5),(81,.5),(79,.5),(77,.5),(74,1),(77,1)],[(76,.5),(74,.5),(72,3)]]
PARTITURAS={
 'mar':(4,96,'F C/E Dm7 Bb F/A Gm7 Bb C Dm Am7 Bb F Gm Dm Bb C F C/E Dm7 Bb Dm Bb C7 F'.split(),
  A1+[[(74,1),(77,1),(81,2)],[(79,1),(76,1),(72,2)],[(74,1),(77,1),(82,1.5),(81,.5)],[(81,1),(79,.5),(77,.5),(72,2)],[(70,1),(74,1),(79,1.5),(77,.5)],[(77,2),(74,1),(69,1)],[(70,1),(74,1),(77,1),(74,1)],[(76,2),(79,1),(76,1)]]+A2),
 'abismo':(4,66,'Bb7M C Am7 Dm Gm7 Dm/F Bb7M C Bb7M F/A Gm7 Dm Bb C Dm Dm/C'.split(),
  [[(74,3),(72,1)],[(76,2),(79,2)],[(76,3),(72,1)],[(74,4)],[(70,2),(74,1),(77,1)],[(77,1),(76,1),(74,2)],[(77,2),(74,2)],[(72,1),(74,1),(76,2)],[(81,3),(79,1)],[(77,2),(72,2)],[(74,2),(77,1),(79,1)],[(81,3),(77,1)],[(82,2),(81,1),(77,1)],[(79,2),(76,2)],[(77,1),(76,1),(74,2)],[(69,3),(P_,1)]]),
 'fantasma':(3,104,'Am Dm G C F Dm E7 Am Am Dm G C F Dm E7 Am F C/E Dm Am/C F C E7/B E7 Dm Am F C Dm Am/E E7 Am'.split(),
  [[(76,2),(72,1)],[(74,1),(77,1),(81,1)],[(79,2),(74,1)],[(76,3)],[(77,1),(76,1),(72,1)],[(74,2),(69,1)],[(71,1),(74,1),(68,1)],[(69,3)],[(76,2),(72,1)],[(74,1),(77,1),(81,1)],[(83,2),(79,1)],[(84,2),(79,1)],[(81,1),(77,1),(72,1)],[(77,1),(74,1),(69,1)],[(71,1),(76,1),(80,1)],[(81,3)],
   [(72,1),(77,1),(81,1)],[(79,2),(76,1)],[(77,2),(74,1)],[(76,3)],[(72,1),(77,1),(81,1)],[(84,2),(79,1)],[(83,2),(80,1)],[(76,3)],[(74,1),(77,1),(81,1)],[(84,2),(81,1)],[(81,1),(79,1),(77,1)],[(79,2),(76,1)],[(77,2),(74,1)],[(76,2),(72,1)],[(71,2),(68,1)],[(69,3)]]),
 'tempestade':(6,198,'Dm C Bb F Gm Dm Bb A Dm C Bb F Gm Dm A7 Dm F C Gm Dm Bb F Gm A Dm C Bb F Gm Dm A7 Dm'.split(),
  T1+T2+[[(72,1),(77,2),(81,3)],[(79,3),(76,3)],[(74,1),(79,2),(82,3)],[(81,4),(77,2)],[(77,1),(82,2),(86,3)],[(84,3),(81,3)],[(82,2),(79,1),(74,3)],[(76,5),(P_,1)]]+T2),
 'zerohora':(3,96,'Dm Dm Bb F Gm Dm A7 A7 Dm Dm Bb7M F Gm A7 Dm Dm F C Dm Bb F C A7 A7 Dm C Bb F G A7 D D'.split(),TA+TB),
 'semfim':(4,108,'F Dm7 Bb C F Dm7 Bb C Bb C Am7 Dm Gm7 C F C7 F Dm7 Bb C F Dm7 Bb C'.split(),
  S1+[[(74,1),(77,.5),(82,1.5),(81,.5),(79,.5)],[(79,1.5),(76,.5),(72,2)],[(72,1),(76,.5),(81,1.5),(79,.5),(76,.5)],[(77,1.5),(76,.5),(74,2)],[(74,1),(79,.5),(82,1.5),(81,.5),(79,.5)],[(79,1),(76,1),(84,2)],[(81,1.5),(79,.5),(77,2)],[(76,1),(79,1),(76,1),(72,1)]]+S1)}
def confere():
    """Nota longa (mais de uma batida, ou parada no fim do compasso) tem de ser do acorde; passagem só por grau vizinho e até uma batida."""
    ruins=[]
    for nome,(tb,bpm,cs,mel) in PARTITURAS.items():
        if len(cs)!=len(mel):ruins.append((nome,'compassos',len(cs),len(mel)))
        seq=[(i,m,d) for i,b in enumerate(mel) for m,d in b];um=2 if tb==6 else 1
        for i,b in enumerate(mel):
            if abs(sum(d for _,d in b)-tb)>1e-6:ruins.append((nome,i+1,'soma',sum(d for _,d in b)))
        v=vozes(cs)
        for j,(i,m,d) in enumerate(seq):
            if m and (d>um or j and seq[j-1][0]!=i) and any((m-x)%12==1 for x in v[i]):ruins.append((nome,i+1,cs[i],m,'choca com o acompanhamento',v[i]))
            if m is None or m%12 in acorde(cs[i])[0]:continue
            viz=[seq[(j+s)%len(seq)][1] for s in(-1,1)]
            if d>um or not any(v and abs(v-m)<=2 for v in viz):ruins.append((nome,i+1,cs[i],m,d))
    return ruins

# ---------- mesa ----------
class Noite(Faixa):
    def __init__(s,nome):
        s.tb,bpm,s.cs,s.mel=PARTITURAS[nome];s.b=60/bpm;s.bar=s.tb*s.b;s.v=vozes(s.cs);super().__init__(nome,len(s.cs)*s.bar)
    def som(s,t,y,v,pan=0,rev=.35):s.toca(max(0,t+R.normal(0,.004)),y,v*R.uniform(.9,1.06),pan,rev)
    def canta(s,inst,de,ate,v,pan=.1,rev=.5,tr=0,liga=1):
        """Melodia com respiração: cada frase de quatro compassos cresce e volta."""
        for i in range(de,ate):
            p=0
            for m,d in s.mel[i]:
                if m:s.som(i*s.bar+p*s.b,inst(m+tr,d*s.b*liga),v*(.86+.16*np.sin(np.pi*((i%4)+p/s.tb)/4))*(1.04 if p==0 else 1),pan,rev)
                p+=d
    def cama(s,inst,de,ate,v,tr=0,rev=.6):
        i=de
        while i<ate:
            k=i+1
            while k<ate and s.cs[k]==s.cs[i]:k+=1
            for j,m in enumerate(s.v[i]):s.som(i*s.bar,inst(m+tr,(k-i)*s.bar),v,(-.55,.5,0)[j%3],rev)
            i=k
    def dedilha(s,inst,de,ate,passo,desenho,v,pan=-.3,rev=.35,tr=0):
        """desenho: índice da voz por passo (3 = primeira voz uma oitava acima, None = pausa)."""
        for i in range(de,ate):
            n=s.v[i]+[s.v[i][0]+12,s.v[i][1]+12]
            for k,x in enumerate(desenho):
                if x is not None:s.som(i*s.bar+k*passo*s.b,inst(n[x]+tr,passo*s.b*2),v*(1.15 if k==0 else .85 if k%2 else 1),pan,rev)
    def baixo(s,inst,de,ate,golpes,v,lo=41,rev=.12):
        for i in range(de,ate):
            g=grave(s.cs[i],lo)
            for q,d,q5 in golpes:
                m=g
                if q5:m=min((x for x in range(g-7,g+9) if x%12 in acorde(s.cs[i])[0] and x!=g),key=lambda x:abs(x-(g+7)) if g<46 else abs(x-(g-5)))
                s.som(i*s.bar+q*s.b,inst(m,d*s.b),v*(.75 if q5 else 1),0,rev)
    def mestre(s,alvo=-18.5,kbps=72):
        t=T(3.2);ir=np.stack([sosfilt(butter(1,[220,4200],'band',fs=SR,output='sos'),R.normal(size=len(t))) for _ in'lr'],1)*np.exp(-t*2.3)[:,None]*np.minimum(1,t/.012)[:,None];ir/=np.sqrt((ir**2).sum(0))
        y=s.seco+np.stack([fftconvolve(s.molh[:,c],ir[:,c])[:s.n] for c in(0,1)],1)
        f=lambda x,q,tipo,o=1:sosfilt(butter(o,q,tipo,fs=SR,output='sos'),x,axis=0)
        y=f(y,45,'high',2);y=.5*y+.75*f(y,300,'high')+.35*f(y,1500,'high');y=f(y,9500,'low') # corpo quente, mas com energia onde o celular fala
        k=int(round(s.dur*SR));volta=y[:k].copy();volta[:s.n-k]+=y[k:]
        def lufs(x):
            r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True).stderr.decode();return float(r.split('I:')[-1].split('LUFS')[0])
        y=y/abs(volta).max()*.5;volta=volta/abs(volta).max()*.5;g=10**((alvo-lufs(volta))/20);y=y*g
        lim=.72;m=abs(y).max(1);from_=np.maximum(1,m/lim);w=int(.012*SR)
        from scipy.ndimage import maximum_filter1d,uniform_filter1d
        y=y/uniform_filter1d(maximum_filter1d(from_,2*w),w)[:,None] # limitador suave nos raros picos
        y[-int(.8*SR):]*=np.cos(np.linspace(0,np.pi/2,int(.8*SR)))[:,None]
        a=os.path.join(OUT,s.nome+'.mp3');subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-abr','1','-b:a',f'{kbps}k',a],input=y.astype('<f4').tobytes(),check=True)
        print(s.nome,f'dur {s.dur:.6f} pico {abs(y).max():.2f} limitou {20*np.log10(from_.max()):.1f} dB {os.path.getsize(a)//1000} KB',file=sys.stderr);return round(s.dur,6)

# ---------- arranjos ----------
def mar():         # partida: violão dedilhado, flauta e depois sanfona
    f=Noite('mar');f.dedilha(violao,0,24,.5,[0,1,2,3,2,1,2,1],.2,-.3);f.baixo(contra,0,24,[(0,1.9,0),(2,1.8,1)],.26)
    f.cama(cordas,8,24,.085);f.cama(cordas,4,8,.05)
    f.canta(flauta,0,8,.2,.15);f.canta(acord,8,16,.34,.2,.45,-12);f.canta(piano,8,16,.19,-.1,.5)
    f.canta(flauta,16,24,.2,.15);f.canta(acord,16,24,.16,-.2,.45,-12)
    for i in range(8,24):
        for q in(1,3):f.som((i*4+q)*f.b,chocalho(),.035,.35,.2)
    return f.mestre()
def abismo():      # baleia e gelo: piano de feltro, cordas longas, vozes ao fundo
    f=Noite('abismo');f.dedilha(piano,0,16,.5,[0,1,2,3,2,4,2,1],.15,-.2,.6);f.baixo(contra,0,16,[(0,3.6,0)],.3,38,.2)
    f.cama(cordas,0,16,.1);f.cama(coro,4,8,.09);f.cama(coro,8,16,.13)
    f.canta(violino,0,8,.36,.15,.6,0,1.02);f.canta(piano,8,16,.34,.1,.7);f.canta(violino,8,16,.24,.2,.7,0,1.02)
    for i in range(16): # gotas de gelo no alto, sempre notas do acorde
        for q,x in((1.5,1),(3.5,2)) if i%2 else ((2.5,0),):f.som((i*4+q)*f.b,caixinha(f.v[i][x]+24 if f.v[i][x]<64 else f.v[i][x]+12,1),.055,(-.6,.6)[i%2],1)
    return f.mestre()
def fantasma():    # valsa de caixinha de música, com piano, flauta e coro bem leve
    f=Noite('fantasma');f.baixo(piano,0,32,[(0,2.6,0)],.3,43,.3)
    for i in range(32):
        for q in(1,2):
            for j,m in enumerate(f.v[i]):f.som((i*3+q)*f.b+j*.012,piano(m,f.b*.7,.35),.1 if q==1 else .085,-.25,.4)
    f.canta(caixinha,0,16,.33,.15,.7);f.canta(flauta,16,32,.22,.1,.6);f.canta(caixinha,16,32,.15,.35,.8)
    f.cama(cordas,8,32,.07);f.cama(coro,16,32,.1)
    for i in(3,7,11,15,19,23,27,31):
        for k,x in enumerate((0,1,2)):f.som((i*3+k)*f.b,caixinha(f.v[i][x]+12,1),.1,.5,.9)
    return f.mestre()
def tempestade():  # piano em ondas de seis notas, violinos; urgência sem barulho
    f=Noite('tempestade');f.dedilha(piano,0,32,1,[0,1,2,3,2,1],.12,-.25,.4);f.baixo(contra,0,32,[(0,2.8,0),(3,2.6,1)],.28)
    f.dedilha(violao,8,32,1,[None,None,2,None,3,None],.09,.35,.3)
    f.cama(cordas,0,8,.07);f.cama(cordas,8,32,.11);f.cama(coro,16,24,.12);f.cama(coro,24,32,.09)
    f.canta(piano,0,8,.22,.1,.5);f.canta(violino,8,32,.4,.15,.5,0,1.02);f.canta(piano,24,32,.2,.1,.5)
    for i in range(8,32):
        for q in(2,5):f.som((i*6+q)*f.b,chocalho(.12),.032,.3,.25)
    return f.mestre()
def zerohora():    # última noite: a valsa do menu começa sozinha no piano e vai juntando todo mundo; acaba em Ré maior
    f=Noite('zerohora');f.baixo(piano,0,16,[(0,2.7,0)],.28,43,.3);f.baixo(contra,8,32,[(0,2.7,0)],.3)
    f.dedilha(piano,0,16,.5,[None,0,1,2,1,0],.1,-.25,.5);f.dedilha(violao,8,30,.5,[0,1,2,3,2,1],.17,-.35,.35);f.dedilha(piano,16,30,.5,[0,1,2,3,2,1],.09,.3,.5)
    f.cama(cordas,8,16,.09);f.cama(cordas,16,24,.17);f.cama(cordas,24,32,.22);f.cama(coro,16,24,.17);f.cama(coro,24,32,.26)
    f.canta(piano,0,8,.25,.05,.55);f.canta(piano,8,16,.27,.05,.55);f.canta(flauta,8,16,.1,.25,.6)
    f.canta(violino,16,24,.38,.15,.5,0,1.02);f.canta(violino,24,32,.46,.15,.5,0,1.02);f.canta(acord,16,32,.2,-.2,.4,-12);f.canta(piano,16,32,.27,0,.5)
    for i in range(16,30):f.som(i*f.bar,bumbo(),.16,0,.3)
    for i in range(24,30):
        for k in range(3):f.som((i*3+k+.5)*f.b,caixinha(f.v[i][k]+12,1),.09,.5,.8)
    return f.mestre()
def semfim():      # sem fim: violão gingado, kalimba e sanfona
    f=Noite('semfim');G=[(0,0),(.75,1),(1.5,2),(2,0),(2.5,1),(3,2),(3.5,1)]
    for i in range(24):
        for q,x in G:
            for j in((x,) if q else (0,1,2)):f.som((i*4+q)*f.b+j*.012*(q==0),violao(f.v[i][j],f.b),.15 if q else .11,-.3,.25)
    f.baixo(contra,0,24,[(0,1.3,0),(1.5,.45,0),(2,1.4,1)],.3)
    f.canta(kalimba,0,8,.28,.15,.45);f.canta(acord,8,16,.32,.15,.4,-12);f.canta(piano,8,16,.17,-.1,.4)
    f.canta(kalimba,16,24,.25,.2,.45);f.canta(flauta,16,24,.14,-.1,.45);f.cama(cordas,8,24,.07)
    f.dedilha(kalimba,8,16,.5,[None,3,None,2,None,4,None,3],.09,.4,.5)
    for i in range(24):
        for k in range(8):f.som((i*4+k*.5)*f.b,chocalho(.07),.04 if k%2 else .022,.4,.15)
        for q in(0,1.5):f.som((i*4+q)*f.b,bumbo(),.14,0,.1)
        if i>=8:f.som((i*4+3)*f.b,toque(),.035,-.4,.3)
    return f.mestre()
if __name__=='__main__':
    ruins=confere();print('notas fora do acorde:',ruins or 'nenhuma',file=sys.stderr)
    if '--confere' in sys.argv:sys.exit(1 if ruins else 0)
    print(json.dumps({fn.__name__:fn() for fn in(mar,abismo,fantasma,tempestade,zerohora,semfim) if len(sys.argv)<2 or fn.__name__ in sys.argv[1:]}))
