import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync('Nomkey.html','utf8');
const elements={};
const document={
 createElement(){return {value:'',focus(){},replaceChildren(){},setRangeText(s){this.value+=s}}},
 getElementById(id){return elements[id]??=this.createElement()}
};
runInNewContext(html.split('<script>')[1].split('</script>')[0]+`
for(let m=0;m<3;m++)for(let i=0;i<144;i++){
 const s=rows[i-i%6]+(i%6?tones[m*6+i%6]:'');let b=Array(64);
 assert.equal(compose(s,s.length,m,b,64),1);assert.equal(b[0],rows[i]);
}
han.checked=true;
function press(key){raw.onkeydown({key,preventDefault(){}})}
for(const [m,s] of [[0,'leex'],[1,'le64'],[2,'le^~']]){
 method.selectedIndex=m;raw.value=s;update();assert.equal(word,'lễ');press(' ');
}
raw.value='nam';update();press('ArrowDown');press(' ');
assert.equal(editor.value,'禮禮禮男');
`,{assert,document});
console.log('432 vowel cases and simulated key events passed');
const engine=html.split('<script>')[1].split('</script>')[0];
const ctx={assert,document};
runInNewContext(engine+'\nthis.convertWord=convert; this.bulkText=convertText;',ctx);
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
