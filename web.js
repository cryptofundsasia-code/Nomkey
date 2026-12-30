function convert(s,m,modern){
  if(m===3)return s;
  const a=Array(64),n=compose(s,s.length,m+(modern?3:0),a,64);
  return n<0?s:a.slice(0,n).join('');
}
function convertText(text,m,modern){
  if(m===3)return text;
  return text.normalize().replace(/\S+/gu,chunk=>{
    if(/@|:\/\/|^www\.|[\\/_]|\.[a-z]{2,}(?:$|[.,!?])/i.test(chunk))return chunk;
    const pattern=m===2?/[a-zA-Z][a-zA-Z^+('~`?.:]*/g:/[a-zA-Z0-9:]+/g;
    return chunk.replace(pattern,(part,i)=>{
      const before=chunk[i-1]||'',after=chunk[i+part.length]||'';
      if(part.length>64 || /^\d/.test(part) || /\p{L}/u.test(before+after))return part;
      if(m===2 && /[?.]$/.test(part) && /['~`?.]/.test(part.slice(0,-1)))return convert(part.slice(0,-1),m,modern)+part.slice(-1);
      return convert(part,m,modern);
    });
  });
}

const keyOf=s=>s.normalize().trim().toLowerCase().replace(/\s+/g,' ');
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
const hex=s=>[...s].map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ');
const reverse=new Map(),plain=new Map();
function addIndex(map,key,value){
 if(!map.has(key))map.set(key,[]);
 if(!map.get(key).includes(value))map.get(key).push(value);
}
for(const collection of [dict,pairs])for(const [k,values] of collection){
 addIndex(plain,fold(k),k);
 for(const value of values)addIndex(reverse,value,k);
}
const valid=(k,v)=>k.length<=128 && /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u.test(k) && /^\p{Script=Han}{1,32}$/u.test(v);
function parseTSV(s){
 const unique=new Map();
 for(const row of s.replace(/^\uFEFF/,'').split(/\r?\n/)){
  if(!row.trim())continue;
  const [a,b,...tail]=row.split('\t'), k=keyOf(a),v=(b||'').trim();
  if(tail.length||!valid(k,v))throw Error('Kiểm tra định dạng TSV ở dòng '+row.slice(0,35));
  unique.set(k+'\t'+v,[k,v]);
  if(unique.size>2000)throw Error('Sổ tay chứa tối đa 2.000 mục.');
 }
 return [...unique.values()];
}
let favorites=[];
function candidates(key){
 return [...new Set([...favorites.filter(([a])=>a===key).map(x=>x[1]),...(dict.get(key)||[]),...(pairs.get(key)||[])])];
}
function lookup(value){
 let s=keyOf(value);
 if(/^u\+[0-9a-f]{4,6}$/.test(s)){
  const n=parseInt(s.slice(2),16);
  if(n>0x10ffff)return [];
  s=String.fromCodePoint(n);
 }
 if(!s)return [];
 const found=new Map();
 const push=(a,b)=>found.set(a+'\t'+b,[a,b]);
 if(/\p{Script=Han}/u.test(s)){
  for(const h of new Set([s,...s])){
   if(!/\p{Script=Han}/u.test(h))continue;
   for(const [a,b] of favorites)if(b===h)push(a,b);
   for(const a of reverse.get(h)||[])push(a,h);
   if(!reverse.has(h)&&[...h].length===1&&!favorites.some(x=>x[1]===h))push('',h);
  }
 }else{
  for(const k of new Set([s,...(plain.get(fold(s))||[])]))for(const h of candidates(k))push(k,h);
 }
 return [...found.values()];
}
function diffParts(left,right){
 const a=[...left],b=[...right];let i=0,n=0;
 while(i<a.length&&a[i]===b[i])i++;
 while(n<Math.min(a.length,b.length)-i&&a[a.length-1-n]===b[b.length-1-n])n++;
 return [a,b].map(x=>[x.slice(0,i).join(''),x.slice(i,x.length-n).join(''),x.slice(x.length-n).join('')]);
}
function reading(s,m,modern){
 return s.normalize().trim().split(/\s+/).map(x=>m===3||/[^\x00-\x7f]/.test(x)?x:convert(x,m,modern)).join(' ');
}
// Browser bindings
const $=id=>document.getElementById(id);
const raw=$('raw'),editor=$('editor'),method=$('mode'),han=$('han'),modern=$('modern');
const node=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e};
function button(s,fn){const b=node('button',s);b.onclick=fn;return b}
let timer;
function say(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',3800)}
function download(name,s){
 const a=node('a');a.download=name;a.href=URL.createObjectURL(new Blob(['\uFEFF',s],{type:'text/plain;charset=utf-8'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
const sections={compose:['Soạn thảo Hán Nôm','Gõ âm Việt, chọn mặt chữ và lưu bản thảo.'],lookup:['Tra cứu hai chiều','Tìm theo âm, mặt chữ hoặc mã Unicode.'],compare:['Đối chiếu văn bản','Đọc song song hai bản và kiểm tra dị biệt.'],book:['Sổ tay của tôi','Lưu chữ thường dùng và ôn lại âm đọc.']};
function show(){
 const page=Object.hasOwn(sections,location.hash.slice(1))?location.hash.slice(1):'compose';
 for(const id of Object.keys(sections))$(id).hidden=id!==page;
 for(const a of document.querySelectorAll('nav a')){
  a.classList.toggle('current',a.hash==='#'+page);
  if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 [$('title').textContent,$('subtitle').textContent]=sections[page];
 if(page==='lookup')search();
 if(page==='book')book();
 if(page==='compare')compare();
 window.scrollTo(0,0);
}
function go(page){try{history.pushState(null,'','#'+page)}catch{location.hash=page}show()}
for(const a of document.querySelectorAll('header a'))a.onclick=e=>{e.preventDefault();go(a.hash.slice(1))};
window.onpopstate=show;
$('help').onclick=()=>$('guide').showModal();
$('licenses').onclick=()=>$('credits').showModal();
const storageKey='nomkey-v3-book';
try{favorites=parseTSV(localStorage.getItem(storageKey)||'')}catch{say('Không đọc được sổ tay. Bạn vẫn có thể gõ và xuất tệp.')}
function serialize(){return favorites.map(x=>x.join('\t')).join('\n')}
function storeBook(next){
 if(next.length>2000){say('Sổ tay chứa tối đa 2.000 mục.');return}
 favorites=next;
 try{localStorage.setItem(storageKey,serialize());say('Đã cập nhật sổ tay.')}catch{say('Chỉ lưu trong phiên này. Hãy xuất TSV trước khi đóng.')}
 update();book();
}
function star(k,v){
 if(!valid(k,v))return say('Chọn một mục có âm đọc trước khi lưu.');
 storeBook([[k,v],...favorites.filter(([a,b])=>a!==k||b!==v)]);
}
let snapshot=null,dirty=false;
function count(){
 $('length').textContent=[...editor.value].length.toLocaleString('vi')+' ký tự';
 $('undo').disabled=!snapshot;
}
function edit(s,from=editor.selectionStart,to=editor.selectionEnd){
 snapshot=[editor.value,from,to];editor.setRangeText(s,from,to,'end');dirty=true;count();
}
editor.oninput=()=>{snapshot=null;dirty=true;count()};
$('undo').onclick=()=>{
 if(!snapshot)return;
 const [s,a,b]=snapshot;editor.value=s;editor.setSelectionRange(a,b);snapshot=null;dirty=true;count();
};
let word='',list=[],selected=0;
function draw(){
 $('choice').replaceChildren(...list.map((s,i)=>{
  const b=button(s,()=>commit(s));b.title=hex(s);
  b.className=i===selected?'active':'';b.setAttribute('aria-pressed',String(i===selected));
  return b;
 }));
 $('star').disabled=!list.length;
 $('insert').disabled=!word;
 $('keep').disabled=!word;
}
function update(){
 const m=method.selectedIndex;
 raw.placeholder=['Thử vieejt nam hoặc Việt Nam','Thử vie65t nam','Thử vie^.t nam','Thử Việt Nam'][m];
 word=reading(raw.value,m,modern.checked);
 const other=reading(raw.value,m,!modern.checked);
 list=han.checked?[...new Set([...candidates(keyOf(word)),...candidates(keyOf(other))])]:[];
 selected=0;
 $('result').textContent=word||'Gợi ý mặt chữ';
 $('total').textContent=!word?'':!han.checked?'Quốc ngữ':list.length?list.length+' cách viết':'Chưa có chữ tương ứng';
 $('insert').textContent=list.length?'Chèn chữ':'Chèn văn bản';
 draw();
}
function commit(s){
 if(!s)return;
 edit(s);raw.value='';update();raw.focus();
}
function shortcuts(id,items,fn){$(id).replaceChildren(...items.map(s=>button(s,()=>fn(s))))}
shortcuts('examples',['Việt Nam','Hán Nôm','Sơn hà','Minh'],s=>{raw.value=s;update();raw.focus();raw.select()});
raw.oninput=method.onchange=han.onchange=modern.onchange=update;
$('keep').onclick=()=>commit(word);
$('insert').onclick=()=>commit(list[selected]||word);
$('star').onclick=()=>star(keyOf(word),list[selected]);
raw.onkeydown=e=>{
 if(e.isComposing)return;
 if(e.ctrlKey&&e.key===' '){han.checked=!han.checked;update()}
 else if(e.key==='Enter')commit(e.shiftKey?word:list[selected]||word);
 else if(e.key==='Escape'){raw.value='';update()}
 else if(list.length&&['ArrowDown','ArrowUp'].includes(e.key)){
  selected=(selected+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;draw();
  $('choice').children[selected].scrollIntoView({block:'nearest'});
 }else return;
 e.preventDefault();
};
$('bulk').onclick=()=>{
 let a=editor.selectionStart,b=editor.selectionEnd;
 if(a===b){a=0;b=editor.value.length}
 const s=editor.value.slice(a,b),next=convertText(s,method.selectedIndex,modern.checked);
 if(next===s)return say('Không có thay đổi. Hãy kiểm tra đoạn gõ và kiểu nhập.');
 edit(next,a,b);say('Đã chuyển sang Quốc ngữ.');
};
$('copy').onclick=async()=>{
 if(!editor.value)return say('Bản thảo trống.');
 try{await navigator.clipboard.writeText(editor.value);say('Đã sao chép.')}
 catch{editor.focus();editor.select();say('Đã chọn văn bản. Dùng lệnh Sao chép của thiết bị.')}
};
$('save').onclick=()=>{if(editor.value){download('Nomkey.txt',editor.value);dirty=false}else say('Bản thảo trống.')};
$('vertical').onclick=()=>{const v=editor.classList.toggle('vertical');$('vertical').setAttribute('aria-pressed',String(v));$('paper').classList.toggle('vertical',v)};
$('print').onclick=()=>{if(!editor.value)return say('Bản thảo trống.');$('paper').textContent=editor.value;window.print()};
$('inspect').onclick=()=>{
 const s=editor.value.substring(editor.selectionStart,editor.selectionEnd)||editor.value;
 if(!s)return say('Vui lòng nhập bản thảo trước.');
 $('query').value=[...s].slice(0,128).join('');go('lookup');
 if([...s].length>128)say('Đang tra 128 ký tự đầu. Chọn đoạn ngắn hơn để tra phần khác.');
};
window.onbeforeunload=e=>{if(dirty||raw.value){e.preventDefault();e.returnValue=''}};
function fileInput(btn,id,fn){
 $(btn).onclick=()=>$(id).click();
 $(id).onchange=async()=>{
  const file=$(id).files[0];if(!file)return;
  try{
   if(file.size>1000000)throw Error('Tệp vượt quá 1 MB.');
   const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
   fn(text);
  }catch(err){say(err.message)}
  $(id).value='';
 };
}
fileInput('open','txt',s=>{if(!editor.value||confirm('Thay bản thảo hiện tại bằng tệp?'))edit(s,0,editor.value.length)});
function tile(k,v,inBook=false){
 const box=node('div','','tile'),actions=node('div','','row');
 box.append(node('b',v,'han'),node('div',k||'Chưa có âm trong bảng tra'),node('small',hex(v)));
 actions.append(button('Chèn',()=>{go('compose');edit(v);editor.focus();say('Đã chèn vào bản thảo.')}));
 if(inBook)actions.append(button('Bỏ lưu',()=>storeBook(favorites.filter(([a,b])=>a!==k||b!==v))));
 else if(k)actions.append(button('☆ Lưu',()=>star(k,v)));
 box.append(actions);return box;
}
let hits=[],shown=0;
function more(){
 const part=hits.slice(shown,shown+36);shown+=part.length;
 $('hits').append(...part.map(([a,b])=>tile(a,b)));$('more').hidden=shown>=hits.length;
}
function search(){
 hits=lookup($('query').value);shown=0;
 $('lookupCount').textContent=$('query').value?hits.length+' kết quả · Ưu tiên âm khớp dấu, sau đó đến các âm gần giống.':'Chọn một ví dụ hoặc nhập nội dung để tra.';
 $('hits').replaceChildren();more();
}
$('more').onclick=more;$('query').oninput=search;
shortcuts('samples',['越南','漢喃','明','U+20A9B','sơn hà'],s=>{$('query').value=s;search()});
let lines=[];
function compare(){
 const a=$('left').value.split('\n'),b=$('right').value.split('\n');
 lines=Array.from({length:Math.max(a.length,b.length)},(_,i)=>[a[i]||'',b[i]||'']);
 const mark=$('diff').getAttribute('aria-pressed')==='true';
 const out=lines.slice(0,500).map(([l,r],i)=>{
  const row=node('div','','split han');row.title='Dòng '+(i+1);
  for(const [x,y,z] of diffParts(l,r)){
   const cell=node('div');cell.append(x,mark&&y?node('mark',y):y,z);row.append(cell);
  }
  return row;
 });
 $('parallel').replaceChildren(...out);
 if(lines.length>500)$('parallel').append(node('p','Xem trước 500 dòng. Tệp TSV chứa đủ các dòng.'));
}
$('left').oninput=$('right').oninput=compare;
$('diff').onclick=()=>{$('diff').setAttribute('aria-pressed',String($('diff').getAttribute('aria-pressed')!=='true'));compare()};
$('draftCompare').onclick=()=>{$('left').value=editor.value;compare()};
$('samplePair').onclick=()=>{$('left').value='越南\n山河\n國語';$('right').value='越南\n山川\n国語';compare()};
const safeCell=s=>s.replace(/[\t\r]/g,' ').replace(/^(?=\s*[=+@-])/,"'");
$('exportPair').onclick=()=>download('Doi-chieu.tsv',lines.map(row=>row.map(safeCell).join('\t')).join('\n'));
let cursor=0;
function book(){
 $('flash').hidden=true;
 $('saved').replaceChildren(...favorites.map(([a,b])=>tile(a,b,true)));
 if(!favorites.length)$('saved').append(node('p','Chọn ☆ Lưu chữ trong Bộ gõ để bắt đầu.'));
 $('quiz').disabled=$('export').disabled=!favorites.length;
}
$('quiz').onclick=()=>{
 if(!favorites.length)return;
 const [k,v]=favorites[cursor++%favorites.length],answer=node('p',k);answer.hidden=true;
 $('flash').hidden=false;
 $('flash').replaceChildren(node('b',v,'han'),answer,button('Hiện âm',()=>answer.hidden=false),button('Chữ tiếp',()=>$('quiz').click()));
};
$('export').onclick=()=>download('So-tay.tsv',serialize());
$('template').onclick=()=>download('Mau.tsv','việt nam\t越南\nminh\t明\n');
fileInput('load','tsv',s=>storeBook(parseTSV(s+'\n'+serialize())));
show();update();count();
