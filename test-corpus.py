import ctypes as c,unicodedata as u,sys
f=c.CDLL('./core-test.so').compose
def encode(w,m):
 s='';t=''
 for x in u.normalize('NFD',w):
  if x in '̣́̀̉̃': t=["sfrxj","12345","'`?~."][m]['̣́̀̉̃'.index(x)]
  elif x in '̛̂̆':s+=[s[-1] if x=='̂' else 'w',{'̂':'6','̆':'8','̛':'7'}[x],{'̂':'^','̆':'(','̛':'+'}[x]][m]
  elif x=='đ':s+=['dd','d9','dd'][m]
  else:s+=x
 if m==0 and 'oo' in w.translate(str.maketrans('óòỏõọ','ooooo')):
  s=s.replace('oo','ooo')
 if w in ('gịa','duì','iả'):
  at=next(i for i,ch in enumerate(w) if u.normalize('NFD',ch)!=ch)+1
  return s[:at]+':'+t+s[at:]
 return s+t

# A separate external list is optional. Its words are used only for testing.
external=set(open(sys.argv[1],encoding='utf-8-sig').read().split()) if len(sys.argv)>1 else set()
words=sorted(external|{x.split()[0] for x in open('words.tsv',encoding='utf8')})
print('external / union:',len(external),len(words))
with open('vectors.tmp','w',encoding='utf8') as vectors:
 for m in range(3):
  for w in words:
   for case in [str.lower,str.upper,str.capitalize]:
    mode=m if w in ('hỏa','khụy','thùy','thủy','tủy') else m+3
    s=case(encode(w,m))
    b=c.create_string_buffer(130)
    n=f(s.encode('utf-16le'),len(s),mode,b,64)
    got=b.raw[:n*2].decode('utf-16le')
    if got!=case(w):raise ValueError((mode,s,got,case(w)))
    print(mode,s,case(w),file=vectors)
print(len(words)*9,'C++ checks passed')
