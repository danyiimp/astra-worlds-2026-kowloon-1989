from pathlib import Path
from subprocess import check_output, run
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io.wavfile import write

rate = 48000
duration = 124
size = duration * rate
rng = np.random.default_rng(94778)
tau = 2 * np.pi
music = np.zeros((size, 2), dtype=np.float64)
fx = np.zeros_like(music)
root = Path('.cache/r3')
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

def felt(at: float, note: int, level: float, pan: float, duration: float=4.2) -> None:
    t=clock(duration)
    f=pitch(note)
    p=tau*f*t
    v=np.zeros_like(t)
    for k,w in [(1,.837),(2,.361),(3,.173),(4,.102),(5,.054),(6,.039),(9,.012)]:
        u=p*k*np.sqrt(1+.000036*(k*k-1))
        v+=(np.sin(u)+np.sin(u*1.00123+.2)*.598)*w*np.exp(-(.73+.19*k+f*.0017)*t)
    v+=noise(len(t),106,1803)*.131*np.exp(-t*32)
    lay(music,at,v*window(t,0,.009)*window(t,duration,duration-.2),level,pan)

def click(at: float, f: float, vol: float, pan: float, tail: float=.112) -> None:
    t=clock(tail)
    x=noise(len(t),349,7381)*np.exp(-t/tail*29)
    for i,c in enumerate([1,1.411,2.618,3.994]):
        x+=np.sin(f*c*tau*t)*np.exp(-t/tail*(6+4*i))*.704**i
    lay(fx,at,x*window(t,0,.0007)*window(t,tail,tail*.67),vol,pan)

def stream(a: float,b: float,f1: float,f2: float,power:float,pan:float,attack:float=.36) -> None:
    t=clock(b-a)
    v=noise(len(t),f1,f2)*window(t,0,attack)*window(t,b-a,b-a-attack)
    lay(fx,a,v,power,pan)

def plume(at: float,length:float,amp:float,pan:float) -> None:
    t=clock(length)
    v=noise(len(t),34,114)*.796+noise(len(t),88,359)*.51+noise(len(t),514,2891)*.172
    v=(v+np.sin(2*np.pi*(57*t-.873*(1-np.exp(-14*t))))*.826)*np.exp(-2.51*t/length)
    lay(fx,at,v*window(t,0,.019)*window(t,length,length*.62),amp,pan)
    for i in range(39):
        delay=rng.exponential(.351)
        click(at+delay,rng.uniform(136,679),amp*.154*np.exp(-delay*.72),rng.uniform(-.863,.83),.211)

def room_tone(a:float,b:float,pitch:float,level:float) -> None:
    t=clock(b-a)
    v=np.sin(pitch*t*tau)+.272*np.sin(pitch*t*1.993*tau)+.091*np.sin(pitch*t*3.012*tau)
    lay(fx,a,v*window(t,0,.219)*window(t,b-a,b-a-.239),level)

def drop(at:float,pan:float,amp:float,base:float) -> None:
    t=clock(.214)
    x=np.sin(tau*base*(t+.284*t*window(t,.01,.067)))+.48*noise(len(t),833,4187)*np.exp(-68*t)
    lay(fx,at,x*window(t,0,.003)*np.exp(-31*t),amp,pan)

def voice(k:int,at:float,gain:float,pan:float) -> None:
    v=np.frombuffer(check_output(['ffmpeg','-v','error','-i','public/audio/voice-'+str(k)+'.opus','-ar',str(rate),'-ac','1','-f','f32le','-']),'<f4')
    v=filtered(v,(151,4652))
    lay(fx,at,v,gain,pan)
    lay(fx,at+.049,v,.243*gain,-pan*.691)
    lay(fx,at+.128,v,.102*gain,pan*.751)

def ringtone(at: float) -> None:
    t=clock(.728)
    v=np.zeros_like(t)
    for k in range(16):
        j=t-(.04*k)
        v+=np.maximum(np.sign(j),0)*np.exp(-23*j)*(np.sin((1529+307*(k%2))*tau*j)+.312*np.sin(3560*tau*j))
    lay(fx,at,v*window(t,.716,.616),.013,-.421)

ambience=np.frombuffer(check_output(['ffmpeg','-v','error','-i','public/audio/city.opus','-ac','2','-ar',str(rate),'-f','f32le','-']),'<f4').reshape(-1,2)

