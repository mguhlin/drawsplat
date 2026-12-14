# SplatWorks v3.1.53 — security and discovery

The browser website and self-host packages share maintained browser libraries:
PDF.js 6.5.438, Mermaid 12.4.1 and DOMPurify 3.5.1. PDF parsing disables code
evaluation. The PDF worker, CMaps, fonts, WASM assets and upstream notices ship
together. Worker request versions also account for their isolation headers.

GridSplat and media application dependency locks contain compatible fixes for
known archive, path-matching and WebSocket advisories. GridSplat retains its
ExcelJS API; normal and streaming spreadsheet interchange and ZIP containment
have regression checks. Browser apps retain local editing, project files and
exports. Native desktop editions are versioned separately. Native builds and the embedded
PDF password engine use Go 1.27.5 with its standard-library security fixes.

The public Pages deployment excludes server code, private configuration and
build inputs while retaining browser runtime JavaScript. Its build validates
local script and stylesheet references. Self-host source packages intentionally
include their required backend and build sources; use the supplied server and
installation guidance to keep private files outside the public webroot.

SplatWorks.org is the preferred search domain. Canonical links, crawlable app
navigation, structured metadata, sitemaps and an AI reading guide describe the
shared ecosystem. Scheduled articles remain withheld until their release time.

## Updating an installed copy

Export browser-local projects and back up server data and private settings.
Extract the entire replacement ZIP, retain its shared folders and launchers,
and preserve your configured backend secrets. Do not expose source/configuration
folders by serving the entire district source tree as a static directory.
Reinstall locked backend dependencies and restart an existing Node service to
apply server dependency fixes. Verify the SHA-256 checksum before installing.

The download page identifies the exact browser and native versions. Earlier
archives remain in GitHub release history and retain their original contents.
A browser deployment cannot patch an already downloaded ZIP or native installer.

These fixes and automated checks address a defined scope. They do not establish
immunity from attacks, validate every hosting account control, or replace
institution-specific review. Native signing and physical-device qualification
remain separate from automated build and package verification.
