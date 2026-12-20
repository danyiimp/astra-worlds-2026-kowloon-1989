from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps

fonts=Path('/System/Library/Fonts/Supplemental')
destination=Path('output')
source=Path('screenshots_r3')
destination.mkdir(exist_ok=True)
W,H=2200,2035
cream='#f8e9d1'
gold='#d4a674'
board=Image.new('RGB',(W,H),'#081617')
ink=ImageDraw.Draw(board)
typeface=ImageFont.truetype(str(fonts/'Georgia.ttf'),58)
small=ImageFont.truetype(str(fonts/'Georgia Italic.ttf'),25)
stamp=ImageFont.truetype(str(fonts/'Songti.ttc'),40)
mono=ImageFont.truetype(str(fonts/'Arial.ttf'),19)
serif=ImageFont.truetype(str(fonts/'Georgia.ttf'),26)
ink.rounded_rectangle((70,53,159,142),radius=3,fill='#a13724',outline='#e1b381',width=2)
for i,ch in enumerate('城九寨龍'):
    ink.text((95+(i%2)*39,74+(i//2)*39),ch,font=stamp,anchor='mm',fill=cream)
ink.text((188,62),'Kowloon Walled City',font=typeface,anchor='lt',fill=cream)
ink.text((191,130),'A city of windows',font=small,anchor='lm',fill=gold)
ink.text((2130,79),'H O N G   K O N G    /    1 9 5 0  –  1 9 9 5',font=mono,anchor='rm',fill=gold)
ink.text((2130,122),'An artistic reconstruction',font=small,anchor='rm',fill=cream)
ink.line((70,176,2130,176),fill='#4f564a',width=2)

def view(i:int,x:int,y:int,width:int,height:int,label:str,time:str)->None:
    name=next(source.glob(f'{i:02d}_*.png'))
    with Image.open(name) as photo:
        frame=ImageOps.fit(photo,(width,height),method=Image.Resampling.LANCZOS)
        board.paste(frame,(x,y))
    ink.text((x+1,y+height+26),time,font=mono,fill=gold,anchor='lm')
    ink.text((x+94,y+height+26),label,font=serif,fill=cream,anchor='lm')

view(1,70,202,1020,574,'The Walled City','00:01')
view(6,1110,202,1020,574,'Lantern market','00:29')
details=[(7,'Lantern maker','00:33'),(8,'Goldfish shop','00:37'),(12,'Supper','00:51'),(13,'Darkroom','00:56'),
    (14,'Mahjong room','01:01'),(15,'Back office','01:06'),(18,'Roof stair','01:30'),(19,'Kai Tak approach','01:36'),
    (20,'Nightfall','01:40'),(21,'After the move','01:44'),(22,'Demolition','01:46'),(26,'The new park','02:00')]
for j,(i,title,time) in enumerate(details):
    view(i,70+j%4*520,858+j//4*369,500,282,title,time)
ink.line((70,1962,2130,1962),fill='#4f564a',width=1)
ink.text((70,1993),'九龍城寨',font=ImageFont.truetype(str(fonts/'Songti.ttc'),24),anchor='lm',fill=gold)
ink.text((2130,1993),'02:04     /     1920 × 1080     /     60 FPS',font=mono,anchor='rm',fill=gold)
board.save(destination/'kowloon_r3.jpg',quality=94,subsampling=0)
