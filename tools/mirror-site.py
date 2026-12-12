import re,os,urllib.request,urllib.parse,json
BASE='https://karim-apps-store.pages.dev'
OUT='/downloads/mirror'
pat=re.compile(r"""['"]([A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|webp|svg|mp3|ogg|wav|json|woff2?|ttf|otf|js|css|webmanifest|txt))['"]""")
added=[]
def rel_of(u):
    return urllib.parse.unquote(urllib.parse.urlsplit(u).path).lstrip('/') or 'index.html'
def exists(u):
    d=os.path.join(OUT,rel_of(u))
    return os.path.exists(d) and os.path.getsize(d)>0
def get(u):
    req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 archive'})
    with urllib.request.urlopen(req,timeout=60) as r: return r.read(), r.headers.get('Content-Type','')
def candidates_from(path):
    txt=open(path,encoding='utf-8',errors='replace').read()
    parts=os.path.relpath(path,OUT).split('/')[:-1]
    base=BASE+('/'+'/'.join(parts) if parts else '')+'/'
    out=[]
    for m in pat.findall(txt):
        if m.startswith(('http','//')): continue
        u=urllib.parse.urljoin(base,m)
        if u.startswith(BASE): out.append(u)
    return out
queue=[]
for root,d,fs in os.walk(OUT):
    for f in fs:
        if f.endswith(('.js','.css','.html')) or f=='play':
            queue.append(os.path.join(root,f))
seen=set()
while queue:
    p=queue.pop()
    for u in candidates_from(p):
        if u in seen: continue
        seen.add(u)
        if exists(u): continue
        try: data,ct=get(u)
        except Exception as e:
            print('ERR',u,e); continue
        r=rel_of(u); d=os.path.join(OUT,r)
        os.makedirs(os.path.dirname(d),exist_ok=True)
        open(d,'wb').write(data)
        added.append((r,len(data),ct))
        if r.endswith(('.js','.css','.html')): queue.append(d)
print('added',len(added))
for a in added: print(a)
