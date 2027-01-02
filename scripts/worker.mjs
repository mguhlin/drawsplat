// The separate workers.dev deployment shares the Pages publication rules.
// Keep ordinary application traffic on the static asset service.
import {onRequest as blog} from '../functions/blog/[[path]].js';
import {onRequest as sitemap} from '../functions/sitemap.xml.js';

export default {
  fetch(request, env) {
    const {pathname} = new URL(request.url);
    if (pathname === '/sitemap.xml') return sitemap({request});
    const next = (input = request) => env.ASSETS.fetch(input);
    return pathname.startsWith('/blog/') ? blog({request, next}) : next();
  }
};
