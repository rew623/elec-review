# 법령 조회 도구(법제처 자료)가 준 글을 law-data.js에 넣는다. 글은 그대로 두고 조·절·별표로만 나눈다.
#   python3 tools/law-text.py 목록.json
#   목록.json = [{"k":"tw","name":"정보통신공사업법","desc":"…","meta":{"type":"법률","ef":"20261022","pr":"20260421"},"text":["글1","글2"…],"skip":["제3조"]}]
#   글의 모양: ① '제N조 제목' 묶음  ② '제N조(제목)' 고시  ③ '2.1 제목' 화재안전기술기준  ④ '… [별표 N]' 별표  ⑤ '@제N장' 다음에 '제N절 …'·'1. …' 예규(PDF를 pdftotext -layout으로 뽑은 글 — 잘린 줄은 이어 붙인다)
import json,sys,re,gzip,base64,os,html
def flat(t):
    """표(마크다운·HTML)를 폰에서 읽히는 줄로: ▪ 첫 칸 / 머리글: 값"""
    t=re.sub(r'</?u>','',t)
    def cell(s):   # 칸 안의 줄바꿈은 번호 앞에서만 살린다
        s=html.unescape(re.sub(r'<[^>]+>','',re.sub(r'<br\s*/?>','\n',s))).strip();s=re.sub(r'\s*\n\s*(?=\d+[).]|[가-하]\. |[-○※])','\f',s)
        return re.sub(r'\s*\n\s*','',s).replace('\f','\n    ')
    def out(H,R):
        o=[]
        for r in R:
            if not any(x.strip() for x in r):continue
            o.append('▪ '+r[0].replace('\n    ',' '))
            for i,v in enumerate(r[1:],1):
                if v.strip():o.append('  '+((H[i].replace('\n    ','')+': ') if i<len(H) and H[i].strip() and len(H)>2 else '')+v)
        return '\n'.join(o)
    def md(m):
        L=[re.sub(r'^\||\|$','',l.strip()).split(' | ') for l in m.group(0).strip().split('\n')]
        L=[[cell(c.strip(' |')) for c in r] for r in L if not re.match(r'^[\s\-|]+$',' '.join(r))]
        return out(L[0],L[1:])+'\n'
    def ht(m):
        G=[];sp={};two=re.search(r'<tr>((?:(?!</tr>).)*)</tr>',m.group(0),re.S)[1].count('rowspan="2"')
        for tr in re.findall(r'<tr>(.*?)</tr>',m.group(0),re.S):
            r=[];c=0
            for tag,at,v in re.findall(r'<(t[dh])([^>]*)>(.*?)</\1>',tr,re.S):
                while sp.get(c,(0,))[0]:r.append(sp[c][1]);sp[c]=(sp[c][0]-1,sp[c][1]);c+=1
                n=int((re.search(r'rowspan="(\d+)"',at) or [0,1])[1]);k=int((re.search(r'colspan="(\d+)"',at) or [0,1])[1]);x=cell(v)
                for j in range(k):
                    r.append(x if j==0 else '');sp[c]=(n-1,x if j==0 else '');c+=1
            while sp.get(c,(0,))[0]:r.append(sp[c][1]);sp[c]=(sp[c][0]-1,sp[c][1]);c+=1
            G.append(r)
        if two and len(G)>2:G=[[a if a==b else (a+' '+b).strip() for a,b in zip(G[0],G[1])]]+G[2:]
        return out(G[0],G[1:])+'\n'
    t=re.sub(r'<table>.*?</table>',ht,t,flags=re.S)
    return re.sub(r'(?:^\|.*\|[ ]*\n?)+',md,t,flags=re.M)
def rule(t):
    """예규 글: 절·번호마다 하나씩. PDF에서 잘린 줄은 같은 글에 나온 낱말을 보고 붙여 쓸지 띄울지 정한다"""
    ch,t=t[1:].split('\n',1);W=set(re.findall(r'\S+',t));o=[];sec=None;cur=None
    new=re.compile(r'^(\d{1,2}\. |[가-하]\. |\d{1,2}\) |[가-하]\) |\(\d+\)|\([가-하]\)|[①-⑳]|※|· |- |Q\.|A\.|<|제\d+절 )')
    for l in t.replace('\f','\n').split('\n'):
        x=l.strip()
        if not x or re.match(r'^-\s*\d+\s*-$',x):continue
        m=re.match(r'^ {0,2}제(\d+)절\s+(\S.*)$',l)
        if m:sec=(m[1],m[2].strip());cur=None;continue
        m=re.match(r'^ ?(\d{1,2})\. (.+)$',l)
        if m and sec and int(m[1])==(cur[0] if cur else 0)+1:cur=[int(m[1]),m[2].strip(),[]];o.append((sec,cur));continue
        if not cur:continue
        L=cur[2]
        if new.match(x) or not L:L.append(('  '*(0 if re.match(r'^[가-하]\. ',x) else 1 if re.match(r'^\d+\) ',x) else 2)) +x if new.match(x) else x)
        else:
            a,b=L[-1].split()[-1],x.split()[0];L[-1]+=('' if a+b in W else ' ')+x
    return [{'n':ch+' 제'+s[0]+'절 '+str(c[0]),'t':c[1]+' — '+(s[1] if len(s[1])<=18 else s[1][:16]+'…'),'b':'\n'.join([str(c[0])+'. '+c[1]]+c[2])} for s,c in o]
