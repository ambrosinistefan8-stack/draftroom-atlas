import test from 'node:test';
import assert from 'node:assert/strict';
import '../roster.js';
import '../engine.js';

const { AtlasRoster: pool, AtlasExample: example, AtlasEngine: engine } = globalThis;
const { roles, plan, validate, locked } = engine;
const row = (name, ratings) => ({ name, roles: ratings });

test('the bundled pool has unique names, flex options and rated depth in all five roles', () => {
  assert.deepEqual(roles, ['TOP', 'JGL', 'MID', 'BOT', 'SUP']);
  assert.equal(pool.length, 70);
  assert.equal(new Set(pool.map(c => c.name)).size, pool.length);
  for (const role of roles) assert.ok(pool.filter(c => c.roles[role]).length >= 10);
  for (const c of pool) assert.ok(c.tags.length > 0);
  assert.ok(pool.some(c => Object.keys(c.roles).length > 2));
  assert.deepEqual(validate({}), []);
});

test('a fresh series has four possible later games and no earlier locks', () => {
  const result = plan();
  assert.equal(result.ok, true);
  assert.equal(result.remaining, 4);
  assert.deepEqual(result.locked, []);
  assert.equal(result.best.score, 25);
  assert.equal(new Set(Object.values(result.best.picks)).size, 5);
});

test('the game-three example yields a complete, legal 22-point assignment', () => {
  const result = plan(example);
  assert.deepEqual(result.errors, []);
  assert.equal(result.remaining, 2);
  assert.deepEqual(result.best, {
    picks: { TOP: 'Gnar', JGL: 'Skarner', MID: 'Syndra', BOT: 'Xayah', SUP: 'Poppy' },
    score: 22,
  });
  assert.deepEqual(result.reserve, { TOP: 13, JGL: 10, MID: 15, BOT: 9, SUP: 13 });
  assert.deepEqual(result.locked, locked(example.history));
  assert.equal(result.locked.length, 20);
  assert.ok(result.locked.includes("K'Sante"));
  assert.ok(result.locked.includes("Kai'Sa"));
  assert.ok(!result.available.MID.includes('Taliyah'));
  assert.ok(!result.available.MID.includes('Sylas'));
  assert.ok(!result.available.JGL.includes('Vi'));
  assert.ok(result.available.TOP.includes('Gnar'));
});

test('choosing the best isolated jungler costs one team point and changes support', () => {
  const { alternatives } = plan(example);
  const flex = alternatives.JGL.find(c => c.name === 'Poppy');
  assert.equal(flex.rating, 5);
  assert.equal(flex.score, 21);
  assert.equal(flex.picks.SUP, 'Karma');
  assert.equal(flex.picks.JGL, 'Poppy');
  assert.equal(alternatives.MID[0].name, 'Galio');
  assert.equal(alternatives.MID[0].score, 21);
});

test('all alternatives stay legal and retain the other pinned picks, including for pinned roles', () => {
  const { alternatives, best } = plan(example);
  for (const role of roles) {
    let last = Infinity;
    assert.ok(alternatives[role].length);
    for (const option of alternatives[role]) {
      assert.ok(option.score <= last);
      last = option.score;
      assert.equal(option.picks[role], option.name);
      assert.notEqual(option.name, best.picks[role]);
      assert.deepEqual(validate({ ...example, ally: option.picks }), []);
      for (const [slot, name] of Object.entries(example.ally))
        if (slot !== role) assert.equal(option.picks[slot], name);
      assert.equal(plan({ ...example, ally: option.picks }).best.score, option.score);
    }
  }
});

test('current bans expire, whereas both teams’ actual picks persist across games', () => {
  const history = [{ ...example.history[0], bans: ['Xayah', 'Gnar'] }];
  const state = { history, ally: { BOT: 'Xayah' }, bans: ['Gnar'] };
  const result = plan(state);
  assert.ok(result.ok);
  assert.ok(!result.available.TOP.includes('Gnar'));
  assert.ok(!result.locked.includes('Gnar'));
  const spent = new Set([...locked(history), ...Object.values(result.best.picks)]);
  assert.equal(result.reserve.TOP, pool.filter(c => c.roles.TOP && !spent.has(c.name)).length);
  assert.ok(plan({ history, ally: { TOP: 'Gnar' } }).ok);
  for (const name of ['Ornn', 'Renekton']) {
    assert.equal(plan({ history, ally: { TOP: name } }).ok, false);
    assert.equal(plan({ history, enemy: { TOP: name } }).ok, false);
    assert.equal(plan({ history, bans: [name] }).ok, false);
  }
});

test('flex picks are locked across roles on both sides', () => {
  const state = { ally: { JGL: 'Poppy' } };
  const result = plan(state);
  assert.ok(result.ok);
  assert.equal(result.best.picks.JGL, 'Poppy');
  assert.ok(!result.available.TOP.includes('Poppy'));
  assert.ok(!result.available.SUP.includes('Poppy'));
  assert.ok(!plan({ ...state, enemy: { TOP: 'Poppy' } }).ok);
  assert.ok(!plan({ ally: { TOP: 'Poppy', SUP: 'Poppy' } }).ok);
});

