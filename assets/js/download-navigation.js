/* Existing package links keep working inside the optional reference section. */
(()=>{function reveal(){let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return}if(!target)return;for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}addEventListener('hashchange',reveal);if(location.hash)reveal();})();

// Enhance the static links without requesting platform information from a server.
(() => {
  const suite = document.querySelector('.desktop-suite');
  const panel = suite?.querySelector('.platform-panel');
  const tools = document.querySelector('.individual-desktop');
  if (!panel || !tools) return;
  const products = [suite, ...tools.querySelectorAll('.desktop-small-app')];
  const options = products.map((product, i) => ({
    name: product.querySelector('h3').textContent,
    description: product.querySelector('p').textContent,
    links: product.querySelector('.platform-downloads').cloneNode(true),
    preview: (i ? tools : panel).querySelector('.desktop-preview').textContent,
    release: (i ? tools : panel).querySelector('.desktop-more a:last-child').href
  }));
  const description = suite.querySelector('.suite-description');
  const single = document.createElement('p');
  single.hidden = true;
  description.after(single);
  const label = document.createElement('label');
  label.className = 'installer-choice';
  label.textContent = 'Choose an app';
  const select = document.createElement('select');
  for (const [i, product] of options.entries()) {
    select.add(new Option(product.name + (i ? '' : ' (14 apps)'), String(i)));
  }
  label.append(select);
  const preview = panel.querySelector('.desktop-preview');
  preview.setAttribute('role', 'status');
  panel.prepend(label);
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|CrOS/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const detected = mobile ? '' : /Windows/.test(ua) ? 'Windows' :
    /Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
  if (mobile) {
    const hint = document.createElement('p');
    const browser = document.createElement('a');
    browser.href = '../studio/index.html';
    browser.textContent = 'Open browser apps on this device';
    hint.append(browser, '. The installers below are for computers.');
    panel.prepend(hint);
  }
  function update() {
    const product = options[select.selectedIndex];
    const standalone = select.selectedIndex !== 0;
    suite.querySelector('h3').textContent = product.name;
    description.hidden = standalone;
    single.hidden = !standalone;
    single.textContent = product.description;
    const links = product.links.cloneNode(true);
    for (const link of links.querySelectorAll('a')) {
      const os = link.textContent;
      const format = {Windows:'EXE · x64', Mac:'DMG · Universal', Linux:'DEB · x64'}[os];
      const size = Number(link.dataset.bytes);
      const info = document.createElement('small');
      info.textContent = format + (size ? ' · ' + Math.ceil(size / 1000000) + ' MB' : '');
      link.append(info);
      link.setAttribute('aria-description', info.textContent);
      if (os === detected) link.classList.add('this-platform');
    }
    preview.textContent = product.name + ' · ' + product.preview;
    panel.querySelector('.desktop-more a:last-child').href = product.release;
    panel.querySelector('.platform-downloads').replaceWith(links);
  }
  select.addEventListener('change', update);
  update();
})();
