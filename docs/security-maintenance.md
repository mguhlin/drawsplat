# Security maintenance

The public Cloudflare Pages build runs `python3 scripts/build-public-site.py` and
publishes `public-site/`. It copies tracked runtime assets and leaves server
source, development files, lockfiles and internal root notes outside the static
site. Pages Functions remain server-side at the project root. The source guard
keeps browser runtime JavaScript in nested frontend `src` folders available;
the output builder validates local script and stylesheet dependencies. It
also denies server/tooling paths and root dependency manifests before cached
assets can answer. Keep its invocation routes synchronized through
`scripts/build-scheduled-blog.py`.

GridSplat retains ExcelJS 4.4 and its compatible archiver API. Targeted overrides
patch minimatch, glob and unzipper without installing npm audit's proposed old
ExcelJS release or an incompatible ESM archiver. Spreadsheet interchange,
streaming output and ZIP containment tests are in
`tests/grid-dependency-security.test.cjs`. Media apps scope the maintained tar
release to the ONNX Node installer; browser subtitle engines retain their
existing APIs.

Run the existing dependency-audit workflow for every locked tree. The public
output job checks that apps and discovery survive while source files stay out.
Run `node --test tests/public-deployment.test.mjs tests/scheduled-blog.test.mjs
 tests/classroom-blog.test.mjs` and the GridSplat security test after installing
its locked dependencies. Check privacy controls and search discovery after any
app rebuild. Preserve older hashed assets needed by cached app entries.

This is scoped hardening and known-advisory checking, not a claim of immunity to
attacks. Hosting account security, independently hosted district services and
third-party integrations require their own access and operational review.

Vendored PDF.js and Mermaid are rebuilt with `node scripts/build-browser-libraries.mjs`
from the root lockfile. The Mermaid build includes the locked DOMPurify instead
of an upstream prebuilt copy. PDF.js retains the classic browser globals used
by the apps, supplies local font/CMap/WASM assets, disables code evaluation, and
keeps main/worker request versions paired. Retain upstream license notices.
The security workflow verifies these bundles are reproducible before publishing.
Keep the shared PDF worker's `require-corp` response policy in `_headers` so
PDFSplat can load it from its isolated document. The browser-library test applies
the deployment header rules to verify real-worker import; run it alongside the
PDFSplat links, thumbnails and direct-file tests. Standalone PDFSplat packages
include the local PDF font, CMap and WASM assets and their license notices.
