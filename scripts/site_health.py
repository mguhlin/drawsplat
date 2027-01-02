"""Read-only checks of the public Pages deployment. Python 3.10+, no dependencies."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from http.client import HTTPConnection
import json
import re
import socket
import ssl
import sys
import time
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET


HOSTS = ("splatworks.org", "www.splatworks.org", "drawsplat.org", "www.drawsplat.org")
PAGES = {
    "/": "SplatWorks",
    "/studio/": "Studio",
    "/app/whiteboard.html": "DrawSplat",
    "/splatworks/gridsplat/": "GridSplat",
    "/pages/download.html": "download",
    "/blog/": "Blog",
    "/wiki/": "Wiki",
}
SCRIPTS = ("/assets/js/home-discovery.js", "/assets/js/tool-dashboard.js", "/sw.js")
PATHS = (*PAGES, *SCRIPTS, "/data/drawsplat-tools.json", "/blog/drawsplat.rss",
         "/blog/publication-schedule.json", "/sitemap.xml")
TIMEOUT = 10
HEADERS = {"User-Agent": "SplatWorks-monitor/1.0", "Cache-Control": "no-cache"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


class SameSite(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        target = urlsplit(newurl)
        require(target.scheme == "https" and target.netloc == req.host,
                "redirect away from the original HTTPS host")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def validate(path, headers, body):
    require(body and len(body) <= 2_000_000, "empty or oversized response")
    mime = headers.get("Content-Type", "").split(";")[0].lower()
    if path in PAGES:
        title = re.search(r"<title[^>]*>(.*?)</title>", body.decode("utf-8"), re.I | re.S)
        require(mime == "text/html" and title and PAGES[path].lower() in title[1].lower(),
                "unexpected page title or content type")
        require(headers.get("Content-Security-Policy") and
                headers.get("X-Content-Type-Options") == "nosniff", "missing security headers")
        if path == "/pages/download.html":
            require(b"/releases/download/" in body, "missing installer links")
    elif path in SCRIPTS:
        require(mime in ("application/javascript", "text/javascript") and len(body) > 100
                and not body.lstrip().startswith(b"<"), "invalid JavaScript response")
    elif path.endswith(".json"):
        key = "published" if path.startswith("/blog/") else "tools"
        items = json.loads(body).get(key)
        require(isinstance(items, list) and items, f"missing {key} list")
    elif path.endswith(".rss"):
        require(ET.fromstring(body).findtext("./channel/item/link"), "missing RSS items")
    elif path.endswith(".xml"):
        require(ET.fromstring(body).findtext("./{*}url/{*}loc"), "empty sitemap")


def check(host, path):
    if path == "TLS":
        context = ssl.create_default_context()
        with socket.create_connection((host, 443), timeout=TIMEOUT) as sock:
            with context.wrap_socket(sock, server_hostname=host) as secure:
                end = secure.getpeercert()["notAfter"]
                require(ssl.cert_time_to_seconds(end) - time.time() > 7 * 86400,
                        f"certificate expires within seven days ({end})")
    elif path == "HTTP":
        url = "/studio/?monitor=1"
        conn = HTTPConnection(host, timeout=TIMEOUT)
        try:
            conn.request("GET", url, headers=HEADERS)
            with conn.getresponse() as response:
                require(response.status in (301, 302, 307, 308) and
                        response.getheader("Location") == f"https://{host}{url}",
                        f"expected HTTP to HTTPS redirect preserving path and query, got {response.status}")
        finally:
            conn.close()
    else:
        request = Request(f"https://{host}{path}", headers=HEADERS)
        with build_opener(SameSite).open(request, timeout=TIMEOUT) as response:
            require(response.status == 200, f"HTTP {response.status}")
            validate(path, response.headers, response.read(2_000_001))


def attempt(target):
    try:
        check(*target)
    except Exception as error:
        return f"{type(error).__name__} {str(error)[:180]}"
    return None


def monitor():
    targets = [(host, path) for path in ("TLS", "HTTP", *PATHS) for host in HOSTS]
    pending = targets
    with ThreadPoolExecutor(max_workers=8) as pool:
        for delay in (0, 15, 30):
            if delay:
                time.sleep(delay)
            errors = {target: error for target, error in zip(pending, pool.map(attempt, pending))
                      if error}
            if not errors:
                break
            pending = list(errors)
            print(f"{len(errors)} failed checks at {datetime.now(timezone.utc).isoformat()}", flush=True)
    for host in HOSTS:
        total = len(targets) // len(HOSTS)
        failed = sum(domain == host for domain, path in errors)
        print(f"{host} {total - failed}/{total} passed")
    for (host, path), error in errors.items():
        message = f"{host} {path} failed after 3 attempts. {error}"
        print("::error::" + message.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A"))
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(monitor())
