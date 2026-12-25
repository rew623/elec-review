#!/usr/bin/env python3
"""표준품셈 PDF → 앱 자료. 해마다 새 품셈이 나오면 PDF만 바꿔 다시 돌린다.
  python3 tools/pum-pdf.py 읽기 통신.pdf /tmp/t.json --book pumt      # 절·문장·표로 풀기(몇 분). 차례 쪽이 없는 PDF(전기)는 --toc 절목록.json
  python3 tools/pum-pdf.py 묶기 pum3-data.js PUM3_B64 /tmp/t.json /tmp/f.json   # 앱 자료 파일로(통신·소방)
  python3 tools/pum-pdf.py 바꾸기 pum-data.js PUM_B64 /tmp/e.json   # 있는 파일에서 그 책만 새것으로(전기)
절 = {n:번호, t:제목, pg:쪽, s:[문장 | 표]} · 표 = {u:'10m'(머리 위 단위), h:머리 줄 수, r:[[칸…]…]} · 칸 = 글자 | [글자, 가로칸, 세로칸](병합) | 0(병합으로 가려진 자리)
필요: pdfplumber(pip), pdftotext 없이 돈다. 차례의 절 번호를 먼저 읽고, 본문에서 차례대로 찾는다(건너뛴 절은 화면에 적힌다)."""
import sys,re,json,gzip,base64,collections
BOOK={
 'pumt':dict(name='2026 정보통신공사 표준품셈',desc='통신공사 일위대가 품(한국정보통신산업연구원, 2026 적용)',ef='2026'),
 'pumf':dict(name='2026 소방공사 표준품셈(타공종 반영)',desc='소방공사 일위대가 품(한국소방시설협회, 2026)',ef='2026'),
 'pum':dict(name='2026 전기부문 표준품셈',desc='공공 전기공사 예정가격(내역) 산정 기준',ef='2026',word=True), # word: 낱말에서 줄이 바뀌는 책(줄 끝 빈칸이 PDF에 없음)
}
NUM=re.compile(r'^\s*(\d{1,2}(?:-\d{1,3}){1,4})\.?\s*(\S.*)$')
nz=lambda s:re.sub(r'[^0-9A-Za-z가-힣]+','',s).lower()
FIX={'⾯':'면','⽯':'석','⾓':'각','⽬':'목','“':'“'}
def cl(s):
    s=''.join(FIX.get(c,c) for c in s);s=re.sub('\ue0e7 *\ue0f1 *\ue035','㎠',s);s=re.sub('\ue0e7 *\ue0f1','㎝',s);s=s.replace('\uf000','-')
    return re.sub(r'[ \t\u3000]+',' ',re.sub('[\ue000-\uf8ff]+','',s)).strip()
def lines_of(words,tol=3.2):
    """낱말 → 줄(위에서 아래, 왼쪽에서 오른쪽)"""
    L=[]
    for w in sorted(words,key=lambda w:((w['top']+w['bottom'])/2,w['x0'])):
        y=(w['top']+w['bottom'])/2
        for l in L[-4:]:
            if abs(l['y']-y)<=tol:l['w'].append(w);l['y']=(l['y']*(len(l['w'])-1)+y)/len(l['w']);break
        else:L.append({'y':y,'w':[w]})
    out=[]
    for l in L:
        W=sorted(l['w'],key=lambda w:w['x0']);t=''
        for i,w in enumerate(W):
            if i:t+=' ' if w['x0']-W[i-1]['x1']>.9 else ''
            t+=w['text']
        out.append({'y':l['y'],'x0':W[0]['x0'],'x1':W[-1]['x1'],'t':t,'h':max(w['bottom']-w['top'] for w in W)})
    return sorted(out,key=lambda l:l['y'])
