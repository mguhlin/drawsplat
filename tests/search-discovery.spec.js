const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

test('all submitted pages exist and describe the preferred canonical domain', async () => {
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  expect(urls.length).toBeGreaterThan(100);
  expect(new Set(urls).size).toBe(urls.length);
  expect(xml).not.toMatch(/lastmod|\/admin\/|\/server\/|\/functions\/|\/tests\//);
  for (const url of urls) {
    const parsed = new URL(url);
    expect(parsed.origin).toBe('https://splatworks.org');
    expect(parsed.search).toBe('');
    expect(parsed.pathname).not.toMatch(/\.html$/);
    const file = path.join(process.cwd(), parsed.pathname.endsWith('/') ? parsed.pathname + 'index.html' : parsed.pathname + '.html');
    const html = fs.readFileSync(file, 'utf8');
    expect(html.match(/rel="canonical"/g)?.length, url).toBe(1);
    expect(html).toContain(`rel="canonical" href="${url}"`);
    expect(html).not.toMatch(/name="robots" content="[^"]*noindex/);
    const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1])).find(data => data['@graph']);
    expect(graph['@graph'].some(node => node['@id'] === url + '#webpage')).toBeTruthy();
    expect(JSON.stringify(graph)).not.toMatch(/dateModified|generated on|last updated/i);
  }
});

test('the full app directory works without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:390,height:844}});
  const page = await context.newPage();
  await page.goto('/studio/');
  await expect(page.getByRole('heading',{name:'Browse all apps and games'})).toBeVisible();
  const directory = page.locator('section[aria-labelledby="tool-directory-heading"]');
  for (const name of ['DrawSplat Whiteboard', 'WriteSplat', 'ShowSplat', 'GridSplat', 'VideoSplat']) {
    await expect(directory.getByRole('link',{name,exact:true})).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
  await context.close();
});

test('whiteboard markup identifies the free application and real creator', async ({request}) => {
  const html = await (await request.get('/app/whiteboard.html')).text();
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const app = data['@graph'].find(node => node['@type'] === 'WebApplication');
  expect(app.name).toBe('DrawSplat Whiteboard');
  expect(app.offers.price).toBe('0');
  expect(app.creator['@id']).toBe('https://mguhlin.org/#miguel-guhlin');
});


test('scheduled articles enter the sitemap only at their server release time', async () => {
  const {publicSitemap} = await import('../functions/_lib/search-sitemap.mjs');
  const base = ['https://splatworks.org/'];
  const posts = [
    {path:'/blog/released/',publishAt:'2020-01-01T00:00:00Z'},
    {path:'/blog/future/',publishAt:'2099-01-01T00:00:00Z'},
    {path:'/blog/invalid/',publishAt:'invalid'},
    {path:'/blog/elsewhere/',publishAt:'2020-01-01',canonical:'https://example.org/article/'}
  ];
  const before = publicSitemap(base, posts, Date.parse('2098-12-31T23:59:59Z'));
  expect(before).toContain('/blog/released/');
  expect(before).not.toMatch(/future|invalid|elsewhere|lastmod/);
  const atRelease = publicSitemap(base, posts, Date.parse('2099-01-01T00:00:00Z'));
  expect(atRelease).toContain('/blog/future/');
});
