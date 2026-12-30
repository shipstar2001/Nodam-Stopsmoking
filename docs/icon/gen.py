import subprocess,os
def leaf(cx,cy,L,W,rot,attrs,r=26):
    # 뾰족한 끝을 둥글린 잎. (cx,cy)=밑동, 위로 길이 L
    h=W/2
    d=f"M0 0C{-h*1.25} {-L*.22} {-h*1.2} {-L*.72} 0 {-L}C{h*1.2} {-L*.72} {h*1.25} {-L*.22} 0 0Z"
    return f'<path d="{d}" transform="translate({cx} {cy}) rotate({rot})" stroke-width="{r*2}" stroke-linejoin="round" {attrs}/>'
def bg(id,a,b): return f'<linearGradient id="{id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
R='<rect width="1024" height="1024" fill="url(#%s)"/>'
I={}
# 1 폐 모양의 두 잎
lung="M560 470C560 350 610 300 672 318C770 348 850 520 856 676C860 770 800 800 724 782C640 762 560 740 560 640Z"
I['lung']=f'''<defs>{bg('a1','#2fd98f','#05965c')}{bg('a2','#ffffff','#d3fbe6')}</defs>{R%'a1'}
<g fill="url(#a2)"><path d="{lung}"/><path d="{lung}" transform="translate(1024 0) scale(-1 1)"/></g>
<path d="M512 196V420" stroke="#fff" stroke-width="60" stroke-linecap="round"/>'''
# 2 체크 잎
I['check']=f'''<defs>{bg('b1','#2fd98f','#05965c')}{bg('b2','#ffffff','#e6fff2')}</defs>{R%'b1'}
<g style="mix-blend-mode:normal">{leaf(446,790,330,190,-47,'fill="#0a5b3c" stroke="#0a5b3c" opacity=".55"')}
{leaf(446,790,640,290,38,'fill="url(#b2)" stroke="url(#b2)"')}</g>'''
# 3 잎 캐릭터
I['char']=f'''<defs>{bg('c1','#d9ff66','#a6ee3a')}{bg('c2','#17b877','#067a4c')}</defs>{R%'c1'}
{leaf(512,880,720,620,0,'fill="url(#c2)" stroke="url(#c2)"',40)}
<g fill="#fff"><ellipse cx="410" cy="570" rx="62" ry="74"/><ellipse cx="614" cy="570" rx="62" ry="74"/></g>
<g fill="#08261a"><circle cx="424" cy="584" r="38"/><circle cx="600" cy="584" r="38"/></g>
<path d="M462 700Q512 746 562 700" stroke="#08261a" stroke-width="28" stroke-linecap="round" fill="none"/>'''
# 4 담배에서 난 새싹
I['sprout']=f'''<defs>{bg('d1','#1fc684','#04774a')}<clipPath id="dc"><rect x="412" y="470" width="200" height="620" rx="46"/></clipPath></defs>{R%'d1'}
{leaf(512,500,300,220,-56,'fill="#b9f7d6" stroke="#b9f7d6"')}{leaf(512,500,380,270,42,'fill="#d6ff5c" stroke="#d6ff5c"')}
<g clip-path="url(#dc)"><rect x="412" y="470" width="200" height="620" fill="#fff"/><rect x="412" y="790" width="200" height="300" fill="#ffa63d"/></g>'''
# 5 겹친 유리 잎
I['glass']=f'''<defs>{bg('e1','#0fae6e','#045a3a')}{bg('e2','#eafff4','#8ff0c1')}{bg('e3','#e2ff7a','#6fe39a')}</defs>{R%'e1'}
<g opacity=".95">{leaf(512,850,560,330,-30,'fill="url(#e2)" stroke="url(#e2)"')}</g>
<g opacity=".82">{leaf(512,850,640,370,26,'fill="url(#e3)" stroke="url(#e3)"')}</g>'''
def rad(id,cx,cy,r,a,b): return f'<radialGradient id="{id}" cx="{cx}" cy="{cy}" r="{r}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></radialGradient>'
I={k:I[k] for k in []}
# A 체크 모양 새잎
def chk(p,bgA,bgB,l1,l2,s1,s2,ov):
    big=leaf(430,800,640,250,40,f'fill="url(#{p}2)" stroke="url(#{p}2)"',30)
    sm=leaf(430,800,360,220,-44,f'fill="url(#{p}3)" stroke="url(#{p}3)"',30)
    clip=leaf(430,800,360,220,-44,'fill="#fff" stroke="#fff"',30)
    return f'''<defs>{bg(p+'1',bgA,bgB)}{bg(p+'2',l1,l2)}{bg(p+'3',s1,s2)}<mask id="{p}m">{clip}</mask></defs>{R%(p+'1')}
<g transform="translate(-22 -10)">{sm}{big}<g mask="url(#{p}m)">{leaf(430,800,640,250,40,f'fill="{ov}" stroke="{ov}"',30)}</g></g>'''
I['A']=chk('a','#22cf86','#04925a','#ffffff','#ddfbea','#c9ff70','#8df0a0','#5fdc98')
I['A2']=chk('g','#0b6b48','#04382a','#d9ff6b','#7deb8f','#5fe3a8','#2fc389','#1fa56f')
# B 겹친 유리 잎 세 장
def g3(p):
    a=leaf(512,860,560,300,-44,f'fill="url(#{p}2)" stroke="url(#{p}2)" opacity=".78"',30)
    c=leaf(512,860,560,300,44,f'fill="url(#{p}2)" stroke="url(#{p}2)" opacity=".78"',30)
    m=leaf(512,860,690,330,0,f'fill="url(#{p}3)" stroke="url(#{p}3)" opacity=".86"',30)
    return f'''<defs>{bg(p+'1','#1ccb82','#04804f')}{bg(p+'2','#b6ffd9','#3fe09a')}{bg(p+'3','#ffffff','#c8ffdf')}</defs>{R%(p+'1')}{a}{c}{m}'''