UNIT=r'(?:\d{0,4}\s*)?(?:㎞|km|KM|m|M|ｍ|개소|개|대|식|조|본|매|장|세트|열|면|코어|코어당|Port|port|회선|회로|구간|기|톤|ton|㎡|㎥|㎏|kg|ℓ|공|주|인|경간|국|CH|채널|호|벌|곳|건|P|Set|SET|set|량|련|극|통|세대|시스템|노드|구|단|Hr|hr|시간|일|회|배관경|line|Line|1Line|4P 1Line|25P 1Line)'
VAL=re.compile(r'^(?:-|－|–|〃|“|"|”|″|[\d.,]+|'+UNIT+r')$')
isv=lambda t:bool(VAL.match(t.strip()))
JOBS=re.compile(r'^[가-힣]{0,8}(?:공|인부|기사|전공|시험사|설치사|운전사|반장)$')
def table(page,tb,chars):
    """괘선 표 → 줄마다 풀어서(한 칸에 여러 줄이 든 것) 병합 정보까지"""
    cells={}
    for r in tb.rows:
        for c in r.cells:
            if c:cells[tuple(round(v,1) for v in c)]=c
    C=list(cells.values())
    if len(C)<4:return None
    def uq(v,t=2.5):
        o=[]
        for x in sorted(v):
            if not o or x-o[-1]>t:o.append(x)
        return o
    X=uq([c[0] for c in C]+[c[2] for c in C]);Y=uq([c[1] for c in C]+[c[3] for c in C]);ix=lambda A,v:min(range(len(A)),key=lambda i:abs(A[i]-v))
    items=[]
    for c in C:
        w=page.crop((max(c[0]-.3,page.bbox[0]),max(c[1]-.3,page.bbox[1]),min(c[2]+.3,page.bbox[2]),min(c[3]+.3,page.bbox[3]))).extract_words(x_tolerance=1.6,y_tolerance=2,keep_blank_chars=False)
        w=[q for q in w if c[0]-1<=(q['x0']+q['x1'])/2<=c[2]+1 and c[1]-1<=(q['top']+q['bottom'])/2<=c[3]+1]
        L=[dict(y=l['y'],t=cl(l['t'])) for l in lines_of(w,2.6)];L=[l for l in L if l['t']]
        items.append(dict(c=ix(X,c[0]),c2=ix(X,c[2]),r=ix(Y,c[1]),r2=ix(Y,c[3]),L=L,b=c))
    nr,nc=len(Y)-1,len(X)-1
    # 띠(괘선 사이)마다 몇 줄로 풀지: 값 칸의 줄 수
    sub=[]
    for i in range(nr):
        best=[]
        for it in items:
            if it['r']<=i<it['r2']:
                ls=[l for l in it['L'] if Y[i]-1<=l['y']<=Y[i+1]+1]
                if len(ls)>1 and all(isv(l['t']) for l in ls) and any(re.search(r'\d',l['t']) or l['t'] in '-〃' for l in ls) and len(ls)>len(best):best=[l['y'] for l in ls]
        sub.append(best if len(best)>1 else [(Y[i]+Y[i+1])/2])
    crew=[]
    for i in range(nr):
        k=0
        if len(sub[i])>1:
            for it in items:
                if it['r']==i and it['r2']==i+1 and 1<=len(it['L'])<len(sub[i])*.75 and all(JOBS.search(l['t'].replace(' ','')) for l in it['L']):k=max(k,len(it['L']))
        crew.append(k)
    base=[0]
    for s in sub:base.append(base[-1]+len(s))
    ys=[y for s in sub for y in s];N=base[-1];G=[[None]*nc for _ in range(N)]
    def put(r,c,rs,cs,t):
        if G[r][c] is not None:return
        for a in range(r,min(N,r+rs)):
            for b in range(c,min(nc,c+cs)):
                if G[a][b] is None:G[a][b]=0
        G[r][c]=[t,cs,rs]
    for it in sorted(items,key=lambda i:(i['r'],i['c'])):
        r0,r1=base[it['r']],base[max(it['r2'],it['r']+1)];cs=max(1,it['c2']-it['c']);n=r1-r0;L=it['L']
        if n<=1 or not L:put(r0,it['c'],n,cs,' '.join(l['t'] for l in L));continue
        near=[min(range(r0,r1),key=lambda q:abs(ys[q]-l['y'])) for l in L]
        vv=all(isv(l['t']) for l in L);few=len(set(near))
        if it['r2']==it['r']+1 and crew[it['r']] and len(L)==crew[it['r']]:put(r0,it['c'],n,cs,' '.join(l['t'] for l in L));continue
        # 값 칸이거나, 줄 수가 풀린 줄 수와 비슷한 이름 칸은 줄마다 나눈다. 한두 줄이 가운데 모인 이름 칸은 병합 그대로
        split=vv and len(L)>1 or (not vv and few>=max(2,n*.75)) or (vv and len(L)==1 and it['r2']-it['r']==1 and n>1 and False)
        if not split and len(L)==1 and n>2 and abs(L[0]['y']-(ys[r0]+ys[r1-1])/2)>4 and min(abs(ys[q]-L[0]['y']) for q in range(r0,r1))<2.5:
            q=near[0]
            if q>r0:put(r0,it['c'],q-r0,cs,'')
            put(q,it['c'],1,cs,L[0]['t'])
            if q+1<r1:put(q+1,it['c'],r1-q-1,cs,'')
            continue
        if not split:
            put(r0,it['c'],n,cs,' '.join(l['t'] for l in L));continue
        by=collections.OrderedDict()
        for q,l in zip(near,L):by.setdefault(q,[]).append(l['t'])
        for q in range(r0,r1):put(q,it['c'],1,cs,' '.join(by.get(q,[])))
    for r in G:
        for j,v in enumerate(r):
            if v is None:r[j]=['',1,1]
    # 빈 줄·빈 칸 빼기는 하지 않는다(병합이 어긋남)
    hd=0
    for i,r in enumerate(G):
        T=[c[0] for c in r if c]
        if any(re.fullmatch(r'[\d.,]*\d\.\d+|[\d.,]*\.\d+',t) for t in T) or i and sum(bool(re.fullmatch(r'-|〃|[∅ØΦφ]?\s*[\d., ]*\d',t)) for t in T)>=max(2,len(T)*.4):hd=i;break
    return dict(h=hd,r=[[0 if c==0 else c[0] if c[1]==1 and c[2]==1 else c for c in r] for r in G],bb=tb.bbox)