for side in [-.81,.81]:
    stream(0,25.9,71,474,.0097,side,1.37)
    stream(0,25.2,276,2206,.0032,side)
    stream(24.67,32.87,84,493,.0193,side,1.13)
    stream(24.63,32.88,847,7954,.0134,side,.88)
    stream(45.44,49.31,843,7277,.0117,side,.67)
    stream(32.72,87.71,188,1984,.0042,side)
    stream(91.63,101.31,99,1675,.0136,side,.73)
    stream(103.84,113.78,62,407,.0262,side,1.09)
    stream(113.56,123.78,119,1667,.0064,side,1.21)
for a,b,src,gain,d in [
    (24.66,32.51,2.027,.69,.79),(31.39,35.157,18.733,.521,.431),
    (37.86,43.211,10.6,.434,.412),(45.47,50.332,28.817,.487,.517),
    (58.646,64.16,22.94,.317,.534),(69.87,76.45,17.41,.481,.674),
    (75.89,79.591,10.73,.618,.381),(78.993,82.04,23.96,.663,.541),
    (81.34,84.668,47.664,.567,.489),(83.47,89.126,60.414,.791,.792),
    (89.239,93.092,85.179,.759,.523),(92.224,97.437,90.019,.887,.568),
    (113.617,123.459,90.041,.371,1.86)]:
    field(a,b,src,gain,d)

for i in range(164):
    a=rng.uniform(25,32)
    drop(a,rng.uniform(-.873,.896),rng.uniform(.003,.018),rng.uniform(557,2663))
for i in range(43):
    drop(rng.uniform(34.85,37.87),rng.uniform(-.73,.5),rng.uniform(.008,.028),rng.uniform(298,1286))
for a in [11.11,11.91,12.41,13.191,14.54,14.711,15.683,17.116,18.54]:
    click(a,rng.uniform(129,209),.037,rng.uniform(-.81,.82),.46)
    click(a+.034,1110,.014,-.33,.291)
for k in range(10):
    t=27.338+k*.38
    stream(t,t+.12,57,717,.021,.5-k*.117,.024)
    stream(t+.018,t+.118,1674,6689,.013,-.34,.011)
for k in range(6):
    click(38.26+k*.313,391,.024,-.193)
for k in range(6):
    click(40.76+k*.297,1380,.029,.212)
    click(40.791+k*.297,1952,.017,.302)
for k,n in enumerate([69,76,81,84,81,76,69,69,73,76,85,81,76,73,69]):
    t=clock(.146)
    f=pitch(n)
    v=np.sin(f*t*tau)+.27*np.sin(f*t*3*tau)+.15*np.sin(f*t*5*tau)
    lay(fx,43.064+k*.141,v*window(t,0,.006)*np.exp(-19.1*t),.021,np.sin(k*.61)*.681)
for k in range(28):
    a=51.483+k*.081
    click(a,rng.uniform(563,678),.021,.18,.091)
    click(a+.029,178,.026,-.16,.093)
room_tone(51.5,53.79,96.2,.02)
for a in [54.154,55.788,56.07]:
    click(a,471,.029,.487)
    click(a+.075,353,.017,.411)
    stream(a+.044,a+.219,793,5402,.017,.32,.022)
room_tone(54.093,56.918,97.6,.009)
for i in range(5):click(57.247+i*.451,847,.012,.191)
for i in range(33):
    a=rng.uniform(59.342,63.85)
    click(a,rng.uniform(561,1162),rng.uniform(.016,.052),rng.uniform(-.7,.67),.132)
    click(a+.029,rng.uniform(1260,1612),.018,.453,.072)
for a in [64.286,65.72]:ringtone(a)
room_tone(64.07,67.63,65.4,.011)
for i in range(18):
    click(70.039+i*.091,rng.uniform(1252,2066),.016,.45)
stream(71.89,74.619,2123,8193,.0067,-.576)
for i in range(8):
    click(rng.uniform(73.87,76.295),rng.uniform(1276,2371),.023,rng.uniform(-.66,.47),.289)
for i in range(6):
    click(90.677+i*.232,173,.022,.012,.24)
for i in range(42):
    t=clock(.164)
    flap=noise(len(t),119,788)*window(t,0,.047)*window(t,.151,.072)
    lay(fx,95.068+.066*i+rng.uniform(-.052,.052),flap,.012*np.sin(i*np.pi/42),i*.042-.893)
room_tone(101.521,104.46,59,.006)
for at in [101.926,103.187,103.791]:drop(at,.496,.024,839)
for start in [104.41,104.665,104.913,105.226,105.973,106.517,107.11,107.877,108.21,108.929,109.423,110.225,111.01,111.698]:
    plume(start,rng.uniform(.717,1.852),rng.uniform(.042,.069),rng.uniform(-.417,.522))
