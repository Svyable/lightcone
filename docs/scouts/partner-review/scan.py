"""Offline lexical inventory from a sparse GLn source tree. Python 3.10+."""
import collections, csv, hashlib, pathlib, re, sys
P=pathlib.Path
base=P(sys.argv[1])
decl=re.compile(r'^(?:@\[[^\n]+?\]\s*)?(?:(?:public|noncomputable|protected) )*(theorem|lemma|def|abbrev|axiom|conjecture) ([^\s({\[:]+)',re.M)
edges=[]
names=[]
deps=collections.defaultdict(set)
paths={}
for row in csv.DictReader(open(P(__file__).with_name('modules.csv'))):
    p=row['module']
    b=(base/p).read_bytes()
    if hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()!=row['blob']:
        raise ValueError('Wrong source at '+p)
    paths[p]=b.decode()
for p,s in paths.items():
    for m in re.finditer(r'^(?:public )?import ([\w.]+)',s,re.M):
        q=m[1].replace('.','/')+'.lean'
        edges.append([p,q,int(q in paths)])
        if q in paths:deps[p].add(q)
    for m in decl.finditer(s):
        sig=re.split(r':=|\n\n|\n  \|',s[m.start():m.start()+1500],1)[0]
        names.append([p,s.count('\n',0,m.start())+1,m[1],m[2],' '.join(sig.split())])
for name,head,data in [('imports',['source','target','internal'],edges),('headers',['path','line','kind','name','excerpt'],names)]:
    with open(name+'.csv','w',newline='') as f:
        w=csv.writer(f);w.writerow(head);w.writerows(data)
print(len(paths),'files',len(edges),'imports',sum(x[2] for x in edges),'internal')
print(collections.Counter(x[2] for x in names))
print(collections.Counter(y for x,y,z in edges if z).most_common(5))
