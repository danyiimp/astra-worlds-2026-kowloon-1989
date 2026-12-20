from pathlib import Path
from subprocess import check_output, run
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io.wavfile import write

rate = 48000
duration = 72
size = duration * rate
rng = np.random.default_rng(1989)
tau = 2 * np.pi
music = np.zeros((size, 2), dtype=np.float64)
fx = np.zeros_like(music)
root = Path('.cache/r2')
root.mkdir(parents=True, exist_ok=True)

def clock(seconds: float) -> np.ndarray:
    return np.arange(round(seconds * rate)) / rate

def pitch(note: int) -> float:
    return 440 * 2 ** ((note - 69) / 12)

def window(t: np.ndarray, a: float, b: float) -> np.ndarray:
    x = np.clip((t-a)/(b-a), 0, 1)
    return x*x*(3-2*x)

def filtered(samples: np.ndarray, bounds: tuple[float, float], n: int = 2) -> np.ndarray:
    return sosfilt(butter(n, bounds, fs=rate, output='sos', btype='bandpass'), samples, axis=0)

def noise(count: int, low: float, high: float) -> np.ndarray:
    s = filtered(rng.standard_normal(count), (low, high))
    return s / np.sqrt(np.mean(s*s))

def lay(track: np.ndarray, start: float, samples: np.ndarray, level: float, pan: float = 0) -> None:
    begin = int(round(start*rate))
    end = min(begin+len(samples), size)
    if samples.ndim == 1:
        samples = samples[:,None]*np.sqrt(np.array([1-pan,1+pan])*.5)
    track[begin:end] += samples[:end-begin]*level

def zith(at: float, note: int, weight: float, pan: float = 0, length: float = 2.8, bend: float = 0) -> None:
    t = clock(length)
    speed = pitch(note) * (1 + rng.uniform(-.0014,.0014))
    phase = tau * speed * (t + .00013*(1-np.exp(-43*t)) + .000027*np.sin(t*29.12) + .0084*bend*window(t,.12,.43)*window(t,.86,.54))
    damp = 1.33 + .005*speed
    v = np.zeros_like(t)
    for n, amp in enumerate([1,.47,.324,.132,.087,.113,.046,.054,.031,.023], 1):
        p = phase*n*np.sqrt(1+.000081*(n*n-1))
        v += amp*(np.sin(p) + .27*np.sin(p*1.0019+.632))*np.exp(-damp*(.551+.358*n)*t)
    v += .067 * noise(len(t), 1200, 9200) * np.exp(-146*t)
    v *= window(t,0,.0021)*window(t,length,length-.169)
    lay(music,at,v,weight,pan)

def bronze(at: float, note: int, level: float, pan: float) -> None:
    t = clock(6.6)
    v = np.zeros_like(t)
    for ratio, amp, decay in [(1,.821,.59),(1.003,.261,.62),(2.01,.176,.921),(2.684,.227,1.3),(4.311,.116,1.92),(5.666,.072,2.38),(7.025,.049,1.66)]:
        v += amp*np.exp(-decay*t)*np.sin(t*tau*pitch(note)*ratio)
    lay(music,at,v*window(t,0,.009)*window(t,6.6,5.51),level,pan)

def bowed(at: float, chord: tuple[int,...], length: float, level: float) -> None:
    t = clock(length)
    env = window(t,0,min(1.69,length*.31))*window(t,length,length-min(2.42,length*.373))
    for j,note in enumerate(chord):
        f = pitch(note)
        vol = level/(1+.276*j)
        for side in (-1,1):
            v = np.zeros_like(t)
            phase = rng.uniform(0,tau)
            detune = 1+side*rng.uniform(.00089,.00303)
            movement = noise(len(t), 2, 11)
            u = t + .000169*np.sin(3.84*t+phase)+.00003*np.sin(29.76*t+phase) + .000044*movement
            base = f*tau*u*detune+phase
            for h, amp in [(1,.74),(2,.305),(3,.119),(4,.059),(5,.045),(7,.02)]:
                v += np.sin(h*base)*amp
            v *= env*(.76+.145*np.cos(t*2.99+phase)+.031*movement)
            lay(music,at,v,vol,side*(.21+.171*j))

def drum(at: float, level: float, size: float = 1) -> None:
    t = clock(1.8)
    base = tau*(51*t+3.163*(1-np.exp(-32*t)))*size
    drumskin = np.sin(base)*np.exp(-6.31*t)+.47*np.sin(1.73*base)*np.exp(-11.634*t)+.16*np.sin(3.19*base)*np.exp(-16.1*t)
    click = .32*noise(len(t),390,1392)*np.exp(-69*t)
    lay(music,at,(drumskin+click)*window(t,0,.0013),level)

def mallet(at: float, level: float, pan: float, steel: bool) -> None:
    t = clock(.41)
    freq = rng.uniform(735,971) if steel else rng.uniform(282,440)
    hit = noise(len(t),239,4652)*np.exp(-88*t)
    for i,ratio in enumerate([1,1.92,2.881,4.411]):
        hit += .837**i*np.sin(freq*ratio*t*tau)*np.exp(-(18+11*i)*t)
    lay(music,at,hit*window(t,0,.00073),level,pan)

