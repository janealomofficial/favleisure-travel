/**
 * Sitemap & internal link crawler.
 * Usage: node scripts/check-links.mjs [baseUrl]
 */
const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

async function main() {
  console.log(`Checking sitemap at ${baseUrl}/sitemap.xml...`);
  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap.xml: ${sitemapRes.status}`);
  }
  const xml = await sitemapRes.text();
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);

  if (urls.length === 0) {
    throw new Error("No <loc> URLs found in sitemap.xml");
  }

  const visited = new Set();
  const failures = [];

  for (const rawUrl of urls) {
    const target = rawUrl.replace(/^https?:\/\/[^/]+/, baseUrl);
    if (visited.has(target)) continue;
    visited.add(target);

    const res = await fetch(target);
    if (!res.ok) {
      failures.push(`${target} -> HTTP ${res.status}`);
      continue;
    }

    const html = await res.text();
    const hrefs = Array.from(html.matchAll(/href="([^"]*)"/g)).map((m) => m[1]);
    for (const href of hrefs) {
      if (href === "#" || href.trim() === "") {
        failures.push(`${target} contains dead href="${href}"`);
      }
      if (href.startsWith("mailto:") && !href.includes("@")) {
        failures.push(`${target} contains malformed mailto: ${href}`);
      }
      if (href.startsWith("tel:") && href.replace(/[^+\d]/g, "").length < 7) {
        failures.push(`${target} contains malformed tel: ${href}`);
      }
    }
  }

  console.log(`Checked ${visited.size} pages.`);
  if (failures.length > 0) {
    console.error("Link check failures:\n" + failures.join("\n"));
    process.exit(1);
  }
  console.log("All sitemap URLs and internal links passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
