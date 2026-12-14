const {test,expect}=require('@playwright/test');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {PDFDocument}=require('../solutions/pdfsplat/vendor/pdf-lib.min.js');

// Apply the deployment's actual header rules, which a plain local HTTP server
// does not serve. This catches worker-policy failures before publication.
function deploymentHeaders(pathname){
 const headers={};let matches=false;
 for(const line of readFileSync(resolve(__dirname,'../_headers'),'utf8').split('\n')){
  if(!line.trim()||line.trimStart().startsWith('#'))continue;
  if(line.startsWith('/')){
   const pattern='^'+line.trim().split('*').map(part=>part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$';
   matches=new RegExp(pattern).test(pathname);continue;
  }
  if(matches){const colon=line.indexOf(':');if(colon>0){const key=line.slice(0,colon).trim().toLowerCase(),value=line.slice(colon+1).trim();headers[key]=headers[key]?headers[key]+', '+value:value;}}
 }
 return headers;
}
test('PDF import uses a real worker under the published isolation and script policies',async({page})=>{
 for(const pattern of ['**/solutions/pdfsplat/','**/vendor/pdf.worker.min.js*'])await page.route(pattern,async route=>{
  const response=await route.fetch();
  await route.fulfill({response,headers:{...response.headers(),...deploymentHeaders(new URL(route.request().url()).pathname)}});
 });
 const messages=[];page.on('console',message=>messages.push(message.text()));
 const worker=page.waitForEvent('worker');
 await page.goto('/solutions/pdfsplat/');
 const doc=await PDFDocument.create();doc.addPage([200,200]).drawText('Local PDF');
 await page.locator('#fileInput').setInputFiles({name:'local.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
 await expect(page.locator('#status')).toContainText('local.pdf opened.');
 await expect(page.locator('#pdfCanvas')).toBeVisible();
 expect((await worker).url()).toContain('/vendor/pdf.worker.min.js');
 expect(messages.filter(message=>/fake worker|Content Security Policy|violates.*script-src/i.test(message))).toEqual([]);
});
test('whiteboard receives the patched PDF engine and diagram sanitizer',async({page})=>{
 await page.goto('/app/whiteboard.html');
 await expect.poll(()=>page.evaluate(()=>window.pdfjsLib?.version)).toBe('6.5.438');
 const result=await page.evaluate(async()=>{
  mermaid.initialize({startOnLoad:false,securityLevel:'strict'});
  return (await mermaid.render('security-diagram','flowchart LR; A[Start] --> B[Done]; click A href "javascript:alert(1)"')).svg;
 });
 expect(result).toContain('<svg');expect(result).not.toMatch(/(?:href|xlink:href)=["']javascript:/i);
});