def sweep(at: float, width: float, power: float, direction: int) -> None:
    t = clock(2.49*width)
    v = t/width-1.09
    swell = np.exp(-np.abs(v*2.62)**1.438)*window(v,-1.09,-.86)*window(v,1.39,1)
    for band, amp, center in [((39,179),1,.008),((169,640),.477,-.019),((675,3144),.287,-.109),((2652,9476),.059,-.174)]:
        for side in [-1,1]:
            pos = np.exp(-np.abs((v-center-side*direction*.216)*3.411)**1.248)
            wave = noise(len(t),*band)*swell*(.41+.71*pos)
            lay(fx,at-width*1.09,wave,power*amp*.67,side*.742)

def reverb(samples: np.ndarray) -> np.ndarray:
    result = samples.copy()
    for c in range(2):
        t = clock(3.69)
        impulse = noise(len(t),108,4768)*np.exp(-2.01*t)*window(t,.022,.059)
        impulse /= np.linalg.norm(impulse)
        for delay,amp in [(.063,.359),(.094,-.232),(.177,.224),(.308,.178),(.457,.116)]:
            impulse[int((delay+rng.uniform(-.013,.014))*rate)]+=amp
        wet = oaconvolve(.65*samples[:,c]+.35*samples[:,1-c], impulse)[:size]
        result[:,c] += wet*.379
    return result

def field(start: float, end: float, src: float, level: float, ramp: float) -> None:
    part = ambience[round(src*rate):round((src+end-start)*rate)]
    t = clock(end-start)
    env = window(t,0,ramp)*window(t,end-start,end-start-ramp)
    lay(fx,start,part*env[:,None],level)

def traffic() -> None:
    t = clock(duration)
    level = np.interp(t,[0,3,7,9,15,20,23,25.9,29.3,30.23,31,50,53,60,65,71.8],[.16,.19,.08,.063,.17,.13,.14,.53,.67,.085,0,0,.091,.11,.21,.067])
    for s in (-1,1):
        city = noise(size,54,312)*.076+noise(size,295,2058)*.026
        air = (noise(size,137,798)+.276*noise(size,1181,7130))*.023
        lay(fx,0,city*level+air*level*(.65+.26*np.sin(2.173*t+s)),1,s*.618)
    for moment,sign,tone in [(24.745,1,86),(26.536,-1,96),(28.691,1,64),(29.402,-1,72)]:
        t = clock(2.8)
        d = (t-1.24)
        freq = tone*(1-.067*np.tanh(d*4.299))
        plane = tau*np.cumsum(freq)/rate
        engine = .57*np.sin(plane)+.329*np.sin(2.03*plane)+.16*np.sin(4*plane)
        wheels = noise(len(t),191,1373)+.21*noise(len(t),1041,6460)
        for s in (-1,1):
            env = np.exp(-np.abs(d+.351*s*sign)*2.65)*window(t,0,.329)*window(t,2.8,2.17)
            lay(fx,moment-1.24,(engine+wheels*.439)*env,.039,s*.76)
    t = clock(.69)
    horn = np.sin(398*t*tau)+.72*np.sin(503*t*tau)+.347*np.sin(1194*t*tau)
    lay(fx,27.331,horn*window(t,0,.043)*window(t,.333,.292),.009,-.482)

ambience = np.frombuffer(check_output(['ffmpeg','-v','error','-i','public/audio/city.opus','-ac','2','-ar',str(rate),'-f','f32le','-']),'<f4').reshape(-1,2)
traffic()
field(29.58,35.63,.69,.78,.743)
field(34.15,38.93,11.31,.576,.702)
field(37.237,42.206,24.88,.75,.891)
field(40.943,44.268,50.023,.515,.687)
field(42.811,50.89,59.978,.88,.918)
field(49.386,52.896,85.718,.64,.706)
field(51.739,58.957,90.132,.671,.941)
field(57.619,63.282,94.233,.537,.829)
for i in range(33):
    start=55.36+.103*i+rng.uniform(-.096,.096)
    t=clock(.132)
    flap=noise(len(t),168,739)*window(t,0,.027)*window(t,.131,.045)
    lay(fx,start,flap,.012*np.sin(i*np.pi/33),i*.052-.854)
for sec,width,vol,side in [(6.234,.986,.047,-1),(7.362,.397,.018,1),(12.817,.92,.013,1),(17.903,.731,.022,-1),(24.156,.681,.065,1),(29.846,.527,.058,-1),(34.296,.436,.027,-1),(37.94,.699,.035,1),(41.934,.84,.042,1),(42.76,.49,.032,-1),(43.58,.433,.029,1),(48.175,.671,.047,1),(50.871,.529,.042,-1),(52.392,.98,.061,1),(58.917,.718,.049,-1),(65.11,1.31,.042,1)]:
    sweep(sec,width,vol,side)
