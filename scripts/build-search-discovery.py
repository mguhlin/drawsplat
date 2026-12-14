#!/usr/bin/env python3
"""Build public discovery from the tool registry and curated support index.

Run after wiki generation. Never walk source folders or scheduled/private content.
Canonical URLs follow Cloudflare Pages' extensionless HTML routes; local links
retain filenames for downloaded/static installations.
"""
from pathlib import Path
from html import escape
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://splatworks.org'
PERSON = 'https://mguhlin.org/#miguel-guhlin'
START, END = '<!-- search-discovery:start -->', '<!-- search-discovery:end -->'
check = '--check' in sys.argv
changed = []


def write(file, text):
    if file.exists() and file.read_text() == text:
        return
    changed.append(str(file.relative_to(ROOT)))
    if not check:
        file.write_text(text)


def canonical(file):
    path = '/' + str(file.relative_to(ROOT))
    if path.endswith('/index.html'):
        return path[:-10]
    return path.removesuffix('.html')


def target(url):
    file = ROOT / url.lstrip('/')
    return file / 'index.html' if url.endswith('/') else file


registry = json.loads((ROOT / 'data/drawsplat-tools.json').read_text())['tools']
index = (ROOT / 'assets/js/support-index.js').read_text()
guides = json.loads(index.split('window.DrawSplatWikiIndex = ', 1)[1].strip().removesuffix(';'))
entries = {
    ROOT / 'index.html': ('SplatWorks | Free classroom apps and DrawSplat whiteboard', 'Free office apps, creative tools, classroom games, and the DrawSplat interactive whiteboard by Miguel Guhlin. Use browser apps or explore desktop and school hosting options.'),
    ROOT / 'blog/index.html': ('SplatWorks Blog | Classroom ideas and app guides', 'Classroom examples, app walkthroughs, and practical ways to use SplatWorks and the DrawSplat whiteboard.'),
    ROOT / 'studio/index.html': ('SplatWorks Studio | Find free classroom apps and tools', 'Find SplatWorks apps by task: draw on a whiteboard, write documents, make slides, build spreadsheets, edit media, and create classroom activities.'),
}
apps = {}
for tool in registry:
    if not tool['url'].startswith('/') or tool['url'].startswith(('/admin/', '/server/', '/functions/')):
        continue
    file = target(tool['url'])
    if file.is_file():
        entries.setdefault(file, (tool['name'] + ' | SplatWorks', tool['description']))
        if tool['url'].startswith(('/app/', '/solutions/', '/splatworks/', '/games/')):
            apps[file] = tool
for guide in guides:
    file = ROOT / guide['path']
    if guide['path'].startswith(('wiki/', 'guides/', 'pages/', 'schools/', 'docs/')) and file.is_file():
        entries.setdefault(file, (guide['title'] + ' | SplatWorks', guide['description']))

# Canonical policy aliases and deliberate noindex pages are never submitted.
for file in list(entries):
    source = file.read_text()
    if re.search(r'<meta\b[^>]*name=["\']robots["\'][^>]*content=["\'][^"\']*noindex', source, re.I):
        del entries[file]
        continue
    old = re.search(r'<link\b[^>]*rel=["\']canonical["\'][^>]*href=["\']([^"\']+)', source, re.I)
    if old and old[1].startswith(ORIGIN) and old[1] != ORIGIN + canonical(file):
        # Normalize only the .html/index.html spelling of this same document.
        path = old[1][len(ORIGIN):]
        if path.rstrip('/') not in {canonical(file).rstrip('/'), '/' + str(file.relative_to(ROOT)).removesuffix('.html').rstrip('/'), '/' + str(file.relative_to(ROOT))}:
            del entries[file]

