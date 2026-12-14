import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
test('deployment output contains public apps and discovery but excludes server and development files',()=>{
 execFileSync('python3',['scripts/build-public-site.py'],{stdio:'pipe'});
 for(const file of ['index.html','app/whiteboard.html','splatworks/gridsplat/index.html','solutions/CipherSplat/integrity.json','solutions/pdfsplat/src/boot.js','solutions/pdfsplat/src/ocr-worker.js','solutions/clipsplat/src/main.js','wiki/faq.html','docs/district-selfhost.html','docs/ai-json-file-specifications.md','docs/release-notes/RELEASE_NOTES_v3.1.53.md','downloads/drawsplat-starter.sql','robots.txt','sitemap.xml','llms.txt']) assert.ok(existsSync('public-site/'+file),file);
 for(const file of ['server/mysql-backend/server.js','functions/_lib/scheduled-blog/generated-posts.mjs','scripts/build-public-site.py','tests/scheduled-blog.test.mjs','package-lock.json','solutions/pdfsplat/pdf-security/go.mod','solutions/pdfsplat/pdf-security/go.sum','splatworks/gridsplat/package.json','CORE_SESSION_NOTES.md']) assert.equal(existsSync('public-site/'+file),false,file);
 for(const [file,hash] of Object.entries(JSON.parse(readFileSync('solutions/CipherSplat/integrity.json','utf8')).files)){
  const target=path.normalize('public-site/solutions/CipherSplat/'+file);
  assert.equal(createHash('sha256').update(readFileSync(target)).digest('hex'),hash,target);
 }
 assert.equal(readFileSync('public-site/index.html','utf8'),readFileSync('index.html','utf8'));
});