test('a locked five is preserved even if a different assignment would score higher', () => {
  const ally = { TOP: 'Gnar', JGL: 'Poppy', MID: 'Annie', BOT: 'Xayah', SUP: 'Taric' };
  const result = plan({ ally });
  assert.deepEqual(result.best, { picks: ally, score: 16 });
  assert.ok(result.alternatives.SUP[0].score > result.best.score);
});

test('the fifth game carries 40 locks, permits ten fresh bans and has no later game', () => {
  const singles = roles.map(role => pool.filter(c => c.roles[role] &&
    Object.keys(c.roles).length === 1).map(c => c.name));
  const team = n => Object.fromEntries(roles.map((role, i) => [role, singles[i][n]]));
  const history = Array.from({ length: 4 }, (_, n) => ({ ally: team(n * 2), enemy: team(n * 2 + 1) }));
  const bans = pool.filter(c => Object.keys(c.roles).length > 1).slice(0, 10).map(c => c.name);
  const result = plan({ history, bans });
  assert.ok(result.ok);
  assert.equal(result.locked.length, 40);
  assert.equal(result.remaining, 0);
  assert.deepEqual(Object.values(result.reserve), [0, 0, 0, 0, 0]);
  assert.ok(!plan({ history: [...history, history[0]] }).ok);
});

test('invalid inputs fail closed with no suggestion or stale alternatives', () => {
  for (const state of [
    null, { history: {} }, { history: [null] }, { history: [{ ally: {}, enemy: {} }] },
    { history: [...example.history, example.history[0]] }, { bans: 'Ahri' },
    { ally: null }, { ally: { OTHER: 'Ashe' } }, { enemy: { SUP: 'Unknown' } },
    { ally: { MID: 'Xayah' } }, { ally: { MID: 'Syndra' }, bans: ['Syndra'] },
    { enemy: { TOP: 'Gnar' }, bans: ['Gnar'] }, { bans: ['Ahri', 'Ahri'] },
    { bans: pool.slice(0, 11).map(c => c.name) },
    { pool: null }, { pool: [pool[0], pool[0]] }, { pool: [row('A', { TOP: 0 })] },
    { pool: [row('A', { TOP: 6 })] }, { pool: [row('A', { SUP: 1.2 })] },
  ]) {
    const result = plan(state);
    assert.ok(!result.ok);
    assert.ok(result.errors.length);
    assert.equal(result.best, null);
    assert.deepEqual(Object.values(result.alternatives).flat(), []);
  }
});

test('having an option in each role is insufficient when two slots need the same champion', () => {
  const shortage = [row('A', { TOP: 4, JGL: 5 }), row('B', { MID: 5 }),
    row('C', { BOT: 5 }), row('D', { SUP: 5 }), row('E', { SUP: 4 })];
  const result = plan({ pool: shortage });
  assert.ok(roles.every(r => result.available[r].length));
  assert.ok(!result.ok);
  assert.equal(result.best, null);
  const fixed = plan({ pool: [...shortage, row('F', { JGL: 2 })] });
  assert.equal(fixed.best.picks.TOP, 'A');
  assert.equal(fixed.best.picks.JGL, 'F');
  assert.deepEqual(fixed.alternatives.JGL, []);
});

test('planning is deterministic, independent of roster order, and does not edit the draft', () => {
  const state = structuredClone({ ...example, pool });
  const before = structuredClone(state);
  const result = plan(state);
  assert.deepEqual(state, before);
  state.pool.reverse();
  assert.deepEqual(plan(state), result);
});

// Independent exhaustive oracle, deliberately without bitmasks or memoization.
function exhaustive(roster, pins, banned) {
  let maximum = -1;
  const used = new Set(banned);
  function visit(index, score) {
    if (index === roles.length) {
      maximum = Math.max(maximum, score);
      return;
    }
    const slot = roles[index];
    for (const c of roster) {
      if (!c.roles[slot] || used.has(c.name) || (pins[slot] && pins[slot] !== c.name)) continue;
      used.add(c.name);
      visit(index + 1, score + c.roles[slot]);
      used.delete(c.name);
    }
  }
  visit(0, 0);
  return maximum;
}

test('128 seeded flex pools agree with exhaustive search, including infeasible swaps', () => {
  let seed = 413;
  const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);
  for (let round = 0; round < 128; round++) {
    const roster = Array.from({ length: 7 }, (_, i) => {
      const grades = {};
      for (const role of roles) if (rand() < 0.42) grades[role] = 1 + Math.floor(rand() * 5);
      if (!Object.keys(grades).length) grades[roles[i % 5]] = 3;
      return row(String(i), grades);
    });
    const pins = round % 2 ? { [Object.keys(roster[0].roles)[0]]: '0' } : {};
    const bans = round % 3 ? ['6'] : [];
    const result = plan({ pool: roster, ally: pins, bans });
    assert.equal(result.best?.score ?? -1, exhaustive(roster, pins, bans));
    if (!result.best) continue;
    for (const role of roles) {
      for (const c of roster) {
        if (c.name === result.best.picks[role] || !c.roles[role]) continue;
        const alt = result.alternatives[role].find(x => x.name === c.name);
        assert.equal(alt?.score ?? -1, exhaustive(roster, { ...pins, [role]: c.name }, bans));
      }
    }
  }
});
