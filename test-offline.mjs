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
