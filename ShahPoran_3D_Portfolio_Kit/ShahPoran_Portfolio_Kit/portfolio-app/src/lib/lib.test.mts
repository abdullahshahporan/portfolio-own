import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL, applyFilter, filtersFor } from './filter.ts';
import { DESKTOP_OPEN_CAP, coreVisibleAt, emergeAt, explodeAt } from './explode.ts';
import { buildMailto, validateContact } from './contact.ts';
import { languageCounts, normalizeRepos } from './github-normalize.ts';
import { projects } from '../data/projects.ts';
import { skills } from '../data/skills.ts';

test('filters only offer categories that have projects', () => {
  assert.deepEqual(filtersFor([{ category: 'Mobile' }, { category: 'Mobile' }]), [ALL, 'Mobile']);
  const list = [{ category: 'Mobile' as const, n: 1 }, { category: 'Academic' as const, n: 2 }];
  assert.deepEqual(applyFilter(list, 'Academic').map((p) => p.n), [2]);
  assert.equal(applyFilter(list, ALL).length, 2);
});

test('explosion opens, holds, settles and stays in range', () => {
  assert.equal(explodeAt(0), 0);
  assert.equal(explodeAt(0.15), 0);
  assert.equal(explodeAt(0.5), 1);
  assert.equal(explodeAt(0.8), 0);
  assert.equal(explodeAt(Number.NaN), 0);
  for (let p = -0.5; p <= 1.5; p += 0.01) {
    const e = explodeAt(p);
    assert.ok(e >= 0 && e <= 1, `out of range at ${p}`);
  }
  assert.ok(explodeAt(0.3) > explodeAt(0.2), 'opening is increasing');
});

test('contact validation and mailto encoding', () => {
  const ok = { name: 'Ada', email: 'ada@example.com', subject: '', message: 'Hello there, a question.' };
  assert.deepEqual(validateContact(ok), {});
  const bad = validateContact({ name: ' ', email: 'nope', subject: 'x'.repeat(151), message: 'short' });
  assert.deepEqual(Object.keys(bad).sort(), ['email', 'message', 'name', 'subject']);
  const href = buildMailto('me@example.com', { ...ok, subject: 'A & B?' });
  assert.ok(href.startsWith('mailto:me@example.com?subject=A%20%26%20B%3F&body='));
  assert.ok(!href.includes('\n'));
});

test('github repos are normalized, sorted and counted', () => {
  const repos = normalizeRepos([
    { name: 'old', html_url: 'https://x/old', pushed_at: '2024-01-01T00:00:00Z', language: 'Dart', fork: false },
    { name: 'new', html_url: 'https://x/new', pushed_at: '2026-01-01T00:00:00Z', language: 'Dart', stargazers_count: 3 },
    { name: 'forked', html_url: 'https://x/f', pushed_at: '2025-01-01T00:00:00Z', language: 'C', fork: true },
    { name: 'gone', html_url: 'https://x/g', pushed_at: '2025-01-01T00:00:00Z', archived: true },
    { name: 42 }, null, 'junk',
  ]);
  assert.deepEqual(repos.map((r) => r.name), ['new', 'forked', 'old']);
  assert.equal(repos[0].stars, 3);
  assert.deepEqual(languageCounts(repos), [{ language: 'Dart', count: 2 }]);
  assert.deepEqual(normalizeRepos({ message: 'rate limited' }), []);
});

test('content data is consistent', () => {
  const slugs = new Set(projects.map((p) => p.slug));
  assert.equal(slugs.size, projects.length, 'slugs are unique');
  for (const p of projects) {
    assert.match(p.repo, /^https:\/\/github\.com\/abdullahshahporan\//, `${p.slug} repo`);
    if (p.visual.kind === 'placeholder' || p.visual.kind === 'mockup') {
      assert.ok(p.pending.includes('Screenshots'), `${p.slug}: real screenshots are still listed as pending`);
    }
    if (p.visual.kind === 'mockup') {
      assert.match(p.visual.label, /^Concept screen/, `${p.slug}: mockup is labelled as a concept`);
      assert.match(p.caption, /[Cc]oncept/, `${p.slug}: caption says it is a concept`);
    }
  }
  for (const group of skills) for (const s of group.items) if (s.slug) assert.ok(slugs.has(s.slug), `${s.name} links to a real project`);
});

test('robot lines: page match, 404 mood, joke rotation never repeats', async () => {
  const { pageLine, nextJoke, GENERAL, LOST } = await import('../components/robot/jokes.ts');
  assert.equal(pageLine('/research', null), 'Planted text in the corpus? Not on my watch.');
  assert.match(pageLine('/projects/medihive', null) ?? '', /concept/i);
  assert.equal(pageLine('/no-such-page', 'lost'), LOST);
  assert.equal(pageLine('/no-such-page', null), null);
  for (const line of GENERAL) assert.doesNotMatch(line, /\b(he|him|his|she|her)\b/i, 'no guessed pronouns');
  let prev = -1;
  const seen = new Set<number>();
  for (let i = 0; i < 500; i++) {
    const n = nextJoke(prev);
    assert.ok(n >= 0 && n < GENERAL.length, 'in range');
    assert.notEqual(n, prev, 'never the same joke twice in a row');
    seen.add(n);
    prev = n;
  }
  assert.equal(seen.size, GENERAL.length, 'every joke is reachable');
});

test('desktop hand-off: core stays open, fades out, cards come out in order', () => {
  assert.equal(explodeAt(DESKTOP_OPEN_CAP), 1, 'capped progress keeps the core fully open');
  assert.equal(coreVisibleAt(0), 1);
  assert.equal(coreVisibleAt(0.4), 1);
  assert.equal(coreVisibleAt(0.7), 0);
  assert.equal(coreVisibleAt(Number.NaN), 1, 'bad input never hides the core');
  for (let i = 0; i < 4; i++) {
    assert.equal(emergeAt(0.3, i), 0, `card ${i} is still inside the core early on`);
    assert.equal(emergeAt(1, i), 1, `card ${i} is in place at the end of the track`);
  }
  assert.ok(emergeAt(0.5, 0) > emergeAt(0.5, 3), 'earlier cards lead later ones');
  assert.equal(emergeAt(Number.NaN, 2), 1, 'bad input never leaves a card hidden');
  let prev = -1;
  for (let p = 0; p <= 1.0001; p += 0.01) {
    const e = emergeAt(p, 1);
    assert.ok(e >= prev - 1e-12 && e >= 0 && e <= 1, 'monotonic and bounded');
    prev = e;
  }
  // The core is mostly gone by the time the first card is fully out.
  assert.ok(coreVisibleAt(0.7) < 0.05 && emergeAt(0.7, 0) === 1);
});