for j in range(48):
    click(104.478+j*.074+rng.uniform(-.021,.021),124+rng.uniform(0,66),.021,.264,.14)
room_tone(104.299,108.934,79,.029)
for k in range(42):
    drop(rng.uniform(117.863,123.122),rng.uniform(-.912,.913),rng.uniform(.004,.016),rng.uniform(286,1745))
for at in [114.594,116.818,118.446,119.738,121.127,121.855]:
    for j in range(3):
        t=clock(.206)
        hz=rng.uniform(1431,2174)
        phase=hz*t+46*np.sin(t*7.318)-1513*t*t
        lay(fx,at+.211*j,np.sin(tau*phase)*window(t,0,.036)*window(t,.206,.063),.008,rng.uniform(-.74,.81))
for i,at,level,side in [(2,26.391,.182,.34),(6,37.994,.121,-.403),(4,73.85,.221,-.376),(8,60.178,.311,.312),(3,79.31,.148,.41)]:
    voice(i,at,level,side)
for a,w,amp,d in [(5.77,1.263,.059,-1),(7.32,.62,.034,1),(10,.492,.031,-1),(16,.637,.042,1),(21.02,.593,.039,1),(25.448,.914,.06,-1),(26.87,.661,.037,1),(31.56,.468,.027,-1),(34.95,.449,.022,1),(43.0,.253,.023,-1),(46.927,.649,.047,1),(48.922,.534,.029,-1),(54,.371,.022,-1),(59,.339,.022,1),(63.91,.427,.02,1),(75.936,.473,.026,-1),(77.797,.471,.034,-1),(79.58,.377,.041,1),(81.863,.831,.051,-1),(83.924,.416,.027,1),(86.636,.691,.024,-1),(88.399,.634,.048,1),(90.586,.557,.043,1),(92.173,.698,.06,-1),(97.751,.914,.041,1),(100.818,.661,.037,1),(104.397,.64,.053,-1),(108,.916,.048,-1),(114.523,1.64,.031,1)]:
    sweep(a,w,amp,d)

chords=[(38,45,53,64),(34,41,50,57),(36,43,52,62),(38,45,53,60),(31,38,53,58),(34,41,53,62),(36,43,55,64),(41,48,57,64)]
for at,idx,length,weight in [
    (0,0,8.615,.072),(4.626,1,6.732,.064),(9.221,2,6.096,.059),(12.187,0,6.693,.068),
    (16,4,5.472,.075),(19.128,5,5.746,.068),(22.327,2,5.271,.071),
    (25.174,0,7.53,.042),(30.652,1,6.571,.036),(34.683,2,5.237,.039),
    (38,0,6.164,.036),(42.522,5,4.671,.039),(45.558,7,7.72,.06),(49.377,2,6.837,.043),
    (54,1,5.761,.046),(57.939,0,6.17,.036),(61.752,4,6.921,.041),(65.689,1,5.047,.048),
    (68.559,5,5.268,.038),(71.862,2,6.371,.053),(75.991,0,6.982,.061),(80.066,4,6.097,.064),
    (83.417,1,6.241,.074),(86.918,2,6.249,.083),(90.612,7,7.411,.096),(94.72,2,5.687,.069),
    (97.5,0,4.111,.069),(104.362,4,8.642,.048),(109.478,1,6.781,.052),
    (113.467,2,6.922,.046),(116.264,7,6.934,.064),(119.838,0,4.16,.062)]:
    bowed(at,chords[idx],length,weight)
for a,n,amp in [(.084,50,.099),(5,62,.046),(7.752,69,.037),(16.01,62,.041),(21.017,57,.069),(25.49,62,.059),(31.653,74,.029),(38.024,57,.043),(45.582,65,.036),(51.521,69,.043),(54,62,.032),(59.131,57,.038),(64.041,50,.047),(67.5,62,.038),(75.987,69,.037),(84.027,57,.067),(88,55,.058),(92.461,65,.091),(97.376,60,.055),(101.416,50,.038),(111.471,53,.037),(114.012,60,.046),(118.103,69,.048),(120.111,62,.038)]:
    bronze(a,n,amp,rng.uniform(-.46,.46))
