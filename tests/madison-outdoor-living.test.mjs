import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const page = read('src/pages/MadisonOutdoorLiving.jsx');
const app = read('src/App.jsx');
const sitemap = read('base44/functions/sitemap/entry.ts');
const outdoorPage = read('src/pages/services/OutdoorLiving.jsx');
const canonical = 'https://bradleybrowninc.com/outdoor-living-madison-ms';

test('adds one Madison outdoor-living route, canonical and sitemap entry', () => {
  assert.match(app, /path="\/outdoor-living-madison-ms"[^\n]*<MadisonOutdoorLiving \/>/);
  assert.equal((app.match(/path="\/outdoor-living-madison-ms"/g) ?? []).length, 1);
  assert.ok(page.includes(`const canonical = "${canonical}"`));
  assert.equal((sitemap.match(/url: "\/outdoor-living-madison-ms"/g) ?? []).length, 1);
  assert.equal((page.match(/<h1\b/g) ?? []).length, 1);
});

test('answers the query with specific scope while treating Madison coverage as unconfirmed', () => {
  assert.match(page, /Bradley Brown Inc\. builds patios, decks, and outdoor kitchens/);
  assert.match(page, /based in Brandon/);
  assert.match(page, /Brandon, Rankin County, and nearby Central Mississippi communities/);
  assert.match(page, /confirm whether the location and project are a fit/);
  assert.match(page, /This is a Pearl project, not a Madison project/);
  assert.doesNotMatch(page, /serves Madison|serving Madison|Madison, Rankin County/);
});

test('links the new answer page from the existing outdoor-living service page', () => {
  assert.match(outdoorPage, /to: "\/outdoor-living-madison-ms", label: "Outdoor living near Madison, MS"/);
  assert.match(outdoorPage, /based in Brandon and serves homeowners in Brandon, Rankin County, and nearby Central Mississippi communities/);
  assert.match(page, /to="\/estimate"/);
  assert.match(page, /href="tel:\+18443514154"/);
});
