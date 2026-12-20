from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from sys import argv
from PIL import Image, ImageChops

frames = Path('.cache/r2/titles')
count = int(argv[1])
files = [frames / f'element-{i:04d}.png' for i in range(count)]

def fingerprint(i: int) -> bytes:
    return sha256(files[i].read_bytes()).digest()

def validate(i: int) -> bool:
    with Image.open(files[i]) as im:
        if im.size != (1920,1080) or im.mode not in ('RGB','RGBA'):
            return False
        frame = im.convert('RGBA')
        lo,hi = frame.getchannel('A').crop((0,390,1920,963)).getextrema()
        expected = max(0,round(255*(i-count+33)/32))
        if hi-lo>1 or abs(lo-expected)>1:
            return False
        if i>=count-38:
            return True
        difference = ImageChops.difference(frame.crop((0,0,700,120)),mark)
        if difference.getchannel('A').getextrema()[1]>3:
            return False
        return frame.getchannel('A').crop((310,985,1610,1079)).getextrema()[1]>192

with Image.open(files[60]) as first:
    mark = first.convert('RGBA').crop((0,0,700,120))
with ThreadPoolExecutor(4) as pool:
    digest = list(pool.map(fingerprint,range(count)))
    unique = {key:i for i,key in enumerate(digest)}
    valid = dict(zip(unique,pool.map(validate,unique.values()),strict=True))
    print(','.join(str(i) for i,key in enumerate(digest) if not valid[key]))
