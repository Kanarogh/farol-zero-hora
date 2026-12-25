# Instrumentos gravados, do banco GeneralUser GS (S. Christian Collins, uso livre em música e jogos).
# npm i generaluser && pip install --no-deps tinysoundfont; caminho do banco em SF2 ou ../../amostras
import sys,types,os,functools
sys.modules.setdefault('pyaudio',types.ModuleType('pyaudio'))
import tinysoundfont,numpy as np
from scipy.signal import butter,sosfilt
SR=44100
SF2=os.environ.get('SF2',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../amostras/node_modules/generaluser/GeneralUser.sf2'))
_s=tinysoundfont.Synth(samplerate=SR);_id=_s.sfload(SF2);_R=np.random.default_rng(3)
@functools.lru_cache(4000)
def _nota(prog,m,d,vel,banco,solta):
    _s.sounds_off(0) if hasattr(_s,'sounds_off') else None
    _s.program_select(0,_id,banco,prog,banco==128);_s.noteon(0,m,vel)
    a=np.frombuffer(bytes(_s.generate(max(1,int(d*SR)))),'<f4');_s.noteoff(0,m);b=np.frombuffer(bytes(_s.generate(int(solta*SR))),'<f4')
    y=np.concatenate([a,b]).reshape(-1,2).mean(1).astype(float);n=min(len(y),int(.04*SR));y[-n:]*=np.linspace(1,0,n);y.setflags(write=False);return y
def gm(prog,m,d,vel=74,banco=0,solta=1.2):return _nota(prog,int(m),round(float(d),3),int(vel),banco,solta).copy()
def forca(y):  # nível nos agudos-médios, que é o que um celular reproduz, no trecho mais forte
    y=sosfilt(butter(1,300,'high',fs=SR,output='sos'),y);n=int(.12*SR);return np.sqrt(np.convolve(y**2,np.ones(n)/n,'same').max())
MAPA={'violao':(24,70,1.3),'kalimba':(108,80,1.4),'marimba':(12,72,.5),'sanfona':(21,70,.25),'acord':(21,70,.25),'baixo':(32,84,.3),'contra':(32,84,.4),'pad':(49,60,1.3),'assobio':(78,64,.25),
 'cordas':(49,62,1.2),'violino':(48,74,.6),'coro':(52,62,1.),'flauta':(73,66,.3),'piano':(0,60,1.4),'caixinha':(10,70,1.6)}
def usa(g,nomes):
    """Troca os instrumentos sintetizados do módulo pelos gravados, no mesmo nível de mixagem."""
    for n in nomes:
        prog,vel,solta=MAPA[n];ref={'baixo':45,'contra':45,'violao':62,'pad':62,'cordas':62,'coro':64}.get(n,72)
        k=forca(g[n](ref,.8))/forca(gm(prog,ref,.8,vel,0,solta))
        def f(m,d,*_,prog=prog,vel=vel,solta=solta,k=k):return gm(prog,m,d,vel+int(_R.integers(-7,8)),0,solta)*k
        g[n]=f
