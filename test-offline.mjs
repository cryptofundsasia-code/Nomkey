import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync('Nomkey.html','utf8');
const engine=html.split('<script>')[1].split('</script>')[0];
class Element {
 value='';checked=true;selectedIndex=0;children=[];selectionStart=0;selectionEnd=0;attr={};
 append(...items){this.children.push(...items)}
 replaceChildren(...items){this.children=items}
 setAttribute(k,v){this.attr[k]=v}
 getAttribute(k){return this.attr[k]}
 setRangeText(t,a,b){this.value=this.value.slice(0,a)+t+this.value.slice(b);this.selectionStart=this.selectionEnd=a+t.length}
 setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}
 click(){this.onclick()}
 focus(){}select(){}scrollIntoView(){}
}
const elements=new Map([...html.matchAll(/ id="([^"]+)"/g)].map(r=>[r[1],new Element()]));
const document={
 createElement(){return new Element()},
 getElementById(id){assert(elements.has(id),id);return elements.get(id)},
 querySelectorAll(){return []}
};
const ctx={assert,document,location:{hash:''},history:{pushState(a,b,h){ctx.location.hash=h}},window:{scrollTo(){}},localStorage:{getItem(){return ''},setItem(){}},setTimeout(){},clearTimeout(){}};
runInNewContext(engine+'\nthis.convertWord=convert; this.bulkText=convertText;',ctx);
runInNewContext(`
for(let m=0;m<3;m++)for(let i=0;i<144;i++){
 const s=rows[i-i%6]+(i%6?tones[m*6+i%6]:'');let b=Array(64);
 assert.equal(compose(s,s.length,m,b,64),1);assert.equal(b[0],rows[i]);
}
function press(key){raw.onkeydown({key,preventDefault(){}})}
for(const [m,s] of [[0,'leex'],[1,'le64'],[2,'le^~']]){
 method.selectedIndex=m;raw.value=s;update();assert.equal(word,'lễ');press('Enter');
}
raw.value='nam';update();press('ArrowDown');press('Enter');
assert.equal(editor.value,'禮禮禮男');
for(const [m,s] of [[0,'vieejt nam'],[1,'vie65t nam'],[2,'vie^.t nam'],[3,'Việt Nam']]){
 method.selectedIndex=m;raw.value=s;update();assert.equal(list[0],'越南');press('Enter');
}
assert.equal(editor.value,'禮禮禮男越南越南越南越南');
$('undo').click();assert.equal(editor.value,'禮禮禮男越南越南越南');
assert.equal(lookup('明')[0][0],'minh');
assert.equal(lookup('U+660E')[0][0],'minh');
assert.equal(lookup('越南')[0][0],'việt nam');
assert.equal(lookup('quoc ngu')[0][1],'國語');
assert.equal(lookup('U+110000').length,0);
assert.equal(diffParts('𠊛山','𠊛河')[0][1],'山');
assert.equal(parseTSV('minh\\t明')[0][1],'明');
assert.throws(()=>parseTSV('minh\\t<script>'));
star('từ riêng','漢喃');assert.equal(candidates('từ riêng')[0],'漢喃');
go('book');$('quiz').click();assert.equal($('flash').hidden,false);
go('compare');$('samplePair').click();assert.equal(lines.length,3);
go('lookup');$('query').value='漢喃';search();assert.equal(hits[0][0],'từ riêng');assert(hits.some(x=>x[0]==='hán nôm'));
go('compose');assert(!$('compose').hidden);
assert.equal(safeCell('=1+1'),"'=1+1");
for(const [key,chars] of pairs)for(const value of chars)assert(reverse.get(value).includes(key));
`,ctx);
console.log('Input, navigation, lookup, comparison, personal dictionary and phrase checks passed');
const bulk=ctx.bulkText;
for(const [s,m,w] of [
 ['Tooi yeeu tieengs Vieetj!\nNguwowif Vieetj.',0,'Tôi yêu tiếng Việt!\nNgười Việt.'],
 ['To6i ye6u tie61ng Vie65t!',1,'Tôi yêu tiếng Việt!'],
 ["To^i ye^u tie^'ng Vie^.t!",2,'Tôi yêu tiếng Việt!'],
 ['abc@example.org https://host.vn/vieetj 12345 😄',0,'abc@example.org https://host.vn/vieetj 12345 😄'],
 ['người Việt  禮',0,'người Việt  禮'],
 ['tieengs'.repeat(20),0,'tieengs'.repeat(20)],
 ['gi:ja hoaf',0,'gịa hoà'],['aa',3,'aa']
])assert.equal(bulk(s,m,true),w);
assert.equal(bulk('Vieetj '.repeat(10000),0,true),'Việt '.repeat(10000));
if(process.argv[2]){
 const cases=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
 for(const row of cases){
  const [mode,s,w]=row.split(' ');
  assert.equal(ctx.convertWord(s,+mode%3,+mode>=3),w,row);
  assert.equal(bulk(s,+mode%3,+mode>=3),w,row);
 }
 console.log(cases.length,'offline single and batch checks passed');
}
