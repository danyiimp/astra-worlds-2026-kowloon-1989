from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from sys import argv
from PIL import Image

count = int(argv[1])
directory = Path('.cache/r3/titles')
paths = [directory / f'element-{i:04d}.png' for i in range(count)]

def fingerprint(i: int) -> bytes:
    return sha256(paths[i].read_bytes()).digest()

def possible(i: int) -> bool:
    with Image.open(paths[i]) as image:
        if image.size != (1920,1080) or image.mode not in ('RGB','RGBA'):
            return False
        frame = image.convert('RGBA')
        if image.mode!='RGBA':
            frame.save(paths[i])
        alpha = frame.getchannel('A')
        expected = max(0,round(255*(i-count+49)/48))
        lo,hi = alpha.crop((0,410,1920,1079)).getextrema() if i<7126 else alpha.crop((1450,0,1920,1080)).getextrema()
        if hi-lo>1 or abs(hi-expected)>1:
            return False
        if i<7126 and alpha.crop((0,406,1920,1080)).getextrema()[1]!=0:
            return False
        if 62<i<227 and alpha.crop((76,68,168,162)).getextrema()[1]<230:
            return False
        return True

with ThreadPoolExecutor(5) as pool:
    hashes=list(pool.map(fingerprint,range(count)))
    indices={k:i for i,k in enumerate(hashes)}
    passed=dict(zip(indices,pool.map(possible,indices.values()),strict=True))
    print(','.join(str(i) for i,k in enumerate(hashes) if not passed[k]))
