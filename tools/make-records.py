"""Render the game's original, instrumental Hanoi cafe loops with NumPy and FFmpeg."""
from pathlib import Path
import json, subprocess, tempfile, wave
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
SR=32000
TRACKS=[('he-nang','Hẻm nắng',74,0),('vit-tren-ho','Vịt trên hồ',72,-2),('chuyen-tau-dem','Chuyến tàu đêm',70,3)]
def render(slug,title,bpm,key):
    beat=60/bpm
    bars=16
    frames=round(bars*4*beat*SR)
    mix=np.zeros((frames,2))
    rng=np.random.default_rng(1981)
    def add(signal,start,level,pan=.5):
        indices=(round(start*SR)+np.arange(len(signal)))%frames
        mix[indices,0]+=signal*level*(1-pan)**.5
        mix[indices,1]+=signal*level*pan**.5
    def string(note,duration,bass=False):
        t=np.arange(round(duration*SR))/SR
        phase=2*np.pi*440*2**((note+key-69)/12)*t
        envelope=np.minimum(1,t/.017)*np.minimum(1,(duration-t)/.14)
        partial=np.sin(phase)+.26*np.sin(2*phase)*np.exp(-4*t)+.10*np.sin(3*phase)*np.exp(-6*t)
        return partial*envelope*np.exp(-t*(2.3 if bass else 2.8))
    harmony=[(41,[57,60,62,65]),(41,[57,60,62,65]),(38,[53,57,60,64]),(43,[53,57,59,62]),(36,[52,55,57,60]),(45,[52,55,60,64]),(38,[53,57,60,64]),(43,[53,57,59,62])]
    for b in range(bars):
        root,chord=harmony[b%8];t=b*4*beat
        for off,n in [(0,root),(2,root+7)]: add(string(n,1.60*beat,True),t+off*beat,.28,.49)
        for off in [.14,2.15]:
            for j,n in enumerate(chord): add(string(n,1.55*beat),t+off*beat+j*.018,.082,.33+.07*j)
        for off in [1,3]:
            v=np.arange(int(.17*SR))/SR
            noise=np.diff(rng.normal(size=len(v)+1))*.5
            add(noise*np.exp(-28*v)*np.minimum(1,v/.025),t+off*beat,.012,.6)
        if b%4 in (0,2):
            for off,n in zip([.68,1.98,3.18],[[69,67,65],[64,62,60]][(b//2)%2]):
                add(string(n,.86*beat),t+off*beat,.086,.60)
    out=ROOT/'.cache/original-records'
    out.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as directory:
        wav=Path(directory)/'nhac.wav'
        with wave.open(str(wav),'wb') as f:
            f.setparams((2,2,SR,0,'NONE','not compressed'));f.writeframes((np.clip(mix,-1,1)*30500).astype('<i2').tobytes())
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),'-b:a','112k','-metadata','artist=Nếp Giấy','-metadata','album=Hà Nội, mùa thu','-metadata','title='+title,str(out/(slug+'.mp3'))],check=True)
for slug,title,bpm,key in TRACKS: render(slug,title,bpm,key)
(ROOT/'.cache/original-records/records.json').write_text(json.dumps([dict(id=s,title=t,bpm=b,instrumental=True) for s,t,b,k in TRACKS],ensure_ascii=False,indent=2),encoding='utf-8')
