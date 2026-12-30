// node import-unihan.ts /path/to/Unicode-17.0.0/Unihan/kVietnamese.txt
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const raw=readFileSync(process.argv[2]);
if(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')!=='0e11b371d2e46db356be91d5e151afd0304282c9')throw Error('Unexpected data version');
const d=new Map<string,Set<string>>();
function add(key:string,item:string){
 key=key.toLowerCase().normalize();
 if(!d.has(key))d.set(key,new Set());
 d.get(key)!.add(item);
}
for(const line of readFileSync('priority.tsv','utf8').trim().split(/\r?\n/)){
 const [key,...chars]=line.split(/\s+/);
 for(const c of chars)add(key,c);
}
for(const line of raw.toString().trim().split('\n')){
 const [range,...keys]=line.split(/\s+/);
 const [a,b=a]=range.split('..').map(x=>parseInt(x,16));
 for(let i=a;i<=b;i++)for(const k of keys)add(k,String.fromCodePoint(i));
}
const table=[...d].sort(([a],[b])=>a<b?-1:a>b?1:0);
writeFileSync('words.tsv',table.map(([k,v])=>k+'\t'+[...v].join(' ')).join('\n')+'\n');
console.log(d.size,table.reduce((n,[k,v])=>n+v.size,0),new Set(table.flatMap(([k,v])=>[...v])).size);