I['B']=g3('b')
# C 새싹 캐릭터
I['C']=f'''<defs>{bg('c1','#25cf88','#05945c')}{bg('c2','#ffffff','#e2f8ec')}{bg('c3','#dcff72','#a4ec4a')}</defs>{R%'c1'}
{leaf(512,470,250,190,-58,'fill="url(#c3)" stroke="url(#c3)"',26)}{leaf(512,470,320,230,44,'fill="url(#c3)" stroke="url(#c3)"',26)}
<path d="M112 1100V850C112 620 290 452 512 452S912 620 912 850V1100Z" fill="url(#c2)"/>
<g fill="#0b2e21"><rect x="356" y="668" width="76" height="132" rx="38"/><rect x="592" y="668" width="76" height="132" rx="38"/></g>'''
# D 담배에서 난 새싹
I['D']=f'''<defs>{bg('d1','#22cf86','#04925a')}{bg('d3','#dcff72','#a0ea4c')}{bg('d4','#d2ffe6','#8ef0bd')}<clipPath id="dc"><rect x="382" y="500" width="260" height="1000" rx="56"/></clipPath></defs>{R%'d1'}
{leaf(512,560,340,250,-56,'fill="url(#d4)" stroke="url(#d4)"',30)}{leaf(512,560,440,310,42,'fill="url(#d3)" stroke="url(#d3)"',30)}
<g clip-path="url(#dc)"><rect x="382" y="500" width="260" height="1000" fill="#fff"/><rect x="382" y="800" width="260" height="700" fill="#ff9d3b"/></g>'''
I.pop('A2');I.pop('B')
A=chk('a','#22cf86','#04925a','#ffffff','#ddfbea','#c9ff70','#8df0a0','#5fdc98').replace('translate(-22 -10)','translate(-6 -34)')
B=chk('b','#0b6b48','#04382a','#d9ff6b','#7deb8f','#5fe3a8','#2fc389','#1fa56f').replace('translate(-22 -10)','translate(-6 -34)')
C=f'''<defs>{bg('c1','#25cf88','#05945c')}{bg('c2','#ffffff','#e2f8ec')}{bg('c3','#dcff72','#a4ec4a')}</defs>{R%'c1'}
{leaf(512,440,240,180,-58,'fill="url(#c3)" stroke="url(#c3)"',26)}{leaf(512,440,310,220,44,'fill="url(#c3)" stroke="url(#c3)"',26)}
<path d="M172 1100V770C172 570 320 420 512 420S852 570 852 770V1100Z" fill="url(#c2)"/>
<g fill="#0b2e21"><rect x="368" y="628" width="80" height="140" rx="40"/><rect x="576" y="628" width="80" height="140" rx="40"/></g>'''
I={'A':A,'B':B,'C':C,'D':I['D']}
I['C']=f'''<defs>{bg('c1','#25cf88','#05945c')}{bg('c2','#ffffff','#dcf6e8')}{bg('c3','#dcff72','#a4ec4a')}</defs>{R%'c1'}
{leaf(512,440,240,185,-58,'fill="url(#c3)" stroke="url(#c3)"',28)}{leaf(512,440,310,225,44,'fill="url(#c3)" stroke="url(#c3)"',28)}
<path d="M512 390C730 390 862 530 862 676C862 826 740 890 512 890S162 826 162 676C162 530 294 390 512 390Z" fill="url(#c2)"/>
<g fill="#0b2e21"><rect x="352" y="574" width="80" height="142" rx="40"/><rect x="592" y="574" width="80" height="142" rx="40"/></g>'''
# D 다크 모드용: 바탕만 짙은 초록, 흰색과 주황은 눈부시지 않게 조금 낮춤
I['D-dark']=I['D'].replace('#22cf86','#0f6a48').replace('#04925a','#063b29').replace('fill="#fff"','fill="#f1f7f3"').replace('#ff9d3b','#f7943a').replace('"d1"','"dd1"').replace('#d1)','#dd1)').replace('"dc"','"ddc"').replace('#dc)','#ddc)')
