import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=process.cwd();
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const bundle=async(contents,sourcefile)=>Buffer.from((await build({absWorkingDir:root,stdin:{contents,resolveDir:root,sourcefile},bundle:true,platform:'browser',format:'iife',target:['es2024','safari17.4'],minify:true,legalComments:'eof',write:false,external:['node:*','@napi-rs/canvas'],logLevel:'silent'})).outputFiles[0].contents);
const worker=await bundle("import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.mjs'; globalThis.pdfjsWorker=worker;",'pdf-worker-entry.js');
// A cached response can retain an older isolation policy even when its bytes
// are identical. Include the worker's header rules in its request fingerprint.
const workerPolicy=fs.readFileSync('_headers','utf8').match(/^\/vendor\/pdf\.worker\.min\.js\n(?:[ \t].*(?:\n|$))*/m)?.[0]||'';
const workerHash=digest(Buffer.concat([worker,Buffer.from(workerPolicy)])).slice(0,12);
const pdf=await bundle(`import * as pdf from 'pdfjs-dist/legacy/build/pdf.mjs';
 const base=new URL('.',document.currentScript.src);
 pdf.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.js?v=${workerHash}',base).href;
 const defaults={cMapUrl:new URL('pdf-assets/cmaps/',base).href,cMapPacked:true,standardFontDataUrl:new URL('pdf-assets/standard_fonts/',base).href,wasmUrl:new URL('pdf-assets/wasm/',base).href};
 const compatiblePages=new WeakSet();
 globalThis.pdfjsLib={...pdf,getDocument(source){
  const params=typeof source==='string'||source instanceof URL?{url:source}:source instanceof ArrayBuffer||ArrayBuffer.isView(source)?{data:source}:source;
  const workerURL=new URL(pdf.GlobalWorkerOptions.workerSrc,document.baseURI);
  if(workerURL.pathname.endsWith('/pdf.worker.min.js')&&workerURL.origin===base.origin){workerURL.searchParams.set('v','${workerHash}');pdf.GlobalWorkerOptions.workerSrc=workerURL.href;}
  const task=pdf.getDocument({...defaults,...params,isEvalSupported:false});
  const ready=task.promise.then(document=>{
   const getPage=document.getPage.bind(document);
   document.getPage=(...args)=>getPage(...args).then(page=>{
    if(compatiblePages.has(page))return page;compatiblePages.add(page);
    const getViewport=page.getViewport.bind(page);
    page.getViewport=(...options)=>{
     const viewport=getViewport(...options);
     if(typeof viewport.convertToViewportRectangle!=='function')viewport.convertToViewportRectangle=rect=>{
      const t=viewport.transform;const point=(x,y)=>[x*t[0]+y*t[2]+t[4],x*t[1]+y*t[3]+t[5]];
      return [...point(rect[0],rect[1]),...point(rect[2],rect[3])];
     };
     return viewport;
    };
    return page;
   });
   if(typeof document.destroy!=='function')Object.defineProperty(document,'destroy',{value:()=>task.destroy(),configurable:true});
   return document;
  });
  Object.defineProperty(task,'promise',{value:ready,configurable:true});
  return task;
 }};`,'pdf-browser-entry.js');
const mermaid=await bundle("import mermaid from 'mermaid'; globalThis.mermaid=mermaid;",'mermaid-browser-entry.js');
const files={'vendor/pdf.min.js':pdf,'vendor/pdf.worker.min.js':worker,'vendor/mermaid.min.js':mermaid};
for(const [name,bytes] of Object.entries(files))fs.writeFileSync(name,bytes);
for(const folder of ['cmaps','standard_fonts','wasm'])fs.cpSync(path.join('node_modules/pdfjs-dist',folder),path.join('vendor/pdf-assets',folder),{recursive:true});
for(const [source,target] of [['node_modules/pdfjs-dist/LICENSE','vendor/pdfjs-LICENSE.txt'],['node_modules/mermaid/LICENSE','vendor/mermaid-LICENSE.txt'],['node_modules/dompurify/LICENSE','vendor/mermaid-DOMPurify-LICENSE.txt']])fs.copyFileSync(source,target);
const hashes=Object.fromEntries(Object.entries(files).map(([name,bytes])=>[name,digest(bytes)]));
const versions=Object.fromEntries(['pdfjs-dist','mermaid','dompurify'].map(name=>[name,JSON.parse(fs.readFileSync('node_modules/'+name+'/package.json')).version]));
fs.writeFileSync('vendor/browser-libraries.json',JSON.stringify({versions,sha256:hashes},null,2)+'\n');
// New request URLs bypass older browser/HTTP caches without touching drafts.
const targets=['app/whiteboard.html',...fs.readdirSync('languages').filter(name=>name.endsWith('.html')).map(name=>'languages/'+name),'solutions/mermaid/index.html','solutions/pdfsplat/index.html','assets/js/app.js'];
for(const name of targets){let text=fs.readFileSync(name,'utf8');for(const lib of ['pdf.min.js','mermaid.min.js']){
 const version=hashes['vendor/'+lib].slice(0,12);
 const escaped=lib.replaceAll('.','\\.');
 text=text.replace(new RegExp('(vendor/'+escaped+')(?:\\?v=[a-zA-Z0-9_-]+)?(?=["\'])','g'),'$1?v='+version);
 }fs.writeFileSync(name,text);}
const sw='sw.js';fs.writeFileSync(sw,fs.readFileSync(sw,'utf8').replace(/const CACHE = '[^']+';/,"const CACHE = 'drawsplat-v3.1.52-security-libraries-2';"));
console.log('Built reviewed browser libraries:',JSON.stringify(versions));
