#!/usr/bin/env python3
"""Publish runtime assets from tracked files; keep source and tooling private."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse,unquote
import json,shutil,subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
OUTPUT=ROOT/'public-site'
EXCLUDED={'apps-script','selfhost','server','functions','scripts','tests','test','node_modules','android','dist','build','test-results','playwright-report','coverage'}
SOURCE_SUFFIXES={'.ts','.tsx','.jsx','.map','.py','.pyc','.sh','.bat','.command','.php','.sql','.gs','.go','.toml','.yml','.yaml'}
PUBLIC_DOCUMENTS=set(json.loads((ROOT/'data/public-documents.json').read_text()))
MANIFESTS={'wrangler.jsonc','wrangler.json','package.json','package-lock.json','go.mod','go.sum','tsconfig.json','tsconfig.app.json','tsconfig.node.json','AGENTS.md','CLAUDE.md'}

class RuntimeReferences(HTMLParser):
 def __init__(self,relative):
  super().__init__();self.relative=relative
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  uri=attrs.get('src') if tag=='script' else attrs.get('href') if tag=='link' and attrs.get('rel') in {'stylesheet','modulepreload'} else None
  if not uri:return
  url=urlparse(urljoin('https://public-output.invalid/'+self.relative,uri))
  if url.hostname!='public-output.invalid':return
  relative=unquote(url.path).lstrip('/')
  if (ROOT/relative).is_file():assert (OUTPUT/relative).is_file(), f'Missing browser dependency: {self.relative} -> {relative}'

def public_file(relative):
 p=Path(relative)
 if p.parts[0]=='src':return False
 if relative in PUBLIC_DOCUMENTS:return True
 # Nested frontend src directories contain browser runtime JS, including the
 # PDFSplat bootstrap and OCR worker. TypeScript/build sources stay excluded.
 if any(part in EXCLUDED or part.startswith('.') for part in p.parts):return p.name=='.well-known' # individual well-known files are handled below
 if len(p.parts)==1 and p.suffix.lower()=='.md' and p.name not in {'NOTICE.md','COMMERCIAL-LICENSE.md','SECURITY.md'}:return False
 if p.name=='package.json' and p.parts[:3]==('solutions','CipherSplat','vendor'):return True
 if p.name in MANIFESTS or p.suffix.lower() in SOURCE_SUFFIXES:return False
 if p.parts[0]=='docs' and p.suffix.lower()!='.html':return relative in PUBLIC_DOCUMENTS
 if p.name.startswith(('vite.config.','vitest.config.','playwright.config.','eslint.config.')):return False
 return True

def build():
 # Only our deterministic staging directory is replaced.
 if OUTPUT.exists():shutil.rmtree(OUTPUT)
 OUTPUT.mkdir()
 files=subprocess.check_output(['git','ls-files','-z'],cwd=ROOT).decode().split('\0')
 copied=[]
 for relative in files:
  if not relative:continue
  p=Path(relative)
  well_known=p.parts[0]=='.well-known' and p.suffix not in SOURCE_SUFFIXES and not any(x in EXCLUDED for x in p.parts)
  if not public_file(relative) and not well_known:continue
  source=ROOT/p
  if not source.is_file() or source.is_symlink():continue
  dest=OUTPUT/p;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(source,dest);copied.append(relative)
 assert all((OUTPUT/name).is_file() for name in ['index.html','studio/index.html','app/whiteboard.html','sitemap.xml','robots.txt','llms.txt','_headers','_routes.json'])
 for tool in json.loads((ROOT/'data/drawsplat-tools.json').read_text())['tools']:
  url=tool['url']
  if not url.startswith('/'):continue
  target=url.lstrip('/')+('index.html' if url.endswith('/') else '')
  assert (OUTPUT/target).is_file(), 'Missing runtime entry: '+target
 for relative in copied:assert not any(part in EXCLUDED for part in Path(relative).parts),relative
 for page in OUTPUT.rglob('*.html'):
  RuntimeReferences(page.relative_to(OUTPUT).as_posix()).feed(page.read_text(errors='replace'))
 print('Public deployment:',len(copied),'runtime files; development and server source excluded.')
 return copied
if __name__=='__main__':build()
