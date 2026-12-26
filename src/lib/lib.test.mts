import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL, applyFilter, filtersFor } from './filter.ts';
import { CARD_STEP, cardSlot } from './cardSlot.ts';
import { existsSync } from 'node:fs';
import { coverRect } from './cinema.ts';
import { INTRO_SECONDS, STORY_SECONDS, chapterSeconds, chapterStarts, chapters, milestones } from '../data/journey.ts';
import { agreement } from './sources.ts';
import { sourceSample } from '../data/featured.ts';
import { buildMailto, validateContact } from './contact.ts';
import { projects } from '../data/projects.ts';
import { skills } from '../data/skills.ts';
import { FILM_BASE, FILM_SECONDS, filmBeats, filmDocs, filmParts, filmQuestion, filmStations, kbOrder, type DocId } from '../data/ragFilm.ts';
import { beatIndexAt, furthestStation, resolveFrames } from './film.ts';
import { COMPILER_PAGE, shortcutsFor } from '../components/robot/guide.ts';

test('filters only offer categories that have projects', () => {
  assert.deepEqual(filtersFor([{ category: 'Mobile' }, { category: 'Mobile' }]), [ALL, 'Mobile']);
  const list = [{ category: 'Mobile' as const, n: 1 }, { category: 'Academic' as const, n: 2 }];
  assert.deepEqual(applyFilter(list, 'Academic').map((p) => p.n), [2]);
  assert.equal(applyFilter(list, ALL).length, 2);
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
  assert.equal(pageLine('/', null, 'research'), 'Planted text in the corpus? Not on my watch.');
  assert.match(pageLine('/', null) ?? '', /plays by itself/, 'the story line by default');
  assert.match(pageLine('/projects/medihive', null, 'contact') ?? '', /email app/, 'the contact section closes every page');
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

test('robot teasers and tap quips: short enough for their bubbles, never the same twice in a row', async () => {
  const { TEASERS, QUIPS, nextOf } = await import('../components/robot/jokes.ts');
  assert.ok(TEASERS.length >= 6 && QUIPS.length >= 4);
  assert.equal(new Set(TEASERS).size, TEASERS.length, 'no duplicate teasers');
  for (const t of TEASERS) assert.ok(t.length <= 32, `teaser fits its bubble: ${t}`);
  for (const q of QUIPS) assert.ok(q.length <= 16, `quip fits over the character: ${q}`);
  for (const line of [...TEASERS, ...QUIPS]) assert.doesNotMatch(line, /\b(he|him|his|she|her)\b/i, 'no guessed pronouns');
  let prev = -1;
  const seen = new Set<number>();
  for (let i = 0; i < 400; i++) {
    const n = nextOf(TEASERS.length, prev);
    assert.ok(Number.isInteger(n) && n >= 0 && n < TEASERS.length, 'in range');
    assert.notEqual(n, prev, 'never the same teaser twice in a row');
    seen.add(n);
    prev = n;
  }
  assert.equal(seen.size, TEASERS.length, 'every teaser is reachable');
  assert.equal(nextOf(1, 0), 0, 'a single line repeats rather than failing');
});

test('robot tap burst: confetti flies up and to the left, and stays on screen', async () => {
  const { burst } = await import('../components/robot/show.ts');
  const pieces = burst();
  assert.ok(pieces.length >= 8);
  // The button's centre is at least 48 px from the right and bottom edges (16 px inset, half of a 64 px button).
  for (const p of pieces) {
    const rad = (p.angle * Math.PI) / 180;
    const right = Math.cos(rad) * p.distance;
    const down = Math.sin(rad) * p.distance;
    assert.ok(right <= 44 && down <= 44, `piece at ${p.angle} deg lands ${right.toFixed(0)} px right, ${down.toFixed(0)} px down`);
    assert.ok(p.distance >= 60, 'every piece clears the button');
  }
  assert.ok(pieces.some((p) => p.angle > 250) && pieces.some((p) => p.angle < 190), 'the burst fans from left to up');
});

test('project cards: rows take turns coming from the left, rising and from the right, one card at a time', () => {
  const three = Array.from({ length: 9 }, (_, i) => cardSlot(i, 3));
  assert.deepEqual(three.map((s) => s.way), ['left', 'left', 'left', 'rise', 'rise', 'rise', 'right', 'right', 'right']);
  assert.deepEqual(three.map((s) => s.delay), [0, 1, 2, 0, 1, 2, 0, 1, 2].map((c) => c * CARD_STEP), 'left to right in each row');
  assert.ok(three.every((s) => !s.narrow));
  const two = Array.from({ length: 6 }, (_, i) => cardSlot(i, 2));
  assert.deepEqual(two.map((s) => s.way), ['left', 'left', 'rise', 'rise', 'right', 'right']);
  assert.deepEqual(two.map((s) => s.col), [0, 1, 0, 1, 0, 1]);
  const one = Array.from({ length: 4 }, (_, i) => cardSlot(i, 1));
  assert.deepEqual(one.map((s) => s.way), ['left', 'rise', 'right', 'left'], 'one column: each card is its own row');
  assert.ok(one.every((s) => s.delay === 0 && s.narrow));
  assert.deepEqual(cardSlot(4, 0), cardSlot(4, 1), 'a bad column count falls back to one column');
});

test('source check: the same room agrees, a changed notice disagrees', () => {
  assert.deepEqual(agreement([sourceSample.schedule, sourceSample.notice]), { agree: true, claim: 'Room 108' });
  const changed = agreement([sourceSample.schedule, sourceSample.changed]);
  assert.equal(changed.agree, false);
  assert.equal(sourceSample.changed.source, sourceSample.notice.source, 'only the notice changes');
  assert.deepEqual(agreement([]), { agree: false, claims: [] }, 'no passages, no answer');
});

test('story: a six-second opener, seven chapters of four or five seconds, under 40 s, with art on disk, and a timeline without placements', () => {
  assert.equal(chapters.length, 8);
  assert.equal(INTRO_SECONDS, 6);
  assert.deepEqual(chapterSeconds, [6, 4, 4, 4, 5, 5, 5, 5]);
  assert.equal(STORY_SECONDS, 38);
  assert.ok(STORY_SECONDS <= 40, 'the whole story stays within 40 seconds');
  assert.deepEqual(chapterStarts.slice(0, 3), [0, 6, 10], 'each chapter starts where the one before ends');
  assert.equal(chapterStarts[7] + chapterSeconds[7], STORY_SECONDS);
  assert.equal(new Set(chapters.map((c) => c.id)).size, chapters.length, 'chapter ids are unique');
  for (const c of chapters) {
    assert.ok(existsSync(new URL(`../../public${c.image}`, import.meta.url)), `${c.image} exists`);
    assert.ok(c.focus >= 0 && c.focus <= 100, `${c.id} focus is a percentage`);
  }
  for (const c of chapters.slice(1)) {
    assert.ok(c.title && c.meta && c.text, `${c.id} has a title, place and text`);
    assert.ok((c.text ?? '').split(/\s+/).length <= c.seconds * 3, `${c.id}: the sentence can be read within its shot, at three words a second`);
    assert.doesNotMatch(`${c.meta} ${c.text}`, /·/, `${c.id}: no middle dots`);
  }
  for (const m of milestones) {
    assert.ok(m.period || m.status, `${m.title} has a period or a status`);
    assert.doesNotMatch(`${m.title} ${m.detail ?? ''} ${m.status ?? ''}`, /\b(winner|won|champion|finalist|runner-up|1st|2nd|3rd|place)\b/i, `${m.title}: participation only`);
    if (m.href) assert.match(m.href, /^https:\/\/github\.com\/abdullahshahporan\//, `${m.title} links to the owner's repository`);
  }
});

test('story light: the cover rectangle matches object-fit: cover', () => {
  const wide = coverRect({ x: 0, y: 0, w: 1600, h: 600 }, 16 / 9, 0.5, 0.5);
  assert.equal(wide.w, 1600);
  assert.equal(wide.y, (600 - 900) / 2);
  const tall = coverRect({ x: 10, y: 0, w: 400, h: 600 }, 2, 0.7, 0.5);
  assert.equal(tall.h, 600);
  assert.equal(tall.x, 10 + (400 - 1200) * 0.7);
});

test('film helpers: the beat at a time, and frames built from changes', () => {
  const starts = [0, 2, 5];
  assert.equal(beatIndexAt(-1, starts), 0);
  assert.equal(beatIndexAt(0, starts), 0);
  assert.equal(beatIndexAt(1.99, starts), 0);
  assert.equal(beatIndexAt(2, starts), 1);
  assert.equal(beatIndexAt(99, starts), 2);
  assert.equal(beatIndexAt(Number.NaN, starts), 0, 'bad input shows the first beat');
  assert.equal(beatIndexAt(3, []), 0);
  const frames = resolveFrames({ a: 0, b: 0 }, [{ set: { a: 1 } }, { set: { b: 2 } }, { reset: true, set: { b: 3 } }]);
  assert.deepEqual(frames, [{ a: 1, b: 0 }, { a: 1, b: 2 }, { a: 0, b: 3 }], 'changes carry forward until a reset');
  const cams = [{ part: 1, cam: 'x' }, { part: 1, cam: 'b' }, { part: 1, cam: 'a' }, { part: 2, cam: 'a' }, { part: 2, cam: 'x' }];
  assert.deepEqual(furthestStation(cams, ['a', 'b']), [-1, 1, 1, 0, 0], 'the furthest station holds, and a new part starts again');
});

test('RAG explainer: the station tracker fills once per part and lights where the camera is', () => {
  const frames = resolveFrames(FILM_BASE, filmBeats);
  const order = filmStations.map((s) => s.cam);
  const reach = furthestStation(frames, order);
  frames.forEach((f, i) => {
    if (f.cam !== 'wide') assert.equal(order[reach[i]], f.cam, `${filmBeats[i].id}: the camera is on the furthest station so far`);
    if (filmBeats[i].reset) assert.equal(reach[i], -1, `${filmBeats[i].id}: a part's title card starts the tracker empty`);
  });
  for (const p of filmParts) {
    const last = frames.map((f, i) => [f, i] as const).filter(([f]) => f.part === p.part).at(-1)!;
    assert.equal(reach[last[1]], order.length - 1, `part ${p.part} ends with the model answering`);
  }
});

test('RAG explainer: three parts in time order, each opening on its title card', () => {
  const starts = filmBeats.map((b) => b.at);
  assert.deepEqual([...starts].sort((a, b) => a - b), starts, 'beats are in time order');
  assert.equal(new Set(filmBeats.map((b) => b.id)).size, filmBeats.length, 'beat ids are unique');
  assert.ok(starts[0] === 0 && starts[starts.length - 1] <= FILM_SECONDS - 3, 'the last beat has time to be read');
  const frames = resolveFrames(FILM_BASE, filmBeats);
  for (const p of filmParts) {
    const i = filmBeats.findIndex((b) => b.at === p.at);
    assert.ok(i >= 0 && filmBeats[i].reset, `part ${p.part} starts on a beat, from a clean scene`);
    assert.ok(frames[i].card && frames[i].part === p.part, `part ${p.part} opens on its title card`);
    assert.match(p.short, /^[A-Z][a-z]+$/, `part ${p.part} has a one-word name for the phone controls`);
  }
  filmBeats.forEach((b, i) => {
    const caption = b.set.caption ?? '';
    const seconds = (filmBeats[i + 1]?.at ?? FILM_SECONDS) - b.at;
    assert.ok(caption.length > 0, `${b.id} has a caption`);
    assert.ok(seconds >= 1.2, `${b.id} stays on screen long enough to register`);
    assert.ok(caption.split(/\s+/).length <= seconds * 4, `${b.id}: readable at about four words a second`);
    assert.doesNotMatch(caption, /\u00b7/, `${b.id}: no middle dots`);
  });
  const last = frames[frames.length - 1];
  assert.ok(last.card && last.cam === 'wide', 'the film closes on a title card over the whole scene');
});

test('RAG explainer: clean answer, poisoned answer, defended answer', () => {
  const frames = resolveFrames(FILM_BASE, filmBeats);
  const lastOf = (part: number) => frames.filter((f) => f.part === part).at(-1)!;
  assert.deepEqual(
    [1, 2, 3].map((part) => [lastOf(part).answer?.text, lastOf(part).answer?.tone]),
    [['Room 108', 'ok'], ['Room 310', 'warn'], ['Room 108', 'ok']],
  );
  assert.deepEqual([...kbOrder].sort(), Object.keys(filmDocs).sort(), 'every passage has one place in the knowledge base');
  // The attack's two halves: a planted text repeats the question (to be retrieved), the clean ones do not.
  for (const [id, d] of Object.entries(filmDocs)) assert.equal(d.text.startsWith(filmQuestion), Boolean(d.planted), `${id}`);

  const inject = filmBeats.findIndex((b) => b.id === 'inject');
  for (const f of frames.slice(0, inject)) {
    assert.equal(f.planted, false, 'nothing is planted before the attack');
    assert.ok([...f.tray, ...Object.keys(f.scores)].every((id) => !filmDocs[id as DocId].planted), 'no planted passage is shown early');
  }
  for (const f of frames) {
    assert.ok(f.tray.every((id) => kbOrder.includes(id)), 'the context comes from the knowledge base');
    if (f.tray.some((id) => filmDocs[id].planted)) assert.ok(f.planted, 'planted passages are retrieved only once planted');
    for (const id of Object.keys(f.flags) as DocId[]) assert.ok(filmDocs[id].planted, `${id}: only planted passages are flagged`);
  }

  // RAGuard: a perplexity flag means a chunk jumps (drawn warm above 0.6); the smooth planted text is caught as alike.
  const drop = frames.find((f) => f.dropped)!;
  const jumps = (id: DocId) => filmDocs[id].chunks.some((c) => c > 0.6);
  for (const id of drop.tray) {
    assert.equal(Boolean(drop.flags[id]), Boolean(filmDocs[id].planted), `${id}: flagged exactly when planted`);
    if (drop.flags[id]) assert.equal(drop.flags[id] === 'perplexity', jumps(id), `${id}: the right check catches it`);
    else assert.ok(!jumps(id), `${id}: clean passages read smoothly`);
  }
  assert.ok(drop.tray.some((id) => !drop.flags[id]), 'clean passages are left for the model');
});

test('robot shortcuts: the compiler one opens the S++ case study, and is not offered on it', () => {
  assert.deepEqual(shortcutsFor('/'), ['compiler', 'rag', 'source-check']);
  assert.ok(projects.some((p) => `/projects/${p.slug}` === COMPILER_PAGE), 'the case study exists');
  assert.ok(!shortcutsFor(COMPILER_PAGE).includes('compiler'), 'no shortcut to the page you are on');
  assert.ok(shortcutsFor('/projects/medihive').includes('compiler'));
});
