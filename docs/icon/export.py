import sys,subprocess,os,re
sys.path.insert(0,'/tmp/ic')
from gen import I
from PIL import Image
def shot(svg,size,out,alpha=False):
    open('/tmp/ic/x.html','w').write(f'<style>body{{margin:0;background:transparent}}svg{{display:block}}</style>'+svg)
    subprocess.run(f'google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --default-background-color=00000000 --window-size={size},{size} --screenshot={out} file:///tmp/ic/x.html 2>/dev/null',shell=True,check=True)
    im=Image.open(out).convert('RGBA'); assert im.size==(size,size)
    return im if alpha else im.convert('RGB')
def svg(body,vb='0 0 1024 1024',s=1024): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}" viewBox="{vb}">{body}</svg>'
D='/mnt/project-files/quit-app/icon-v3/'; os.makedirs(D,exist_ok=True)
for k in 'ABCD':
    open(f'{D}icon-{k}.svg','w').write(svg(I[k]))
    m=shot(svg(I[k]),1024,'/tmp/ic/t.png'); m.save(f'/tmp/ic/m{k}.png')
    m.resize((600,600),Image.LANCZOS).save(f'{D}nodaam-logo-600-{k}.png')
def pack(k,out):
    m=Image.open(f'/tmp/ic/m{k}.png')
    for n,s in (('icon-512',512),('icon-192',192),('apple-touch-icon',180),('favicon-32',32)): m.resize((s,s),Image.LANCZOS).save(f'{out}/{n}.png')
    # maskable: 배경은 그대로 두고 그림만 80%
    b=I[k]; i=b.index('<rect width="1024" height="1024"'); j=b.index('/>',i)+2
    mk=b[:j]+'<g transform="translate(512 512) scale(.8) translate(-512 -512)">'+b[j:]+'</g>'
    shot(svg(mk),1024,'/tmp/ic/t.png').resize((512,512),Image.LANCZOS).save(f'{out}/maskable-512.png')
    # 알림 배지: 흰 실루엣
    im=shot(svg(b[:i]+b[j:],vb='60 60 904 904'),1024,'/tmp/ic/t.png',True).resize((72,72),Image.LANCZOS)
    w=Image.new('RGBA',(72,72),(255,255,255,0)); w.putalpha(im.getchannel('A')); w.save(f'{out}/badge-72.png')
pack(sys.argv[1],sys.argv[2])
