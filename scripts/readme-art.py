import re,sys
s=open(sys.argv[1]).read()
consts=dict(re.findall(r"const (B\d) = '([^']+)'",s))
fr=s[s.index('const FRIENDS'):s.index('const POOF')]
Q=' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'
for m in re.finditer(r"name: '([^']+)',\s*art: \[(.*?)\](?:,\s*plain: true)?,?\s*\}",fr,re.S):
    rows=[]
    for tok in re.findall(r"'[^']*'(?:\s*\+\s*'[^']*')?|B\d(?:\s*\+\s*'[^']*')?",m.group(2)):
        parts=[p.strip() for p in tok.split('+')]
        rows.append(''.join(consts[p] if p in consts else p.strip("'") for p in parts))
    w=max(map(len,rows)); r=[x.ljust(w,'.') for x in rows]
    if len(r)%2: r.append('.'*w)
    out=[]
    for y in range(0,len(r),2):
        g=''
        for x in range(0,w,2):
            px=[r[y][x],r[y][x+1] if x+1<w else '.',r[y+1][x],r[y+1][x+1] if x+1<w else '.']
            sp=next((c for c in 'ejgkzZo' if c in px),None)
            if sp:
                g+={'e':'─','j':'█','g':'■','k':'▆','z':'z','Z':'Z','o':'█'}[sp]
                continue
            cnt={}
            for p in px:
                if p!='.': cnt[p]=cnt.get(p,0)+1
            ink='.'
            for k,v in cnt.items():
                b=cnt.get(ink,0)
                if v>b or (v==b and ink=='O'): ink=k
            g+=Q[sum(1<<i for i,p in enumerate(px) if p==ink and ink!='.')]
        out.append(g.rstrip())
    print(f"### {m.group(1)}\n\n```\n"+'\n'.join(out)+"\n```\n")
