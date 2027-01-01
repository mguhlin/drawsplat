const { test, expect } = require("@playwright/test");

test("homepage routes natural-language intent to the right tools", async ({
  page,
}) => {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "SplatWorks™", exact: true }),
  ).toBeVisible();
  await page.locator("#homeSearch").fill("I need to make slides");
  await expect(page.locator("#homeSearchResults")).toBeVisible();
  await expect(
    page
      .locator("#homeSearchResults")
      .getByRole("link", { name: /ShowSplat/ })
      .first(),
  ).toBeVisible();
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(nav.getByRole('link',{name:'Browser apps',exact:true})).toHaveAttribute('href','studio/index.html');
  await expect(nav.getByRole('link',{name:'Desktop apps',exact:true})).toHaveAttribute('href','pages/download.html#desktop-apps');
  await page.locator('#homeSearch').press('Escape');
  await expect(page.locator('#homeSearchResults')).toBeHidden();
  expect(errors).toEqual([]);
});

test("Studio searches aliases, filters functions, and saves favorites locally", async ({
  page,
}) => {
  await page.goto("/studio/");
  await expect(page.locator(".ds-tool-card")).toHaveCount(require("../data/drawsplat-tools.json").tools.length);
  await page.locator("#toolSearch").fill("photo editor");
  await expect(page.locator(".ds-tool-card h3").first()).toHaveText(
    "ImageSplat™",
  );
  await page.locator(".ds-tool-card").first().locator(".ds-favorite").click();
  await expect(page.locator("#favoritesShelf")).toBeVisible();
  await page.reload();
  await expect(page.locator("#favoritesShelf")).toContainText(
    "ImageSplat™",
  );
  await page.locator("#toolSearch").fill("");
  await page.locator('#categoryFilters [data-category="games"]').click();
  const resultCount = await page.locator(".ds-tool-card").count();
  expect(resultCount).toBeGreaterThan(10);
  expect(resultCount).toBeLessThan(57);
});

test("Studio consolidates legacy graph tools under GraphSplat", async ({
  page,
}) => {
  await page.goto("/studio/?category=data");
  await expect(
    page.locator('.ds-tool-card[data-id="graphsplat"] h3'),
  ).toHaveText("GraphSplat");
  await expect(
    page.locator('.ds-tool-card[data-id="graph-maker"]'),
  ).toHaveCount(0);
  await expect(
    page.locator('.ds-tool-card[data-id="picture-graph"]'),
  ).toHaveCount(0);
  await expect(page.locator("#resultStatus")).not.toContainText("can't access");
});

test("Studio accepts category deep links", async ({ page }) => {
  await page.goto("/studio/?category=data&q=graph");
  await expect(page.locator("#toolSearch")).toHaveValue("graph");
  await expect(page.getByRole("button", { name: /Data/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".ds-tool-card h3").first()).toContainText(
    /Graph|Chart|Grid/,
  );
});

test("Studio presents recent tools as a compact three-column link list", async ({
  page,
}) => {
  await page.goto("/studio/");
  await page.evaluate(() =>
    localStorage.setItem(
      "drawsplat.recents",
      JSON.stringify(["pdfsplat", "qrsplat", "graphsplat", "videosplat"]),
    ),
  );
  await page.reload();
  await expect(page.locator("#recentsShelf .ds-tool-card")).toHaveCount(0);
  await expect(page.locator("#recentsShelf .ds-recent-links a")).toHaveCount(4);
  await expect(page.locator("#recentsShelf")).toContainText("GraphSplat");
  await expect(page.locator("#recentsShelf")).toHaveCSS(
    "grid-column-start",
    "1",
  );
});

test("major apps expose the shared app launcher", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('drawsplat.entryRole','teacher');
    localStorage.setItem('drawsplat.welcomed','1');
    localStorage.setItem('drawsplat.consent.accepted','1');
    localStorage.setItem('drawsplat.lastStartupTipDate',new Date().toISOString().slice(0,10));
  });
  for (const url of [
    "/app/whiteboard.html",
    "/solutions/pdfsplat/",
    "/splatworks/gridsplat/",
  ]) {
    await page.goto(url);
    if (url.includes('gridsplat')) {
      await expect(page.locator('[data-ds-app-launcher]')).toBeHidden();
      await page.getByRole('button', {name:'New Sheet'}).click();
    }
    const welcome = page.getByRole("button", { name: "Got it" });
    await welcome.waitFor({ state: "visible", timeout: 4000 }).catch(() => {});
    if (await welcome.isVisible()) await welcome.click();
    await page.getByRole("button", { name: "Open DrawSplat apps" }).click();
    await expect(
      page.getByRole("dialog", { name: "What do you want to do?" }),
    ).toBeVisible();
    await page.getByRole("dialog").getByRole("searchbox").fill("spreadsheet");
    await expect(
      page.getByRole("dialog").getByRole("link", { name: /GridSplat/ }),
    ).toBeVisible();
  }
});

test('guestbook stays compact after homepage tools and school resources',async({page})=>{
 for(const width of [1360,390]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  const guestbook=page.locator('#guestbook');
  await expect(guestbook.locator('img')).toHaveCount(0);
  await expect(guestbook.getByRole('link',{name:'Sign the guestbook',exact:true})).toHaveAttribute('target','_blank');
  expect(await guestbook.evaluate(el=>el.previousElementSibling.classList.contains('institutional'))).toBeTruthy();
  expect((await guestbook.boundingBox()).height).toBeLessThan(260);
  const nav=page.getByRole('navigation',{name:'Primary navigation'});
  await nav.locator('summary').filter({hasText:'More'}).press('Enter');
  await nav.getByRole('link',{name:'Guestbook',exact:true}).click();
  await expect(page).toHaveURL(/#guestbook$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});

test('search routes common tasks, files and install requests without unrelated games',async({page})=>{
  for(const [url,input,results] of [['/','#homeSearch','#homeSearchResults'],['/studio/','#toolSearch','#toolGrid']]){
    await page.goto(url);
    await page.waitForFunction(sel=>typeof document.querySelector(sel).oninput==='function',input);
    for(const [query,match] of [
      ['install on Windows','/pages/download.html#desktop-apps'],
      ['save a file','/guides/saving-exporting.html'], ['restore my work','/guides/saving-exporting.html'],
      ['make a newsletter','/splatworks/layoutsplat/'], ['edit a PDF','/solutions/pdfsplat/'],
      ['make slides','/splatworks/showsplat/'], ['record a podcast','/solutions/audiosplat/'],
    ]){
      await page.fill(input,query);
      await expect(page.locator(results+' a').first()).toHaveAttribute('href',match);
    }
    await page.fill(input,'qxxzylp');
    await expect(page.locator(results)).toContainText('No matching');
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#filterToggle').click();
  await expect(page.locator('#toolFilters')).toBeVisible();
  await page.locator('[data-task="make slides"]').click();
  await page.locator('#toolSearch').press('ArrowDown');
  await expect(page.locator('#toolGrid a').first()).toBeFocused();
  await page.goto('/wiki/');
  for(const [query,link] of [['install on Windows','/wiki/desktop-apps.html'],['restore my work','/guides/saving-exporting.html']]){
    await page.fill('#wiki-query',query);
    await page.press('#wiki-query','Enter');
    await expect(page.locator('.wiki-results a').first()).toHaveAttribute('href',new RegExp(link+'$'));
  }
});
