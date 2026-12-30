import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',route=>route.abort());
  await page.goto(new URL('./index.html',import.meta.url).href);
  await page.fill('#raw','vieejt nam');
  await page.click('#choice button');
  assert.equal(await page.inputValue('#editor'),'越南');
  for(const [label,key] of [['Cangjie','AB'],['Wubi 86','jeg'],['Song phím','mk']]){
   await page.selectOption('#mode',{label});
   await page.fill('#raw',key);
   await page.locator('#raw').press('Enter');
   assert((await page.inputValue('#editor')).endsWith('明'));
  }
  await page.click('#pad summary');
  for(const key of ['compose','lookup','compare','book']){
   await page.click('nav a[href="#'+key+'"]');
   if(key==='lookup')await page.fill('#query','越南');
   if(key==='compare')await page.click('#samplePair');
   assert(await page.isVisible('#'+key));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+width);
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close()}
