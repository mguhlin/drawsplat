// The server clock, shared with article publication, controls search discovery.
const origin = 'https://splatworks.org';
const escapeXml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function publicSitemap(baseUrls, posts, now = Date.now()) {
  const released = posts.filter(post => Number.isFinite(Date.parse(post.publishAt)) && Date.parse(post.publishAt) <= now
    && /^\/blog\/[a-z0-9-]+\/$/.test(post.path) && (!post.canonical || post.canonical === origin + post.path));
  const urls = [...new Set([...baseUrls, ...released.map(post => origin + post.path)])].sort();
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(url => '  <url><loc>' + escapeXml(url) + '</loc></url>').join('\n') + '\n</urlset>\n';
}
