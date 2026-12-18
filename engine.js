// Best-of-five Fearless Draft planner. All calculations stay in the current page.
(() => {
  'use strict';

  const roles = Object.freeze(['TOP', 'JGL', 'MID', 'BOT', 'SUP']);
  const sides = ['ally', 'enemy'];
  const full = (1 << roles.length) - 1;
  const byRole = fn => Object.fromEntries(roles.map(role => [role, fn(role)]));
  const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const blank = x => x == null || x === '';
  const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

  // Only picks carry over, including picks from the other side. A ban lasts one game.
  function locked(history = []) {
    const names = new Set();
    for (const game of history) {
      for (const side of sides) {
        for (const role of roles) {
          const name = game?.[side]?.[role];
          if (!blank(name)) names.add(name);
        }
      }
    }
    return [...names];
  }

  function validate(state = {}) {
    if (!record(state)) return ['Expected a draft object.'];
    const {pool = globalThis.AtlasRoster, history = [], bans = []} = state;
    if (!Array.isArray(pool)) return ['Expected a champion pool.'];
    if (!Array.isArray(history) || history.length > 4) return ['Enter up to four completed games.'];
    if (!Array.isArray(bans) || bans.length > 10) return ['Enter up to ten current bans.'];

    const roster = new Map();
    for (const row of pool) {
      if (!record(row) || typeof row.name !== 'string' || !row.name.trim() || !record(row.roles))
        return ['Each champion needs a name and role ratings.'];
      if (roster.has(row.name)) return ['Duplicate champion in the pool: ' + row.name + '.'];
      const entries = Object.entries(row.roles);
      if (!entries.length || entries.some(([r, v]) => !roles.includes(r) ||
          !Number.isInteger(v) || v < 1 || v > 5))
        return ['Use role ratings from 1 to 5 for ' + row.name + '.'];
      roster.set(row.name, row.roles);
    }

    const errors = [];
    const used = new Map();

    function claim(name, where, role) {
      if (!roster.has(name)) {
        errors.push('Unknown champion at ' + where + '.');
        return;
      }
      if (role && !roster.get(name)[role])
        errors.push(name + ' has no ' + role + ' rating in this pool.');
      if (used.has(name))
        errors.push(name + ' at ' + where + ' conflicts with ' + used.get(name) + '.');
      else used.set(name, where);
    }

    function checkPicks(game, label, completed) {
      for (const side of sides) {
        const picks = game?.[side] === undefined ? {} : game[side];
        if (!record(picks) || Object.keys(picks).some(key => !roles.includes(key))) {
          errors.push('Check the role slots for ' + label + ' ' + side + '.');
          continue;
        }
        const missing = [];
        for (const role of roles) {
          if (!blank(picks[role])) claim(picks[role], label + ' ' + side + ' ' + role, role);
          else if (completed) missing.push(role);
        }
        if (missing.length) errors.push(label + ' ' + side + ' needs ' + missing.join(', ') + '.');
      }
    }

    for (let i = 0; i < history.length; i++) checkPicks(history[i], 'Game ' + (i + 1), true);
    for (const name of bans) if (!blank(name)) claim(name, 'current bans');
    checkPicks(state, 'current', false);
    return errors;
  }

  // Exact maximum-weight assignment. A bit marks a filled role. Process one
  // champion at a time, visiting masks in descending order. Adding a role always
  // increases the mask, so this champion can never fill two positions. For every
  // mask we need only its best score, since the unprocessed pool is identical.
  function solve(candidates, pinned) {
    const dp = Array(full + 1).fill(null);
    dp[0] = {score: 0, assignment: []};
    for (const {name, roles: grades} of candidates) {
      const edges = [];
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        if (grades[role] && (!pinned[role] || pinned[role] === name))
          edges.push({i, bit: 1 << i, rating: grades[role]});
      }
      if (!edges.length) continue;
      for (let mask = full - 1; mask >= 0; mask--) {
        const prefix = dp[mask];
        if (!prefix) continue;
        for (const {i, bit, rating} of edges) {
          if (mask & bit) continue;
          const next = mask | bit;
          const score = prefix.score + rating;
          if (dp[next] && dp[next].score >= score) continue;
          const assignment = prefix.assignment.slice();
          assignment[i] = name;
          dp[next] = {score, assignment};
        }
      }
    }
    if (!dp[full]) return null;
    const {score, assignment} = dp[full];
    return {score, picks: Object.fromEntries(roles.map((r, i) => [r, assignment[i]]))};
  }

  function plan(state = {}) {
    const errors = validate(state);
    const history = Array.isArray(state?.history) ? state.history : [];
    const previous = locked(history);
    const result = {
      ok: false, errors, best: null,
      alternatives: byRole(() => []), reserve: byRole(() => 0),
      available: byRole(() => []), locked: previous, remaining: Math.max(0, 4 - history.length),
    };
    if (errors.length) return result;

    const {pool = globalThis.AtlasRoster, ally = {}, enemy = {}, bans = []} = state;
    const spent = new Set([...previous, ...Object.values(enemy)]);
    const blocked = new Set([...spent, ...bans]);
    // Fixed ordering gives repeatable recommendations when two scores are equal.
    const candidates = pool.filter(c => !blocked.has(c.name))
        .sort((a, b) => compare(a.name, b.name));
    const pinned = new Set(Object.values(ally));
    for (const r of roles) {
      result.available[r] = candidates
          .filter(c => c.roles[r] && (!pinned.has(c.name) || ally[r] === c.name))
          .sort((a, b) => b.roles[r] - a.roles[r] || compare(a.name, b.name))
          .map(c => c.name);
    }
    const best = solve(candidates, ally);
    if (!best) {
      errors.push('No five distinct champions cover these roles. Free a pick or adjust the pool.');
      return result;
    }
    result.ok = true;
    result.best = best;
    const after = new Set([...spent, ...Object.values(best.picks)]);
    const grades = new Map(candidates.map(c => [c.name, c.roles]));
    for (const role of roles) {
      // Bans expire. Counts are per role, not additive across flex champions.
      if (result.remaining)
        result.reserve[role] = pool.filter(c => c.roles[role] && !after.has(c.name)).length;
      // Force the proposed pick, retain every other human choice, then re-solve
      // all uncommitted positions. Omit swaps that would strand another role.
      for (const name of result.available[role]) {
        if (name === best.picks[role]) continue;
        const team = solve(candidates, {...ally, [role]: name});
        if (team)
          result.alternatives[role].push({name, rating: grades.get(name)[role], ...team});
      }
      result.alternatives[role].sort((a, b) =>
          b.score - a.score || b.rating - a.rating || compare(a.name, b.name));
    }
    return result;
  }

  globalThis.AtlasEngine = Object.freeze({roles, plan, validate, locked});
})();