def split(t):
    if t[0]=='@':return rule(t)
    o=[];t=t.replace('[이미지(표·그림) — 텍스트 없음, 수치는 원문 확인·추측 금지]','[표·그림은 원문에서 확인]')
    m=re.search(r'\[별표\s*(\d+)(?:의(\d+))?\]',t[:400])
    if m and '(파일 형식' in t[:300]:
        no='별표 '+m[1]+('의'+m[2] if m[2] else '')
        ti=re.search(r'<u>(.*?)</u>',t,re.S);ti=ti[1].strip() if ti else ''
        b=re.sub(r'\n\s*\n+','\n',flat(t[t.index('■'):])).strip();S=[x for x in re.split(r'(?m)^(?=[1-9]\. [가-힣]+설비\n)',b)]
        if len(S)>2:   # 별표 4처럼 긴 것은 큰 번호마다
            for s in S[1:]:
                a=s.split('\n',1)[0];o.append({'n':no+'('+a.split('.')[0]+')','t':a[3:]+' — '+ti,'b':s.strip()})
            return o
        return [{'n':no,'t':ti,'b':b}]
    if t.startswith('행정규칙명:'):
        body,_,rest=t.partition('\n---\n부칙');body=body.split('---',1)[1]
        if re.search(r'(?m)^제\d+조\(',body):
            for s in re.split(r'(?m)^(?=제\d+조(?:의\d+)?\()',body)[1:]:
                m=re.match(r'(제\d+조(?:의\d+)?)\(([^)]*)\)',s);s=re.split(r'\n제\d+[장절] ',s)[0]
                if not m[2].startswith('삭제') and not re.search(r'\)\s*\(삭제',s[:60]) and len(s)>30:o.append({'n':m[1],'t':m[2],'b':s.strip()})
            a=rest.partition('\n별표\n---')[2]
            for s in re.split(r'(?m)^(?=\[[^\]\n]+\]\n\[별표)',a)[1:]:
                m=re.match(r'\[([^\]\n]+)\]\n\[별표\s*(\d+)(?:의(\d+))?\]',s)
                if m and '삭제' not in m[1]:o.append({'n':'별표 '+m[2]+('의'+m[3] if m[3] else ''),'t':m[1],'b':re.sub(r'\n\s*\n+','\n',s.split('\n',1)[1]).strip()})
        else:
            for s in re.split(r'(?m)^(?=\d\.\d{1,2} [가-힣])',body)[1:]:
                m=re.match(r'(\d\.\d{1,2}) (.+)',s);s=re.split(r'\n\d\. [가-힣]',s)[0];o.append({'n':m[1],'t':m[2].strip(),'b':re.sub(r'\n\s*\n+','\n',s).strip()})
        return o
    for s in re.split(r'(?m)(?<=\n\n)(?=제\d+조(?:의\d+)? )','\n\n'+t.split('\n',1)[1]):
        m=re.match(r'\s*(제\d+조(?:의\d+)?) (.+)\n',s)
        if not m:continue
        b=re.sub(r'\n\s*제\d+조(?:의\d+)?\s*\n삭제[^\n]*','',s[m.end():]).strip()
        if not b.startswith(m[1]+'('):b=m[1]+'('+m[2].strip()+') '+b
        if len(b)>40:o.append({'n':m[1],'t':m[2].strip(),'b':re.sub(r'\n\s*\n+','\n',b)})
    return o
if __name__=='__main__':
    dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','law-data.js')
    old=json.loads(gzip.decompress(base64.b64decode(re.search(r'"([A-Za-z0-9+/=]{100,})"',open(dst).read())[1])))
    new={}
    for d in json.load(open(sys.argv[1],encoding='utf-8')):
        c=[];[c.extend(split(t)) for t in d['text']];c=[x for x in c if x['n'] not in d.get('skip',[])]
        new[d['k']]={'k':d['k'],'name':d['name'],'desc':d['desc'],'meta':d['meta'],'c':c};print(d['k'],d['name'],len(c),[x['n'] for x in c])
    old['d']=[new.pop(d['k'],d) for d in old['d']]+list(new.values())
    b=base64.b64encode(gzip.compress(json.dumps(old,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0)).decode()
    open(dst,'w').write('/* 전기·통신·소방 관련 법령·기준 원문 — 국가법령정보센터 자료. 갱신: tools/fetch-laws.py · tools/law-text.py */\nwindow.LAW_B64="'+b+'";\n');print('law-data.js',len(b))