def tables(p):
    """쪽의 표 — 양옆 세로선이 없는 표(열린 표)도 가로선 끝을 테두리로 보고 읽는다"""
    H=[e for e in p.edges if e['orientation']=='h' and e['x1']-e['x0']>4];V=[e for e in p.edges if e['orientation']=='v' and e['bottom']-e['top']>3]
    Y=[]
    for e in sorted(H,key=lambda e:(e['top'],e['x0'])):
        for y in Y[::-1][:6]:
            if abs(y['y']-e['top'])<1.6 and e['x0']<=y['x1']+6 and e['x1']>=y['x0']-6:y['x0']=min(y['x0'],e['x0']);y['x1']=max(y['x1'],e['x1']);break
        else:Y.append(dict(y=e['top'],x0=e['x0'],x1=e['x1']))
    Y.sort(key=lambda y:y['y']);G=[]
    for y in Y:
        for g in G[::-1]:
            q=g[-1]
            if y['x0']>max(a['x1'] for a in g)-2 or y['x1']<min(a['x0'] for a in g)+2:continue
            if y['y']-q['y']<1.6 or any(v['top']<=q['y']+3 and v['bottom']>=y['y']-3 and min(a['x0'] for a in g)-2<=v['x0']<=max(a['x1'] for a in g)+2 for v in V):g.append(y);break
        else:G.append([y])
    out=[]
    for g in G:
        x0,x1,y0,y1=min(a['x0'] for a in g),max(a['x1'] for a in g),g[0]['y'],g[-1]['y']
        if len(g)<2 or y1-y0<14 or x1-x0<70:continue
        c=p.crop((max(0,x0-1.2),max(0,y0-1.2),min(p.width,x1+1.2),min(p.height,y1+1.2)));ex=[x for x in (x0,x1) if sum(min(v['bottom'],y1)-max(v['top'],y0) for v in V if abs(v['x0']-x)<2 and v['bottom']>y0 and v['top']<y1)<(y1-y0)*.85]
        T=c.find_tables(dict(vertical_strategy='lines',horizontal_strategy='lines',explicit_vertical_lines=ex,snap_tolerance=2.5,join_tolerance=4))
        T=[t for t in T if len(t.rows)>=2 or len(t.cells)>=3]
        if T:out.append(max(T,key=lambda t:(t.bbox[2]-t.bbox[0])*(t.bbox[3]-t.bbox[1])))
    return [x for x in out if not any(y is not x and y.bbox[0]<=x.bbox[0]+1 and y.bbox[1]<=x.bbox[1]+1 and y.bbox[2]>=x.bbox[2]-1 and y.bbox[3]>=x.bbox[3]-1 for y in out)]
BUL=re.compile(r'^\s*(?:[①-⑳㉑-㉟㉮-㉻ⓛ]|\[|※|[-–•·◦○●ㅇo]\s|\(\d{1,2}\)|\([가-하]\)|\d{1,2}\)|\d{1,2}\.\s?(?!\d)|[가-하]\.\s|[가-하]\)|【|「\d|제\d+[조항]|\(단위|비고|구분)')
def paras(L,x1,word=False):
    """줄 → 문단. 줄 끝에 빈칸이 있으면 띄우고, 없으면 붙인다(낱말 중간에서 줄이 바뀐 것)"""
    P=[]
    for l in L:
        t=cl(l['t'])
        if not t:continue
        if P and not BUL.match(t) and P[-1]['full'] and not P[-1]['solo'] and not re.match(r'^\(?단\s*위',t):P[-1]['t']+=(' ' if word or P[-1]['sp'] else '')+t
        else:P.append({'t':t,'in':l['x0'],'solo':bool(re.fullmatch(r'\[.{1,6}\]|\(.{1,22}\)',t))})
        P[-1]['full']=l['x1']>x1-46;P[-1]['sp']=l.get('sp',False)
    return [p['t'] for p in P]
