import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const page = read('src/pages/ServiceArea.jsx');
const app = read('src/App.jsx');
const hub = read('src/pages/Services.jsx').split('{/* Areas We Serve */}')[1].split('Ready to Start Your Project?')[0];
const sitemap = read('base44/functions/sitemap/entry.ts');
const canonical = 'https://bradleybrowninc.com/service-area';

test('service area has one explicit public route and a matching canonical and sitemap entry', () => {
  assert.match(app, /<Route path="\/service-area" element=\{<LayoutWrapper currentPageName="ServiceArea"><ServiceArea \/><\/LayoutWrapper>\} \/>/);
  assert.equal((app.match(/path="\/service-area"/g) ?? []).length, 1);
  assert.ok(page.includes(`canonical="${canonical}"`));
  assert.equal((sitemap.match(/url: "\/service-area"/g) ?? []).length, 1);
  assert.equal((page.match(/<h1\b/g) ?? []).length, 1);
  assert.ok(page.match(/title="([^"]+)"/)[1].length <= 60);
  assert.ok(page.match(/description="([^"]+)"/)[1].length <= 160);
});

test('uses the documented region and services without unverified claims or FAQ markup', () => {
  assert.match(page, /Bradley Brown Inc\. serves homeowners in Brandon, Rankin County, and nearby Central Mississippi communities\./);
  for (const text of ['custom homes and barndominiums', 'kitchens and bathrooms', 'room additions', 'outdoor living spaces', 'urgent home repairs']) {
    assert.ok(page.includes(text), text);
  }
  assert.doesNotMatch(page, /madison|hinds|jackson|FAQPage|structuredData|\$\d|\d+\s+(?:days|weeks|months)|guarantee/i);
});

test('links from the existing Services coverage section and into the existing estimate route', () => {
  assert.match(hub, /Brandon, Rankin County, and nearby Central Mississippi communities/);
  assert.match(hub, /<Link to="\/service-area"/);
  assert.doesNotMatch(hub, /Madison|Hinds|Jackson|All of Central Mississippi/i);
  assert.match(page, /property location/);
  assert.match(page, /<Link\s+to="\/estimate"[\s\S]*?>\s+Request a free estimate\s+<\/Link>/);
  assert.match(app, /<Route path="\/estimate"[^\n]*<Estimate \/>/);
});
