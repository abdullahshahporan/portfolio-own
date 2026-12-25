import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL, applyFilter, filtersFor } from './filter.ts';
import { ENTRANCE_PAIRS, ENTRANCE_TOTAL, OPEN_CAP, REST_SEPARATION, entranceAt, explodeAt, separationAt } from './explode.ts';
import { checkBooking } from './routine.ts';
import { agreement } from './sources.ts';
import { routineSample, sourceSample } from '../data/featured.ts';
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

test('core: open cap holds it open, rest gap keeps the centre visible, entrance settles in pairs', () => {
  assert.equal(explodeAt(OPEN_CAP), 1, 'capped progress keeps the core fully open');
  assert.equal(separationAt(0), REST_SEPARATION);
  assert.equal(separationAt(1), 1);
  assert.equal(separationAt(Number.NaN), REST_SEPARATION, 'bad input falls back to rest');
  assert.ok(ENTRANCE_TOTAL >= 0.65 && ENTRANCE_TOTAL <= 0.85, `entrance takes 650-850 ms, got ${ENTRANCE_TOTAL}`);
  for (let i = 0; i < 8; i++) {
    assert.equal(entranceAt(0, i), 1, `module ${i} starts open`);
    assert.equal(entranceAt(ENTRANCE_TOTAL, i), 0, `module ${i} has settled by the end`);
  }
  assert.deepEqual([...ENTRANCE_PAIRS.flat()].sort(), [0, 1, 2, 3, 4, 5, 6, 7], 'every module is in exactly one pair');
  for (const [a, b] of ENTRANCE_PAIRS) assert.equal(entranceAt(0.3, a), entranceAt(0.3, b), 'a pair moves together');
  assert.ok(entranceAt(0.3, ENTRANCE_PAIRS[0][0]) < entranceAt(0.3, ENTRANCE_PAIRS[3][0]), 'earlier pairs lead');
});

test('routine sample: one clash, one free room, and the rule blocks double booking', () => {
  const { rooms, booked, time } = routineSample;
  const results = rooms.map((r) => checkBooking(booked, r.id, time));
  assert.ok(results.includes('clash') && results.includes('placed'), 'the sample shows both outcomes');
  assert.equal(checkBooking(booked, null, time), 'none');
  assert.equal(checkBooking(['a@10:00'], 'a', '10:00'), 'clash');
  assert.equal(checkBooking(['a@09:00'], 'a', '10:00'), 'placed');
});

test('source check: agreeing passages give an answer, conflicting ones do not', () => {
  assert.deepEqual(agreement(sourceSample.consistent), { agree: true, claim: 'Room 108' });
  const c = agreement(sourceSample.conflicting);
  assert.equal(c.agree, false);
  assert.deepEqual(agreement([]), { agree: false, claims: [] }, 'no passages, no answer');
});
