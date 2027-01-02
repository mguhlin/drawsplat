"""Exercise failure paths without taking any site offline."""
from contextlib import redirect_stdout
import io
import unittest
from unittest.mock import patch
from urllib.request import Request

from scripts import site_health as health


class SiteHealthTests(unittest.TestCase):
    def run_monitor(self, failures):
        calls = []
        def fake(host, path):
            calls.append((host, path))
            if (host, path) == ("www.splatworks.org", "/") and failures:
                raise failures.pop()

        out = io.StringIO()
        with patch.object(health, "check", fake), patch.object(health.time, "sleep"), redirect_stdout(out):
            result = health.monitor()
        return result, calls, out.getvalue()

    def test_baseline(self):
        result, calls, log = self.run_monitor([])
        self.assertEqual(result, 0)
        self.assertEqual({host for host, path in calls},
                         {"splatworks.org", "www.splatworks.org", "drawsplat.org", "www.drawsplat.org"})
        self.assertEqual(len(calls), len(set(calls)))
        self.assertNotIn("::error::", log)

    def test_only_retries_failed_checks(self):
        result, calls, log = self.run_monitor([TimeoutError(), TimeoutError()])
        self.assertEqual(result, 0)
        self.assertEqual(len(calls), len(set(calls)) + 2)
        self.assertNotIn("::error::", log)

    def test_persistent_outage_fails_job_and_names_host(self):
        result, calls, log = self.run_monitor([TimeoutError()] * 3)
        self.assertEqual(result, 1)
        self.assertEqual(calls.count(("www.splatworks.org", "/")), 3)
        self.assertIn("::error::www.splatworks.org / failed after 3 attempts. TimeoutError", log)

    def test_rejects_wrong_content_even_when_the_server_returns_200(self):
        for path in ("/", "/blog/drawsplat.rss", "/sitemap.xml", "/sw.js"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                health.validate(path, {"Content-Type": "text/html"}, b"<html>Unavailable</html>")

    def test_rejects_redirects_off_host_or_to_http(self):
        for url in ("https://example.com/", "http://splatworks.org/"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                health.SameSite().redirect_request(Request("https://splatworks.org/"),
                                                   None, 301, "", {}, url)