def read(pdf,book,tocf=None):
    import pdfplumber
    toc=[];seen=set();S=[];last=-1;cur=None;miss=[]
    with pdfplumber.open(pdf) as D:
        T=[]
        for i,p in enumerate(D.pages):
            t=p.extract_text(x_tolerance=1.6) or '';T.append(t)
            if t.count('····')>=2 or (i<60 and t.count('···')>=2):
                for l in t.split('\n'):
                    m=re.match(r'^\s*(\d{1,2}(?:-\d{1,3}){1,4})\.?\s+(.+?)\s*[·]{3,}',l) or re.match(r'^\s*(\d{1,2}(?:-\d{1,3}){1,4})\.?\s+(.+?)\s+\d+\s*$',l)
                    if m and m[1] not in seen:seen.add(m[1]);toc.append((m[1],cl(m[2]).strip(' ·')))
            p.flush_cache()
        if tocf:toc=[tuple(x) for x in json.load(open(tocf,encoding='utf-8'))]
        if not toc:sys.exit('점선(····)이 있는 차례 쪽을 찾지 못했어요 — --toc 파일.json([[번호,제목],…])로 차례를 주세요(지난해 자료의 절 목록이면 됩니다).')
        ix={a:i for i,(a,_) in enumerate(toc)};print('차례',len(toc),flush=True)
        first=next(i for i,t in enumerate(T) if t.count('····')<2 and re.search(r'(?m)^\s*'+re.escape(toc[0][0])+r'\s+\S',t))
        for i in range(first,len(D.pages)):
            p=D.pages[i];t=T[i]
            tl=[x for x in t.split('\n') if x.strip()]
            if sum('····' in x for x in tl)>=max(2,len(tl)*.5):continue
            if last>=len(toc)-3 and re.match(r'\s*(부\s*록|\[?\s*부록|참고자료)',t):break
            tbs=tables(p)
            inside=lambda w:any(b.bbox[0]-1<=(w['x0']+w['x1'])/2<=b.bbox[2]+1 and b.bbox[1]-1<=(w['top']+w['bottom'])/2<=b.bbox[3]+1 for b in tbs)
            W=[w for w in p.extract_words(x_tolerance=1.6,y_tolerance=2) if not inside(w)]
            sps=[c for c in p.chars if c['text']==' ']
            L=lines_of(W)
            for l in L:l['sp']=any(abs((c['top']+c['bottom'])/2-l['y'])<3 and c['x0']>=l['x1']-1.5 for c in sps)
            H=p.height
            # 머리말·꼬리말·쪽 옆 세로 글자
            pg=None;K=[]
            for l in L:
                z=l['t'].strip()
                m=re.match(r'^-\s*(\d+)\s*-$',z) or re.match(r'^(\d+)\s*\|\s*2026년',z) or re.match(r'^(?:제\s*\d+\s*장.*|2026년.*)\|\s*(\d+)$',z)
                if m and l['y']>H*.85:pg=int(m[1]);continue
                if l['y']<H*.13 and re.match(r'^(제\s*\d+\s*장\s*\S.*|부\s*록|20\d\d년.*|\d{1,3}\s*\S{2,4}부문)$',z) and len(z)<46:
                    m=re.search(r'(?:^|\s)(\d{1,3})(?:\s|$)',re.sub(r'제\s*\d+\s*장','',z))
                    if m and pg is None:pg=int(m[1])
                    continue
                if l['x1']>p.width-52 and len(z)<=2 and re.fullmatch(r'[0-9]{1,2}|[가-힣]{1,2}',z):continue
                if re.match(r'^제\s*\d+\s*[장편]\s*\S',z) and len(z)<40:continue
                K.append(l)
            if K and sum(bool(re.match(r'^제\s*\d+\s*[장편].*\d$',l['t'].strip())) for l in K)>=len(K)*.5:continue
            # 쪽 옆 글자가 줄 끝에 붙은 것
            ev=[('t',l['y'],l) for l in K]+[('b',b.bbox[1],b) for b in tbs];ev.sort(key=lambda e:e[1]);buf=[]
            def flush():
                nonlocal buf
                if buf and cur is not None:cur['s']+=paras(buf,max(l['x1'] for l in K),BOOK[book].get('word'))
                buf=[]
            for k,y,o in ev:
                if k=='b':
                    flush();g=table(p,o,None)
                    if g and cur is not None:
                        g.pop('bb')
                        if cur['s'] and isinstance(cur['s'][-1],str):
                            m=re.fullmatch(r'\(\s*(?:단\s*위\s*[:：]\s*)?(.{1,24}?)\s*\)',cur['s'][-1])
                            if m:g['u']=re.sub(r'\s+','',m[1]);cur['s'].pop()
                        cur['s'].append(g)
                    continue
                m=NUM.match(cl(o['t']));ok=False
                if m and m[1] in ix and ix[m[1]]>last and ix[m[1]]<=last+60:
                    a,b=nz(toc[ix[m[1]]][1]),nz(m[2]);ok=bool(a) and (b[:4]==a[:4] or a in b or b in a or len(set(a)&set(b))>=max(3,len(set(a))*.7))
                    if ok and re.search(r'품셈|적용\.?\s*$|준용|[’”"]\s*(을|를|의|에|과|와)?',m[2]) and not re.search(r'품셈|적용|준용|[’”"]',toc[ix[m[1]]][1]):ok=False
                if ok:
                    flush();n=ix[m[1]]
                    if n!=last+1:miss+=[toc[q][0] for q in range(last+1,n)]
                    last=n;tt=toc[n][1];h=re.sub(r'\s*\(단위.*$','',m[2]).strip()
                    if nz(h)!=nz(tt) and len(nz(h))==len(nz(tt)):tt=h
                    if re.match(r'^([가-힣] )+[가-힣]$',tt):tt=tt.replace(' ','')
                    cur={'n':m[1],'t':tt,'pg':pg,'s':[]};S.append(cur);u=re.search(r'\((단위.*?)\)',m[2])
                    if u:cur['s'].append('('+u[1]+')')
                    continue
                buf.append(o)
            flush()
            for c in S[-12:]:
                if c['pg'] is None:c['pg']=pg
            p.flush_cache()
            if i%50==0:print(i+1,'쪽',len(S),'절',flush=True)
    miss+=[a for a,_ in toc[last+1:]]
    print('절',len(S),'/',len(toc),'못 찾음',miss[:30]);return S