for start,chord,length,level in [
    (0,(38,45,53,64),7.52,.083),(4.729,(34,41,53,60),6.112,.067),
    (8.832,(36,43,50,64),5.202,.061),(11.733,(38,45,53,60),6.38,.081),
    (16.091,(31,43,53,58),5.192,.079),(19.312,(34,41,48,57),6.02,.079),
    (23.182,(36,43,50,55),6.86,.064),(27.99,(38,45,53),4.96,.04),
    (32.91,(38,50,57),7.91,.032),(39.35,(36,48,55),5.41,.039),
    (42.136,(34,41,53,62),5.98,.058),(46.41,(36,43,50,55),6.649,.075),
    (50.852,(41,48,57,64),6.86,.093),(55.382,(36,43,52,62),6.6,.067),
    (59.317,(34,41,50,57),5.893,.072),(63.098,(36,43,50,55),5.29,.069),
    (66.052,(38,45,53,64),5.918,.079)]:
    bowed(start,chord,length,level)
for s,n,a,p in [(0.117,50,.101,-.247),(5.39,67,.047,.35),(7.252,62,.057,-.3),(12.074,57,.053,.2),(18.012,62,.066,.071),(24.112,55,.053,-.32),(30.064,74,.029,.3),(43.63,62,.065,-.331),(48.091,55,.049,.35),(52.764,65,.103,-.301),(58.917,60,.072,.417),(64.85,62,.057,-.4),(67.274,50,.074,.11)]:
    bronze(s,n,a,p)
for beat,n,weight in [
    (.31,62,1),(2,69,.744),(3.48,72,.731),(4,74,.91),(7,69,.732),(8.48,67,.592),
    (12.016,53,.908),(13.51,57,.729),(14.49,62,.928),(16.0,65,.7),(18,67,.597),
    (20.0,57,.981),(21.54,62,.875),(22.5,65,.623),(24,69,.78),(25.5,72,.68),(26,74,.921),(28,77,.61),
    (30,67,.92),(31,70,.713),(32,74,.631),(33.5,69,.653),(34,65,.492),(36,62,.825),(37.5,57,.72),(38.5,60,.476),(40,62,.927),
    (42,55,.64),(43,60,.535),(44.5,65,.681),(46,62,.784),(48.5,57,.451),
    (51,69,.42),(53.5,67,.353),(56.5,62,.38),(60.5,65,.46),(64.5,62,.386),(68.5,57,.411),
    (73,62,.77),(74.49,69,.492),(76,74,.619),(78.54,69,.493),(80,67,.709),(82.25,69,.763),(83.5,72,.635),(84.99,74,.652),
    (88,77,1.053),(90,72,.724),(91.5,74,.672),(92,69,.691),(94,65,.893),(96,60,.782),
    (98,62,.93),(100,65,.797),(101.5,69,.763),(102,74,.841),(104,72,.739),(105.5,67,.564),(108,69,.776),
    (110.02,65,.582),(112,62,.831),(114,57,.562),(116.039,62,.56)]:
    zith(beat*.6+rng.uniform(-.012,.013),n,weight*.091,rng.uniform(-.56,.54),3.7,float(n>=69 and rng.uniform()<.32))
for bar,keys in [(3,(50,57,62,65)),(4,(46,53,60,65)),(5,(48,55,62,67)),(6,(50,57,62,65)),(7,(43,50,58,62)),(8,(46,53,60,65)),(9,(46,53,57,62)),(10,(48,55,60,67)),(11,(48,55,62,67)),(18,(46,53,57,62)),(19,(48,55,60,65)),(20,(48,55,62,67)),(21,(50,57,62,69)),(24,(48,55,60,67)),(25,(46,53,57,62)),(26,(48,55,62,67))]:
    for j,k in enumerate([0,2,1,0,3,1,2,1]):
        at=bar*2.4+j*.3+.011+rng.uniform(-.018,.017)
        zith(at,keys[k],.032*(1-.091*(j%3)),np.sin(bar*4.1+j)*.58,1.4)
for b in [0,4,10,12,16,20,24,28,30,32,36,39,40,44,48,50,68,71,73,76,80,84,86,88,92,98,100,104,108,112]:
    drum(b*.6+.038,.139 if b%4==0 else .094,rng.uniform(.93,1.21))
for step in range(106):
    at=7.21+step*.15
    if step%4!=0 and (step<20 or step%2==1 and (step<46 or rng.uniform()>.32)):
        continue
    volume=(.016+.015*window(at,8,14))*window(at,23.64,21.13)
    mallet(at+rng.uniform(-.017,.017),volume,rng.uniform(-.71,.71),step%5==1)
t=clock(duration)
score=filtered(reverb(music)+fx,(29,17000))
score*=window(t,0,.094)[:,None]*window(t,71.99,69.92)[:,None]
out=np.tanh(score*1.71)*.931
write(root/'documentary.wav',rate,np.asarray(out,np.float32))
run(['ffmpeg','-y','-loglevel','error','-i',str(root/'documentary.wav'),'-c:a','libopus','-b:a','208k','public/audio/documentary.opus'],check=True)
print('Stereo PCM',len(out),'samples, peak',20*np.log10(abs(out).max()),'dB')
