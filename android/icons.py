# ícones: sprites do jogo ampliados só por números inteiros
import json,base64,io,os
from PIL import Image
A=json.load(open('../src/assets.json'));S=lambda n:Image.open(io.BytesIO(base64.b64decode(A[n].split(',')[1]))).convert('RGBA')
box=S('caixa-animation 1-000.png');L=(0x8b,0xc8,0xfe,255)
def art(n):return box.resize((16*n,16*n),0)
for d,s in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items():
    p='res/mipmap-'+d;os.makedirs(p,exist_ok=True)
    def save(size,bg,k,name):
        im=Image.new('RGBA',(size,size),bg)
        if k:a=art(k);o=(size-a.width)//2;im.alpha_composite(a,(o,o))
        im.save(f'{p}/{name}.png',optimize=True)
    n=int(48*s);save(n,L,max(1,int(n*.8)//16),'icon')
    n=int(108*s);save(n,(0,0,0,0),max(1,int(n*.46)//16),'icon_fg');save(n,L,0,'icon_bg')
