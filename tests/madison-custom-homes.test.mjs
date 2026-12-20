import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { brandonCustomHomes } from '../src/content/brandonCustomHomes.js';

const page = readFileSync(new URL('../src/pages/MadisonCustomHomeBuilder.jsx', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../base44/functions/sitemap/entry.ts', import.meta.url), 'utf8');

test('keeps the existing Madison route and canonical', () => {
  assert.match(app, /path="\/custom-home-builder-madison-ms"/);
  assert.match(page, /const canonical = "https:\/\/bradleybrowninc\.com\/custom-home-builder-madison-ms"/);
  assert.equal([...page.matchAll(/<h1\b/g)].length, 1);
});

test('uses a query-aligned title and page-specific description, removing host fallback metadata after hydration', () => {
  assert.ok(page.includes('const title = "Custom Home Builder near Madison, MS | Bradley Brown Inc.";'));
  assert.ok(page.includes('const description = "Planning a custom home near Madison, MS? Bradley Brown Inc. is based in Brandon. Share your lot location and plans to check whether the address and project are a fit.";'));
  assert.ok(page.includes("'title', 'meta[name=\"description\"]'"));
  assert.match(page, /filter\(\(node\) => !node\.hasAttribute\('data-rh'\)\)/);
});

test('includes the existing canonical Madison route in the dynamic sitemap', () => {
  assert.ok(sitemap.includes('{ url: "/custom-home-builder-madison-ms", priority: "0.8", changefreq: "monthly" }'));
});

test('asks about the address without claiming Madison coverage or using coverage markup', () => {
  assert.match(page, /serving Brandon, Rankin County, and nearby Central Mississippi communities/);
  assert.match(page, /confirm whether the address and project are a fit/);
  assert.doesNotMatch(page, /areaServed|FAQPage|including Madison|publicly identifies Madison/);
  assert.match(page, /to="\/service-area"/);
});

test('uses the sourced Brandon build and preserves the estimate and call paths', () => {
  assert.match(page, /const project = brandonCustomHomes\.projects\[0\]/);
  assert.equal(brandonCustomHomes.projects[0].type, 'Custom-home build');
  assert.equal(brandonCustomHomes.projects[0].location, 'Brandon, MS');
  assert.match(page, /\{project\.location\}/);
  assert.match(page, /to="\/estimate"/);
  assert.match(page, /href="tel:\+18443514154"/);
  assert.match(page, /source: "madison_custom_home_page"/);
});
