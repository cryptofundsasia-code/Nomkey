"""python3 import-codes.py kCangjie.txt kMandarin.txt wubi86_jidian.dict.yaml"""
from collections import defaultdict
from pathlib import Path
from hashlib import sha1
from unicodedata import normalize, combining
import sys, re

def source(path, expected):
    raw=Path(path).read_bytes().replace(b'\r\n',b'\n')
    if sha1(b'blob %d\0'%len(raw)+raw).hexdigest()!=expected:
        raise ValueError(f'Unexpected upstream data: {path}')
    return raw.decode('utf8').splitlines()

def expand(lines):
    for line in lines:
        span,*values=line.split()
        limits=[int(x,16) for x in span.split('..')]
        for n in range(limits[0],limits[-1]+1):
            for value in values:
                yield chr(n),value

# Xiaohe-inspired two-key Mandarin without tones. ü is v after n and l.
finals=dict(zip('a o e i u v ai ei ui ao ou iu ie ve ue er an en in un ang eng ing ong ia ua uo uai ian iao iang uang iong uan'.split(),
                'a o e i u v d w v c z q p t t r j f b y h g k s x x o k m n l l s r'.split(),strict=True))
def dual(s):
    s=''.join('v' if c=='\u0308' else c for c in normalize('NFD',s) if not combining(c) or c=='\u0308').replace('uv','v')
    if s[0] in 'aoe':
        return s[0]+(s if len(s)==1 else s[1] if len(s)==2 else finals.get(s,'')) if len(s)<=2 or s in finals else None
    prefix=s[:2] if s[:2] in ('zh','sh','ch') else s[:1]
    start={'zh':'v','sh':'u','ch':'i'}.get(prefix,prefix)
    end=finals.get(s[len(prefix):])
    return start+end if end and re.fullmatch('[a-z]',start) else None

known=set(''.join(l.split('\t')[1] for l in Path('words.tsv').read_text(encoding='utf8').splitlines()))
priority='明中日月金木水火土人山口田一大女手心竹十上下左右漢汉喃國国越南你好我文字學学生天地中國愛安家庭龍龙福祿壽禮'
tables=defaultdict(dict)
def add(key,char,weight=0):
    tables[key][char]=max(weight,tables[key].get(char,0))
for char,code in expand(source(sys.argv[1],'061a5224c942082dd1a924ba42b801bb6a4200d5')):
    if re.fullmatch('[A-Z]{1,5}',code):
        add('c'+code.lower(),char)
for char,reading in expand(source(sys.argv[2],'336be2b6a2fcea3ac60d37b2743a873196edee22')):
    code=dual(reading)
    if code:add('s'+code,char)
for row in source(sys.argv[3],'a22bd7717229b8884bf42cb50b113dba88dfef25'):
    parts=row.split('\t')
    if len(parts)<3:continue
    char,code,weight=parts[:3]
    if len(char)==1 and re.fullmatch('[a-y]{1,4}',code) and weight.isdecimal() and (0x3400<=ord(char)<=0x9fff or 0x20000<=ord(char)<=0x323af):
        add('w'+code,char,int(weight))
with open('codes.tsv','w',encoding='utf8',newline='\n') as out:
    for key,group in sorted(tables.items()):
        def order(c):
            return (-group[c],priority.index(c) if c in priority else 1000,c not in known,ord(c))
        print(key,''.join(sorted(group,key=order)),sep='\t',file=out)
for mode in 'cws':
    groups=[g for k,g in tables.items() if k.startswith(mode)]
    chars=set().union(*groups)
    print(mode,len(groups),'codes',len(chars),'characters',len(chars&known),'Nomkey overlap',max(map(len,groups)),'largest group')