def main():
    a=sys.argv[1:]
    if a and a[0]=='읽기':
        bk=a[a.index('--book')+1] if '--book' in a else 'pumt';S=read(a[1],bk,a[a.index('--toc')+1] if '--toc' in a else None);S=[c for c in S if '(삭제' not in c['t'].replace(' ','')]
        json.dump(dict(k=bk,**BOOK[bk],c=S),open(a[2],'w',encoding='utf-8'),ensure_ascii=False);print(a[2],len(S),'절 · 표',sum(isinstance(x,dict) for c in S for x in c['s']))
    elif a and a[0]=='묶기':
        import datetime;D=[]
        for f in a[3:]:
            B=json.load(open(f,encoding='utf-8'));D.append(dict(k=B['k'],name=B['name'],desc=B['desc'],meta=dict(type='품셈',ef=B['ef']),c=[{k:v for k,v in c.items() if v is not None} for c in B['c']]))
        day=datetime.date.today().isoformat();raw=json.dumps(dict(got=day,src='사용자 제공 PDF(구글드라이브 전기설계 폴더)',d=D),ensure_ascii=False,separators=(',',':')).encode();z=gzip.compress(raw,9,mtime=0);b=base64.b64encode(z).decode()
        open(a[1],'w',encoding='utf-8').write('/* '+'·'.join(d['name'] for d in D)+' — 제공받은 PDF에서 문장과 표를 뽑음(tools/pum-pdf.py, '+day+'). 삭제된 절은 뺌 */\nwindow.'+a[2]+'="'+b+'";\n');print(a[1],'원문',len(raw)//1024,'KB · 파일',len(b)//1024,'KB')
    elif a and a[0]=='바꾸기':
        # 이미 있는 자료 파일에서 같은 책(k)만 새것으로
        t=open(a[1],encoding='utf-8').read();m=re.search(r'window\.'+a[2]+'="([^"]+)"',t);J=json.loads(gzip.decompress(base64.b64decode(m[1])));B=json.load(open(a[3],encoding='utf-8'));n=0
        for d in J['d']:
            if d['k']==B['k']:d['c']=[{k:v for k,v in c.items() if v is not None} for c in B['c']];d['name']=B['name'];n+=1
        z=gzip.compress(json.dumps(J,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0);b=base64.b64encode(z).decode();open(a[1],'w',encoding='utf-8').write(t[:m.start(1)]+b+t[m.end(1):]);print(a[1],'바꾼 책',n,'· 파일',len(b)//1024,'KB')
    else:print(__doc__)
if __name__=='__main__':main()
