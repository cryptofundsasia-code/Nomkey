// Usage: node import-rime.mjs /path/to/nom_viet.dict.yaml
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const raw=readFileSync(process.argv[2]);
if(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')!=='f2261937843be0ca85195282c7d1c3c48f2ec96e')
 throw Error('Source changed. Review data and license before updating.');
const ctx={};
const engine=readFileSync('Nomkey.html','utf8').split('<script>')[1].split('// Browser bindings')[0];
runInNewContext(engine+'\nthis.readKey=s=>convert(s,0,true);this.words=dict;',ctx);
const cache=new Map(),rows=[],pairs=new Map();
function decode(s){
 if(!cache.has(s))cache.set(s,ctx.readKey(s));
 return cache.get(s);
}
for(const line of raw.toString().split('\n')){
 if(!/^\p{Script=Han}{2,6}\t[a-z]+( [a-z]+){1,5}\t\d+/u.test(line))continue;
 const [han,code,weight]=line.split('\t'),q=code.split(' ').map(decode);
 if([...han].length===q.length&&[...han].every((c,i)=>ctx.words.get(q[i])?.includes(c)))rows.push([q.join(' '),han,+weight]);
}
for(const [q,h] of rows.sort((a,b)=>b[2]-a[2])){
 if(!pairs.has(q))pairs.set(q,new Set());
 pairs.get(q).add(h);
}
writeFileSync('phrases.tsv',[...pairs].map(([k,v])=>k+'\t'+[...v].join(' ')).join('\n')+'\n');