for start,scale,notes,volume in [
    (.09,1,[62,69,72,74,69,67,65,62],.082),
    (8.19,.87,[57,62,65,67,62,57,60,65],.073),
    (15.888,.86,[62,65,69,74,77,74,72,69],.094),
    (22.702,.59,[65,67,69,74,72],.068),
    (25.479,1.09,[69,65,62,60,57,62],.056),
    (31.644,.858,[62,69,74,77,69,67,65],.053),
    (37.994,.78,[67,65,62,57,60,62],.059),
    (45.54,.9,[65,69,72,74,72,69,65],.062),
    (51.536,.925,[60,62,65,64,57,53,50],.051),
    (58.964,.951,[55,58,62,65,62],.046),
    (64.107,1.1,[50,53,57,60,62,65,69],.049),
    (72,.64,[72,69,67,65,62,60],.057),
    (76.019,.842,[62,69,72,74,77,74,69,67,65],.069),
    (83.991,1.1,[57,62,65,67,69,72,74],.081),
    (91.831,.719,[77,79,81,84,81,77,74,72,69,67,65],.073),
    (101.569,1.3,[62,57],.041),
    (112.007,1.13,[50,57,62,65,69,72,74,77,69,62],.064)]:
    for j,n in enumerate(notes):
        at=start+j*scale+rng.uniform(-.014,.016)
        if j%3!=1:
            zith(at,n,volume*rng.uniform(.697,1.064),rng.uniform(-.46,.47),3.11,float(j%5==1))
        else:
            felt(at,n,volume*.832,rng.uniform(-.47,.38))
        if j%4==0:felt(at,n-12,volume*.581,.27)
for bar in [4,5,6,7,8,9,10,11,12,16,17,18,21,22,23,24,25,26,28,29,30,31,34,35,36,37,38,39,40,41,43,44,45,46,47,48,49,56,57,58]:
    harmony=chords[[0,5,2,0,4,5,6,7][bar%8]]
    for k,n in enumerate([0,2,1,3,2,1,2,3]):
        at=bar*2+k*.25+rng.uniform(-.011,.011)
        zith(at,harmony[n]+12,.021*rng.uniform(.61,1.07),np.sin(bar*4.1+k)*.52,1.59)
for at in [0,5,6.5,7.5,10,12,13,14,15.5,16,18,20,21,22,24,25.5,27.5,31.5,35,38,40.5,43,45.5,47,48.5,51.5,54,57,59,61,62,62.5,64,67.5,70,72,74,76,78,79.5,80,81,82,83,84,86,87,88,89,89.5,90,91,92.5,94,96,97.5,99,100,104.5,106,108,109,110,111,112,114,118]:
    drum(at+.013,.114 if at%2==0 else .084,rng.uniform(.91,1.22))
for t0,t1,v in [(8,25,.024),(30,45,.011),(52,68,.014),(70,83.5,.018),(84,91,.024)]:
    for step in range(int((t1-t0)*4)):
        if step%4==0 or rng.uniform()>.73:mallet(t0+step/4+.018,v*rng.uniform(.6,1.1),rng.uniform(-.81,.81),step%5==1)
field(92.974,99.172,123.847,.508,1.763)
t=clock(8.76)
s=t-3.739
f=1-.172*np.tanh(s/1.717)
for i in [-1,1]:
    positions=np.exp(-((s+.863*i)/2.116)**2)*window(t,0,.891)*window(t,8.729,6.422)
    whine=tau*np.cumsum(f*(229+2.34*i))/rate
    v=noise(len(t),34,142)+.356*noise(len(t),271,734)+.46*np.sin(whine)+.168*np.sin(whine*3.13)
    lay(fx,92.741,v*positions,.024,i*.898)
for start in [104.757,105.461,106.418,107.322]:
    t=clock(.743)
    hiss=noise(len(t),393,2516)
    pump=np.sin(tau*(111*t+132*t*t))+noise(len(t),234,531)*.46
    v=(.236*hiss+pump)*window(t,0,.233)*window(t,.719,.467)
    lay(fx,start,v,.026,.419)
t=clock(duration)
score=filtered(reverb(music)+fx,(29,17000))
score*=window(t,0,.149)[:,None]*window(t,123.982,121.96)[:,None]
out=np.tanh(score*1.817)*.92
write(root/'windows.wav',rate,np.asarray(out,np.float32))
run(['ffmpeg','-y','-loglevel','error','-i',str(root/'windows.wav'),'-c:a','libopus','-b:a','208k','r3/sound/windows.opus'],check=True)
run(['ffmpeg','-v','error','-y','-i','public/audio/city.opus','-ss','6.27','-t','32','-af','afade=in:st=0:d=1.5,afade=out:st=30.5:d=1.5','-c:a','libopus','-b:a','136k','r3/sound/streets.opus'],check=True)
print('Stereo PCM',len(out),'samples, peak',20*np.log10(abs(out).max()),'dB')