for file, (title, description) in entries.items():
    source = file.read_text()
    source = re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\n?', '', source, flags=re.S)
    source = re.sub(r'<link\b[^>]*rel=["\'](?:canonical|describedby)["\'][^>]*>', '', source, flags=re.I)
    source = re.sub(r'<meta\b[^>]*(?:name=["\'](?:description|twitter:[^"\']+)["\']|property=["\']og:[^"\']+["\'])[^>]*>', '', source, flags=re.I)
    # Keep app titles/version UI intact; use a descriptive title for entry pages.
    if file in {ROOT / 'index.html', ROOT / 'studio/index.html'}:
        source = re.sub(r'<title>.*?</title>', '<title>' + escape(title) + '</title>', source, count=1, flags=re.S)
    url = ORIGIN + canonical(file)
    graph = [
        {'@type': 'Person', '@id': PERSON, 'name': 'Miguel Guhlin', 'url': 'https://mguhlin.org/about/', 'affiliation': {'@type': 'Organization', '@id': 'https://nepantlainnovation.com/#organization', 'name': 'Nepantla Innovation', 'url': 'https://nepantlainnovation.com/'}},
        {'@type': 'WebSite', '@id': ORIGIN + '/#website', 'name': 'SplatWorks', 'url': ORIGIN + '/', 'description': entries[ROOT / 'index.html'][1], 'publisher': {'@id': PERSON}, 'inLanguage': 'en'},
        {'@type': 'CollectionPage' if file == ROOT / 'studio/index.html' else 'WebPage', '@id': url + '#webpage', 'url': url, 'name': title, 'description': description, 'isPartOf': {'@id': ORIGIN + '/#website'}, 'inLanguage': 'en'},
    ]
    if file in apps:
        tool = apps[file]
        graph[2]['mainEntity'] = {'@id': url + '#app'}
        graph.append({'@type': 'WebApplication', '@id': url + '#app', 'name': tool['name'], 'url': url, 'description': tool['description'], 'applicationCategory': 'EducationalApplication', 'operatingSystem': 'Web browser', 'creator': {'@id': PERSON}, 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'url': url}})
    if file == ROOT / 'studio/index.html':
        graph[2]['mainEntity'] = {'@type': 'ItemList', 'numberOfItems': len(apps), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': tool['name'], 'url': ORIGIN + canonical(path)} for i, (path, tool) in enumerate(sorted(apps.items(), key=lambda item: item[1]['name']))]}
    data = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    image = ORIGIN + '/assets/brand/SplatWorks_logo.png'
    head = [START, '<link rel="canonical" href="' + url + '">', '<link rel="describedby" type="text/plain" href="' + ORIGIN + '/llms.txt">', '<meta name="description" content="' + escape(description, quote=True) + '">', '<meta name="robots" content="index,follow,max-image-preview:large">']
    for name, value in {'og:site_name': 'SplatWorks', 'og:type': 'website', 'og:title': title, 'og:description': description, 'og:url': url, 'og:image': image, 'og:image:alt': 'SplatWorks classroom tools', 'twitter:card': 'summary', 'twitter:title': title, 'twitter:description': description, 'twitter:image': image}.items():
        head.append('<meta ' + ('property' if name.startswith('og:') else 'name') + '="' + name + '" content="' + escape(value, quote=True) + '">')
    head.extend(['<script type="application/ld+json">' + data + '</script>', END])
    source = source.replace('</head>', '\n'.join(head) + '\n</head>', 1)
    if file == ROOT / 'studio/index.html':
        start, end = '<!-- tool-directory:start -->', '<!-- tool-directory:end -->'
        source = re.sub(re.escape(start) + r'.*?' + re.escape(end), '', source, flags=re.S)
        links = ''.join('<li><a href="' + escape('../' + str(path.relative_to(ROOT)), quote=True) + '">' + escape(tool['name']) + '</a> — ' + escape(tool['description']) + '</li>' for path, tool in sorted(apps.items(), key=lambda item: item[1]['name']))
        source = source.replace('</main>', start + '<section aria-labelledby="tool-directory-heading"><h2 id="tool-directory-heading">Browse all apps and games</h2><p>Use the search above or follow a direct link below. Browser-only work needs no account; connected school features require school setup.</p><ul>' + links + '</ul></section>' + end + '</main>', 1)
    source = '\n'.join(line.rstrip() for line in source.split('\n'))
    write(file, source)

urls = sorted({ORIGIN + canonical(file) for file in entries})
write(ROOT / 'data/search-discovery.json', json.dumps(urls, indent=2) + '\n')
write(ROOT / 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join('  <url><loc>' + escape(url) + '</loc></url>' for url in urls) + '\n</urlset>\n')
# One shared group keeps the same private-path rules for every search crawler.
write(ROOT / 'robots.txt', '# Public apps and documentation may be indexed, including by AI search.\nUser-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /server/\nDisallow: /functions/\nDisallow: /api/\nDisallow: /tests/\nDisallow: /test-results/\nSitemap: ' + ORIGIN + '/sitemap.xml\n')
lines = ['# SplatWorks and DrawSplat', '', '> Free classroom software by Miguel Guhlin: office apps, creative tools, games, and the DrawSplat interactive whiteboard.', '', 'Canonical site: ' + ORIGIN + '/', 'SplatWorks is the ecosystem; DrawSplat is its whiteboard. The source repository is named drawsplat.', 'DrawSplat.org remains usable. Browser drafts are separate on each domain: export a project on the original domain before opening it elsewhere.', '', '## Start here', '', '- [App directory](' + ORIGIN + '/studio/): Search by task or browse the permanent HTML app list.', '- [About Miguel Guhlin](https://mguhlin.org/about/): Creator and professional background.', '- [Nepantla Innovation](https://nepantlainnovation.com/): Independent professional learning and education resources.', '', '## Apps and games', '']
lines.extend('- [' + tool['name'] + '](' + ORIGIN + canonical(path) + '): ' + tool['description'] for path, tool in sorted(apps.items(), key=lambda item: item[1]['name']))
lines.extend(['', '## Guides and school setup', ''])
lines.extend('- [' + title + '](' + ORIGIN + canonical(file) + '): ' + description for file, (title, description) in sorted(entries.items()) if file not in apps and file not in {ROOT / 'index.html', ROOT / 'studio/index.html'})
lines.extend(['', '## Saving and privacy', '', 'Browser-only work needs no account. Export editable project files to keep a backup. Optional school saving, collaboration, cloud connections, and AI features have their own setup and privacy requirements; consult the linked guides and policies. School use requires the district’s deployment and privacy review.', '', 'This reading guide supplements the visible website and sitemap. It does not promise search placement or AI citations.', ''])
write(ROOT / 'llms.txt', '\n'.join(lines))
if check and changed:
    raise SystemExit('Discovery output needs rebuilding: ' + ', '.join(changed))
print(f'Search discovery: {len(entries)} canonical pages, {len(apps)} apps, {len(changed)} files ' + ('need changes' if check else 'updated'))
