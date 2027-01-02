const{test,expect}=require('@playwright/test');
test('desktop previews identify the version and link each platform to the matching package',async({page})=>{
 const {repository,coreVersion,toolsVersion,apps}=require('../data/desktop-apps.json');
 await page.goto('/pages/download.html#desktop-apps');
 await page.locator('.individual-desktop>summary').click();
 const platforms={Windows:'windows-amd64-setup.exe',Mac:'macos-universal.dmg',Linux:'linux-amd64.deb'};
 for(const [selector,version,tag,products] of [
  ['.desktop-suite',coreVersion,'v'+coreVersion,[{binary:'SplatWorks-Desktop'}]],
  ['.individual-desktop',toolsVersion,'tools-v'+toolsVersion,apps],
 ]){
  const section=page.locator(selector);
  await expect(section.locator('.desktop-preview')).toContainText(version);
  await expect(section.locator('a[href="'+repository+'/releases/tag/'+tag+'"]')).toHaveCount(1);
  for(const {binary} of products)for(const [os,suffix] of Object.entries(platforms)){
   await expect(section.getByRole('link',{name:'Download '+binary+' for '+os,exact:true}))
    .toHaveAttribute('href',repository+'/releases/download/'+tag+'/'+binary+'-'+version+'-'+suffix);
  }
 }
});
for(const width of [1360,390])test('browser, desktop and Help are easy to reach at '+width+'px',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:900});await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Primary navigation',exact:true});for(const name of ['Browser apps','Desktop apps','Help'])await expect(nav.getByRole('link',{name,exact:true})).toBeVisible();
 const desktop=page.locator('main').getByRole('link',{name:'Download desktop apps',exact:true});await expect(desktop).toBeInViewport();await desktop.click();await expect(page).toHaveURL(/download(?:\.html)?#desktop-apps$/);
 await expect(page.getByRole('heading',{name:'SplatWorks Desktop',exact:true})).toBeVisible();for(const name of ['Windows','Mac','Linux'])await expect(page.getByRole('link',{name:'Download SplatWorks-Desktop for '+name,exact:true})).toBeInViewport();
 await expect(page.locator('#advanced-downloads')).not.toHaveAttribute('open','');await expect(page.locator('.individual-desktop')).not.toHaveAttribute('open','');
 await page.locator('.individual-desktop>summary').click();await expect(page.getByRole('heading',{name:'CipherSplat',exact:true}).first()).toBeVisible();
 await page.goto('/wiki/');await expect(page.getByRole('heading',{name:'How can we help?',exact:true})).toBeVisible();await expect(page.getByLabel('Search the wiki',{exact:true})).toBeVisible();await expect(page.locator('.help-reference')).not.toHaveAttribute('open','');await expect(page.locator('.help-tasks li')).toHaveCount(4);
 await page.getByLabel('Search the wiki',{exact:true}).fill('desktop');await page.getByRole('button',{name:'Search',exact:true}).click();await expect(page.locator('.wiki-results a').filter({hasText:'Use desktop apps'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('existing package fragments open the optional reference and remain usable',async({page})=>{
 await page.goto('/pages/download.html#desktop-previews');await expect(page.locator('#advanced-downloads')).not.toHaveAttribute('open','');await expect(page.getByRole('link',{name:'Download SplatWorks-Desktop for Windows',exact:true})).toBeInViewport();
 await page.goto('/pages/download.html#complete-download');await expect(page.locator('#advanced-downloads')).toHaveAttribute('open','');await expect(page.locator('#complete-download')).toBeInViewport();
 await page.goto('/pages/download.html#splatlms-download');await expect(page.locator('#advanced-downloads')).toHaveAttribute('open','');await expect(page.locator('#splatlms-download')).toBeInViewport();
});
test('primary download choices work without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(new URL('/pages/download.html',test.info().project.use.baseURL).href);await expect(page.getByRole('link',{name:'Download SplatWorks-Desktop for Windows',exact:true})).toBeVisible();await page.locator('.individual-desktop>summary').click();await expect(page.getByRole('link',{name:'Download CipherSplat for Mac',exact:true})).toBeVisible();await context.close();
});

test('the desktop download explains its current apps and the next release',async({page})=>{
 const catalog=require('../data/desktop-apps.json');await page.goto('/pages/download.html');const suite=page.locator('.desktop-suite');await expect(suite).toContainText(catalog.coreDescription);
 for(const name of ['ListSplat','GridSplat','WriteSplat','ShowSplat','LayoutSplat','PlanSplat','PDFsplat','CipherSplat'])await expect(suite.locator('.desktop-included')).toContainText(name);
 if(catalog.coreNextSteps){await expect(suite.locator('.desktop-roadmap summary').filter({hasText:'What’s planned next'})).toBeVisible();await expect(suite.locator('.desktop-roadmap')).toContainText(catalog.coreNextSteps);}
 if(catalog.corePlannedApps.length){await expect(suite.locator('.desktop-roadmap summary').filter({hasText:'Coming to SplatWorks Desktop'})).toBeVisible();for(const name of catalog.corePlannedApps)await expect(suite.locator('.desktop-roadmap')).toContainText(name);await expect(suite.locator('.desktop-roadmap')).toContainText('being integrated and tested');}
});

test('switching apps shows matching installers, sizes and checksums',async({page})=>{
 const {apps,toolsVersion,installerBytes}=require('../data/desktop-apps.json');
 await page.goto('/pages/download.html#desktop-apps');
 const panel=page.locator('.platform-panel');
 for(const app of apps){
  await panel.getByLabel('Choose an app').selectOption({label:app.name});
  await expect(panel.getByRole('status')).toContainText(app.name+' · Preview '+toolsVersion);
  for(const link of await panel.locator('.platform-downloads a').all()){
   const file=(await link.getAttribute('href')).split('/').pop();
   expect(file.startsWith(app.binary+'-'+toolsVersion)).toBeTruthy();
   if(installerBytes?.[file])await expect(link).toContainText(Math.ceil(installerBytes[file]/1000000)+' MB');
  }
  await expect(panel.getByText('Other formats and checksums')).toHaveAttribute('href',new RegExp('tools-v'+toolsVersion+'$'));
 }
 await panel.getByLabel('Choose an app').selectOption('0');
 await expect(panel.getByRole('status')).toContainText('SplatWorks Desktop');
});

test('phones offer browser apps before desktop installers and never start a download',async({browser})=>{
 const context=await browser.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14) Mobile',viewport:{width:360,height:780}});
 const page=await context.newPage();
 let downloads=0;
 page.on('download',()=>downloads++);
 await page.goto(new URL('/pages/download.html#desktop-apps',test.info().project.use.baseURL).href);
 const panel=page.locator('.platform-panel');
 await expect(panel.getByRole('link',{name:'Open browser apps on this device'})).toBeInViewport();
 await expect(panel.locator('.this-platform')).toHaveCount(0);
 await panel.getByLabel('Choose an app').selectOption({label:'ImageSplat'});
 await expect(panel.getByRole('link',{name:'Download ImageSplat for Mac'})).toContainText('DMG');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(downloads).toBe(0);
 await context.close();
});

for(const width of [360,1280])test('companion downloads and school installation at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:820});
 await page.goto('/pages/download.html');
 await page.getByRole('link',{name:/Looking for GallerySplat/}).click();
 await expect(page.locator('#companion-heading')).toBeInViewport();
 const cards=page.locator('#companion-apps article');
 await expect(cards).toHaveCount(4);
 await expect(page.locator('#gallerysplat-download a[href$=".zip"]')).toHaveCount(4);
 await expect(page.locator('#rsssplat-download a[href$=".zip"]')).toHaveCount(2);
 await expect(page.locator('#standalone-gridsplat a[href$=".zip"]')).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('link',{name:'Server installer',exact:true}).click();
 await expect(page.locator('#splatlms-download')).toBeInViewport();
 await expect(page.locator('#splatlms-download a[href$=".zip"]')).toHaveCount(1);
});
