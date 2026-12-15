import os,re,json,html,shutil,sys
OUT=sys.argv[1]; NPM='/tmp/work/npm/node_modules'
os.makedirs(f'{OUT}/samples/fonts',exist_ok=True)
FONTS={'Poppins':('poppins',[400,600,700]),'Playfair Display':('playfair-display',[600,700]),'Space Grotesk':('space-grotesk',[500,700]),
 'DM Serif Display':('dm-serif-display',[400]),'Inter':('inter',[400,600]),'Fraunces':('fraunces',[600,700]),'Manrope':('manrope',[400,700,800])}
def face(fam):
    slug,ws=FONTS[fam];o=''
    for w in ws:
        f=f'{slug}-latin-{w}-normal.woff2';shutil.copy(f'{NPM}/@fontsource/{slug}/files/{f}',f'{OUT}/samples/fonts/{f}')
        o+=f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:swap;src:url(fonts/{f}) format("woff2")}}'
    return o
def ic(n,sw=1.6):
    s=open(f'{NPM}/lucide-static/icons/{n}.svg').read()
    s=re.sub(r'<!--.*?-->','',s,flags=re.S);s=re.sub(r'\s+',' ',s)
    s=re.sub(r'<svg[^>]*>',f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',s)
    return s.strip()
E=html.escape
CSS='''*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth}body{font:400 16px/1.6 var(--fb),system-ui,sans-serif;color:var(--ink);background:var(--bg)}
a{color:inherit;text-decoration:none}h1,h2,h3{font-family:var(--fh),Georgia,serif;font-weight:var(--hw);line-height:1.1;letter-spacing:var(--ls)}
.w{max-width:1160px;margin:0 auto;padding:0 28px}
.demo{background:#0b1433;color:#fff;font:600 13.5px/1.4 system-ui,sans-serif;padding:9px 16px;display:flex;gap:10px 18px;justify-content:center;align-items:center;flex-wrap:wrap;text-align:center}
.demo a{background:#f7e463;color:#0b1433;padding:5px 14px;border-radius:999px;font-weight:700;white-space:nowrap}
.shot .demo{display:none}
nav{position:relative;z-index:2}nav .w{display:flex;align-items:center;gap:28px;height:76px}
.logo{font:var(--hw) 24px var(--fh);letter-spacing:var(--ls);display:flex;align-items:center;gap:9px}.logo i{width:30px;height:30px;border-radius:var(--r2);background:var(--ac);display:grid;place-items:center;color:var(--on)}.logo i svg{width:18px;height:18px}
nav ul{display:flex;gap:26px;list-style:none;padding:0;margin-left:auto;font-weight:600;font-size:15px}
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--ac);color:var(--on);font-weight:700;font-size:15.5px;padding:14px 26px;border-radius:var(--rb);border:2px solid var(--ac);white-space:nowrap}
.btn.o{background:transparent;color:inherit;border-color:currentColor}.btn svg{width:18px;height:18px}
nav .btn{padding:10px 20px;font-size:14.5px}
.kick{display:inline-block;font:700 13px/1 var(--fb);letter-spacing:.14em;text-transform:uppercase;color:var(--ac2);margin-bottom:18px}
.hero h1{font-size:clamp(38px,5.6vw,72px)}.hero p{font-size:18.5px;margin:22px 0 30px;max-width:520px;opacity:.82}
.acts{display:flex;gap:12px;flex-wrap:wrap}
.h-split .w{display:grid;grid-template-columns:1.05fr .95fr;gap:48px;align-items:center;padding-top:44px;padding-bottom:80px}
.h-center{text-align:center;padding:64px 0 0}.h-center p{margin-left:auto;margin-right:auto}.h-center .acts{justify-content:center}.h-center .vis{margin:54px auto 0;max-width:980px}
.h-dark{background:var(--dk);color:var(--dki)}.h-dark .hero .w{padding-bottom:96px}.h-dark .btn.o{color:var(--dki)}.h-dark .kick{color:var(--ac)}
.h-full{background:linear-gradient(135deg,var(--ac),var(--ac2));color:var(--on)}.h-full .kick{color:inherit;opacity:.85}.h-full .btn{background:var(--on);color:var(--ac);border-color:var(--on)}.h-full .btn.o{background:transparent;color:var(--on)}.h-full .logo i{background:var(--on);color:var(--ac)}.h-full nav .btn{background:var(--on);color:var(--ac)}
.vis{position:relative;aspect-ratio:1/.86}
.vis .big{position:absolute;inset:0 0 8% 10%;border-radius:var(--r);background:linear-gradient(150deg,var(--t1),var(--t2));display:grid;place-items:center;color:var(--tc);overflow:hidden}
.vis .big svg{width:46%;height:46%;stroke-width:1.1}.vis .big::after{content:"";position:absolute;width:70%;aspect-ratio:1;border-radius:50%;border:2px dashed currentColor;opacity:.25}
.vis .c1,.vis .c2{position:absolute;background:var(--card);color:var(--ink);border-radius:var(--r2);padding:16px 18px;box-shadow:0 18px 40px rgba(0,0,0,.16);display:flex;gap:12px;align-items:center;font-weight:700;font-size:15px;line-height:1.3;text-align:left}
.vis .c1{left:0;bottom:0}.vis .c2{right:-10px;top:12%}.vis small{display:block;font-weight:400;opacity:.65;font-size:13px}
.vis .c1 i,.vis .c2 i{width:42px;height:42px;border-radius:50%;background:var(--soft);color:var(--ac);display:grid;place-items:center;flex:none}.vis i svg{width:22px;height:22px}
.h-center .vis{aspect-ratio:auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.h-center .vis .t{aspect-ratio:1/1.15;border-radius:var(--r) var(--r) 0 0;display:grid;place-items:center;color:var(--tc);background:linear-gradient(160deg,var(--t1),var(--t2))}.h-center .vis .t:nth-child(even){background:linear-gradient(160deg,var(--t2),var(--t3));margin-top:36px}.h-center .vis .t svg{width:44%;height:44%;stroke-width:1.1}
.strip{background:var(--soft)}.strip .w{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding-top:26px;padding-bottom:26px}
.strip div{display:flex;gap:12px;align-items:center;font-weight:700;font-size:15px;line-height:1.3}.strip svg{width:26px;height:26px;color:var(--ac);flex:none}
.sec{padding:88px 0}.sec h2{font-size:clamp(30px,3.6vw,46px);max-width:640px}.sec .lead{margin-top:14px;max-width:560px;opacity:.78;font-size:17.5px}
.head{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:44px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.cd{background:var(--card);border-radius:var(--r);overflow:hidden;border:1px solid var(--line);display:flex;flex-direction:column}
.cd .art{aspect-ratio:1/.72;display:grid;place-items:center;color:var(--tc);background:linear-gradient(150deg,var(--t1),var(--t2))}.cd:nth-child(3n+2) .art{background:linear-gradient(150deg,var(--t2),var(--t3))}.cd:nth-child(3n) .art{background:linear-gradient(150deg,var(--t3),var(--t1))}
.cd .art svg{width:34%;height:auto;stroke-width:1.2}.cd .bd{padding:20px 22px 22px;display:flex;flex-direction:column;gap:6px;flex:1}
.cd h3{font-size:21px}.cd p{font-size:15px;opacity:.75}.cd .ft{margin-top:auto;padding-top:12px;display:flex;justify-content:space-between;align-items:center;font-weight:700}.cd .ft span:last-child{color:var(--ac);font-size:14.5px}
.g-out .cd{background:transparent;border:1.5px solid var(--line);padding:28px}.g-out .cd .art{aspect-ratio:auto;width:62px;height:62px;border-radius:var(--r2);background:var(--ac);color:var(--on)}.g-out .cd .art svg{width:30px}.g-out .cd .bd{padding:18px 0 0}
.g-list{grid-template-columns:repeat(2,1fr);gap:0 56px}.g-list .cd{flex-direction:row;border:0;border-bottom:1px dashed var(--line);border-radius:0;background:transparent;align-items:center;gap:18px;padding:20px 0}.g-list .cd .art{width:74px;height:74px;aspect-ratio:auto;border-radius:50%;flex:none}.g-list .cd .art svg{width:32px}.g-list .cd .bd{padding:0}.g-list .cd .ft{position:static;padding:0;margin:0}.g-list .cd .bd{display:grid;grid-template-columns:1fr auto;gap:2px 16px}.g-list .cd p{grid-column:1}.g-list .cd .ft{grid-column:2;grid-row:1 / span 2}.g-list .cd .ft span:last-child{display:none}.g-list .cd .ft span{font:var(--hw) 22px var(--fh);color:var(--ac)}
.split{background:var(--soft)}.split .w{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center}
.split .pic{aspect-ratio:1/.9;border-radius:var(--r);background:linear-gradient(150deg,var(--ac),var(--ac2));color:var(--on);display:grid;place-items:center;position:relative}.split .pic svg{width:40%;height:40%;stroke-width:1}
.split .pic b{position:absolute;right:-18px;bottom:28px;background:var(--card);color:var(--ink);padding:16px 20px;border-radius:var(--r2);box-shadow:0 18px 40px rgba(0,0,0,.14);font:var(--hw) 30px/1 var(--fh)}.split .pic b small{display:block;font:600 13px var(--fb);opacity:.65;margin-top:6px}
.split ul{list-style:none;padding:0;margin:26px 0 30px;display:grid;gap:14px}.split li{display:flex;gap:12px;font-weight:600}.split li svg{width:22px;height:22px;color:var(--ac);flex:none;margin-top:2px}
.band{background:var(--dk);color:var(--dki);text-align:center}.band h2{margin:0 auto}.band .lead{margin-left:auto;margin-right:auto}.band .acts{justify-content:center;margin-top:30px}.band .btn.o{color:var(--dki)}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;counter-reset:s}.steps div{counter-increment:s;border-top:3px solid var(--ac);padding-top:20px}.steps div::before{content:"0" counter(s);font:var(--hw) 40px/1 var(--fh);color:var(--ac);display:block;margin-bottom:12px}.steps h3{font-size:21px;margin-bottom:6px}.steps p{opacity:.75;font-size:15.5px}
footer{padding:54px 0 30px;font-size:15px}footer .w{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:32px}footer h4{font:700 14px var(--fb);letter-spacing:.1em;text-transform:uppercase;margin-bottom:12px;opacity:.6}footer p,footer li{opacity:.75}footer ul{list-style:none;padding:0;display:grid;gap:6px}
footer .cp{grid-column:1/-1;border-top:1px solid var(--line);padding-top:20px;font-size:13.5px;opacity:.6}
@media(max-width:860px){nav ul{display:none}nav .btn{margin-left:auto}.h-split .w,.split .w{grid-template-columns:1fr;gap:36px}.grid,.steps{grid-template-columns:1fr 1fr}.strip .w{grid-template-columns:1fr 1fr}.h-center .vis{grid-template-columns:repeat(2,minmax(0,1fr))}.h-center .vis .t:nth-child(n+3){display:none}footer .w{grid-template-columns:1fr 1fr}.sec{padding:60px 0}.split .pic b{right:12px}.vis .c2{right:0}}
@media(max-width:560px){.w{padding:0 18px}.grid,.steps,.g-list{grid-template-columns:1fr}.hero p{font-size:17px}.btn{padding:13px 20px}.logo{font-size:21px}.cd .art{aspect-ratio:1/.6}}
'''
def page(s):
    t=s['t'];v=';'.join(f'--{k}:{x}' for k,x in t.items())
    fonts=face(t['fh'].strip('"'))+face(t['fb'].strip('"'))
    nav=f'''<nav><div class="w"><a class="logo" href="#top"><i>{ic(s['logo'],2)}</i>{E(s['name'])}</a><ul>{''.join(f'<li><a href="#s{i%3+1}">{E(x)}</a></li>' for i,x in enumerate(s['nav']))}</ul><a class="btn" href="#cta">{E(s['navcta'])}</a></div></nav>'''
    h=s['hero'];acts=f'''<div class="acts"><a class="btn" href="#cta">{E(s['cta'])} {ic('arrow-right',2)}</a><a class="btn o" href="#s1">{E(s['cta2'])}</a></div>'''
    txt=f'''<span class="kick">{E(s['kick'])}</span><h1>{s['h1']}</h1><p>{E(s['sub'])}</p>{acts}'''
    if h=='center': hero=f'''<header class="hero h-center"><div class="w">{txt}<div class="vis">{''.join(f'<div class="t">{ic(x)}</div>' for x in s['tiles'])}</div></div></header>'''
    else:
        c1,c2=s['chips'];vis=f'''<div class="vis"><div class="big">{ic(s['art'])}</div><div class="c1"><i>{ic(c1[0],2)}</i><span>{E(c1[1])}<small>{E(c1[2])}</small></span></div><div class="c2"><i>{ic(c2[0],2)}</i><span>{E(c2[1])}<small>{E(c2[2])}</small></span></div></div>'''
        hero=f'''<header class="hero h-split"><div class="w"><div>{txt}</div>{vis}</div></header>'''
    top=nav+hero
    if h in('dark','full'): top=f'<div class="h-{h}">{top}</div>'
    strip=f'''<div class="strip"><div class="w">{''.join(f'<div>{ic(a,1.8)}<span>{E(b)}</span></div>' for a,b in s['strip'])}</div></div>'''
    cards=''.join(f'''<article class="cd"><div class="art">{ic(a)}</div><div class="bd"><h3>{E(b)}</h3><p>{E(c)}</p><div class="ft"><span>{E(d)}</span><span>{E(s['cardcta'])} →</span></div></div></article>''' for a,b,c,d in s['cards'])
    g=f'''<section class="sec" id="s1"><div class="w"><div class="head"><div><span class="kick">{E(s['gk'])}</span><h2>{E(s['gh'])}</h2></div><a class="btn o" href="#cta">{E(s['gall'])}</a></div><div class="grid {s.get('grid','')}">{cards}</div></div></section>'''
    a=s['about'];ab=f'''<section class="sec split" id="s2"><div class="w"><div class="pic">{ic(a['art'])}<b>{E(a['big'])}<small>{E(a['small'])}</small></b></div><div><span class="kick">{E(a['k'])}</span><h2>{E(a['h'])}</h2><p class="lead">{E(a['p'])}</p><ul>{''.join(f'<li>{ic("circle-check",2)}{E(x)}</li>' for x in a['li'])}</ul><a class="btn" href="#cta">{E(a['cta'])}</a></div></div></section>'''
    st=f'''<section class="sec" id="s3"><div class="w"><div class="head"><div><span class="kick">{E(s['sk'])}</span><h2>{E(s['sh'])}</h2></div></div><div class="steps">{''.join(f'<div><h3>{E(x)}</h3><p>{E(y)}</p></div>' for x,y in s['steps'])}</div></div></section>'''
    b=s['band'];bd=f'''<section class="sec band" id="cta"><div class="w"><h2>{E(b[0])}</h2><p class="lead">{E(b[1])}</p><div class="acts"><a class="btn" href="#top">{E(b[2])}</a><a class="btn o" href="#top">{E(b[3])}</a></div></div></section>'''
    f=s['foot'];ft=f'''<footer><div class="w"><div><a class="logo" href="#top"><i>{ic(s['logo'],2)}</i>{E(s['name'])}</a><p style="margin-top:12px;max-width:300px">{E(f[0])}</p></div>{''.join(f'<div><h4>{E(hh)}</h4><ul>{"".join(f"<li>{E(x)}</li>" for x in xs)}</ul></div>' for hh,xs in f[1])}<p class="cp">Sample design by Compugenius Digital. {E(s['name'])} is a made-up business used to show a website layout.</p></div></footer>'''
    order=[strip,g,ab,st] if s.get('order')!='b' else [g,strip,st,ab]
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>{E(s['name'])}: sample {E(s['kind'])} design | Compugenius Digital</title><style>{fonts}:root{{{v}}}{CSS}</style></head><body id="top"><script>if(/[?&]shot/.test(location.search)||window.top!==window)document.documentElement.className="shot"</script><div class="demo"><span>Sample design by Compugenius Digital. The business name and details are made up.</span><a href="../services.html#s{s['svc']}" target="_top">Get a website like this</a></div>{top}{''.join(order)}{bd}{ft}</body></html>'''
def T(fh,fb,hw,ls,bg,ink,ac,ac2,on,soft,card,line,dk,dki,t1,t2,t3,tc,r,r2,rb):
    return dict(fh=f'"{fh}"',fb=f'"{fb}"',hw=hw,ls=ls,bg=bg,ink=ink,ac=ac,ac2=ac2,on=on,soft=soft,card=card,line=line,dk=dk,dki=dki,t1=t1,t2=t2,t3=t3,tc=tc,r=r,r2=r2,rb=rb)
exec(open(os.path.join(os.path.dirname(__file__),'data.py')).read())
meta=[]
for s in S:
    open(f"{OUT}/samples/{s['slug']}.html",'w',encoding='utf-8').write(page(s))
    meta.append({k:s[k] for k in('slug','name','cat','kind','desc','svc')})
json.dump(meta,open('/tmp/work/gen/meta.json','w'))
print(len(S),'pages')
