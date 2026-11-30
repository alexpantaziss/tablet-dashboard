// Smoke test: serves dashboard/ over HTTP, opens every screen in demo mode in headless Chromium
// and fails if any page throws a JavaScript error.
// Usage: node tests/smoke.cjs   (needs the "playwright" package and a Chromium browser)
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..", "dashboard");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };
const PAGES = [
  "?demo=1",
  "?demo=1&view=dashboard",
  "?demo=1&view=dashboard&theme=dark",
  "?demo=1&view=dashboard&mode=morning",
  "?demo=1&view=dashboard&mode=commute",
  "?demo=1&view=dashboard&traffic=1",
  "?demo=1&view=dashboard&screen=2",
  "?demo=1&view=dashboard&screen=3",
  "?demo=1&view=dashboard&screen=4",
  "?demo=1&night=1",
  "?demo=1&view=dashboard&timer=open"
];

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(0, "127.0.0.1", async () => {
  const base = "http://127.0.0.1:" + server.address().port + "/dashboard.html";
  const browser = await chromium.launch();
  let failed = 0;
  try {
    for (const q of PAGES) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(base + q);
      await page.waitForTimeout(2500);
      console.log((errors.length ? "FAIL " : "ok   ") + q + (errors.length ? "\n     " + errors.join("\n     ") : ""));
      failed += errors.length ? 1 : 0;
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(failed ? 1 : 0);
});
