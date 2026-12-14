import urls from '../data/search-discovery.json';
import {posts} from './_lib/scheduled-blog/generated-posts.mjs';
import {publicSitemap} from './_lib/search-sitemap.mjs';
export const onRequest = ({request}) => new Response(request.method === 'HEAD' ? null : publicSitemap(urls, posts), {
  headers: {'Content-Type':'application/xml; charset=utf-8', 'Cache-Control':'no-store, no-transform', 'X-Content-Type-Options':'nosniff'}
});
