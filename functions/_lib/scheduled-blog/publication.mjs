// Server-clock publication gates; no query parameter or browser clock can reveal a future post.
const noCache={'Cache-Control':'no-store, no-transform','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const policy="default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
const respond=(body,type,status=200,extra={})=>new Response(body,{status,headers:{...noCache,'Content-Type':type,...extra}});
export function privateSourceResponse(request){
 let path=new URL(request.url).pathname;
 // Match decoded path aliases before an origin/cache can serve a source file.
 try {for(let n=0;n<3;n++){const decoded=decodeURIComponent(path);if(decoded===path)break;path=decoded;}} catch {return respond('Not found','text/plain; charset=utf-8',404,{'X-Robots-Tag':'noindex'});}
 path=path.replace(/\\/g,'/');
 const blocked=/^\/(?:apps-script|selfhost|server|functions|scripts|tests|src|node_modules)(?:\/|$)/i.test(path)
  || /(?:^|\/)(?:\.git|\.env(?:\.[^/]*)?)(?:\/|$)/i.test(path)
  || (/\/package(?:-lock)?\.json$/i.test(path) && !path.startsWith('/solutions/CipherSplat/vendor/'));
 return blocked?respond(request.method==='HEAD'?null:'Not found','text/plain; charset=utf-8',404,{'X-Robots-Tag':'noindex'}):null;
}
export async function scheduledBlog(context,posts,now=Date.now()){
 const url=new URL(context.request.url),path=url.pathname,live=posts.filter(p=>Number.isFinite(Date.parse(p.publishAt))&&Date.parse(p.publishAt)<=now);
 if(!['GET','HEAD'].includes(context.request.method))return respond('Method not allowed','text/plain; charset=utf-8',405,{'Allow':'GET, HEAD'});
 let response;
 if(path==='/blog/publication-schedule.json'){
  const future=posts.map(p=>Date.parse(p.publishAt)).filter(t=>Number.isFinite(t)&&t>now).sort((a,b)=>a-b);
  response=respond(JSON.stringify({version:1,nextPublishAt:future.length?new Date(future[0]).toISOString():null,published:live.map(p=>p.path)}),'application/json; charset=utf-8');
 }else if(path==='/blog/drawsplat.rss'){
  const headers=new Headers(context.request.headers);for(const key of ['if-none-match','if-modified-since','range','if-range'])headers.delete(key);
  const original=await context.next(new Request(context.request,{method:'GET',headers}));if(!original.ok)return original;let xml=await original.text();
  if(!xml.includes('</channel>'))return respond('Feed unavailable','text/plain; charset=utf-8',502);
  // Remove canonical and retired source copies even before publication so an
  // upstream snapshot cannot disclose a future article or duplicate a move.
  const aliases=new Set(posts.flatMap(post=>[post.url,post.canonical,post.sourceUrl].filter(Boolean)));
  const items=[...xml.matchAll(/<item\b[^>]*>[\s\S]*?<\/item>/g)].map(match=>match[0]).filter(item=>!aliases.has(item.match(/<link>([^<]+)<\/link>/)?.[1]));
  items.push(...live.map(post=>post.rssItem));
  const stamp=item=>Date.parse(item.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1]||'')||0;
  items.sort((a,b)=>stamp(b)-stamp(a));
  xml=xml.replace(/<item\b[^>]*>[\s\S]*?<\/item>/g,'').replace('</channel>',items.join('')+'</channel>');
  response=respond(xml,'application/rss+xml; charset=utf-8');
 }else{
  const post=posts.find(p=>[p.path,p.path.slice(0,-1),p.path.slice(0,-1)+'.html'].includes(path));
  if(!post)return context.next();
  if(!live.includes(post))response=respond('Not found','text/plain; charset=utf-8',404,{'X-Robots-Tag':'noindex'});
  else if(path!==post.path)response=respond(null,'text/plain',308,{'Location':post.path+url.search});
  else response=respond(post.html,'text/html; charset=utf-8',200,{'Content-Security-Policy':policy,'Strict-Transport-Security':'max-age=31536000','Permissions-Policy':'geolocation=(), payment=(), usb=()'});
 }
 return context.request.method==='HEAD'?new Response(null,{status:response.status,headers:response.headers}):response;
}
