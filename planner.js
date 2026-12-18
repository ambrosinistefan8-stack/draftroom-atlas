(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {roles, plan, validate, locked} = AtlasEngine;
  const clone = x => JSON.parse(JSON.stringify(x));
  const esc = x => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const labels = {TOP: 'Top', JGL: 'Jungle', MID: 'Mid', BOT: 'Bot', SUP: 'Support'};
  const paths = ['M3 18V3h15l-4 4H7v7ZM13 12h5v6h-5z', 'M11 19C4 17 3 10 3 5l6 6L8 2l5 5-2 12ZM15 14l4-11-5 5', 'M2 15 15 2l4 4L6 19zM3 7V3h4m7 15h4v-4', 'M18 3v15H3l4-4h7V7ZM3 3h5v5H3z', 'M3 4h15l-3 4H6zM5 11l5.5 8L16 11M10.5 8v10'];
  const roleIcon = r => `<span class="role"><svg aria-hidden="true" viewBox="0 0 21 21"><path d="${paths[roles.indexOf(r)]}"/></svg>${r}</span>`;
  const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
  const hills = '<svg class="terrain" viewBox="0 0 300 200" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">' + Array.from({length: 24}, (_, i) => `<path d="M ${300 - i * 9} -15 C ${310 - i * 9} 68 ${136 + i * 5} 52 ${190 + i * 6} 123 S 302 158 295 245" fill="none" stroke="#b1df8b" stroke-opacity=".145" stroke-width="1.1"/>`).join('') + '</svg>';
  const blank = () => ({history: [], ally: {}, enemy: {}, bans: []});
  const initial = example => ({...clone(example ? AtlasExample : blank()), pool: clone(AtlasRoster), example});
  let state = initial(true), role = 'JGL', report, undo = [], timer;
  const pop = $('popup');
  const grade = (n, r) => state.pool.find(x => x.name === n).roles[r];

  function toast(t) {
    clearTimeout(timer);
    $('toast').textContent = t;
    timer = setTimeout(() => $('toast').textContent = '', 3400)
  }

  function modal(title, content) {
    $('dialog-title').textContent = title;
    $('contents').innerHTML = content;
    if (!pop.open) pop.showModal();
    pop.scrollTop = 0;
  }

  function commit(change, msg) {
    const next = clone(state);
    change(next);
    const errors = validate(next);
    if (errors.length) {
      toast(errors[0]);
      return
    }
    undo.push(state);
    if (undo.length > 100) undo.shift();
    state = next;
    pop.close();
    render();
    if (msg) toast(msg);
  }

  function count(team) {
    return Object.values(team).filter(Boolean).length
  }

  function drawSlot(side, r) {
    const own = side === 'ally', selected = state[side][r], hint = own && !selected && report.best?.picks[r];
    const n = selected || hint, c = n && state.pool.find(x => x.name === n);
    const prefix = own ? 'Our' : 'Opponent';
    const body = n ? `<span><strong>${esc(n)}</strong><small>${hint ? 'Suggested · ' : ''}${esc(c.tags.join(' · '))}</small></span>${own ? '<b>' + c.roles[r] + '<em>/5</em></b>' : '<span>›</span>'}` : '<span>+ Choose pick</span>';
    return `<button class="cell ${side} ${hint ? 'suggest' : n ? '' : 'ghost'}" data-slot="${side}:${r}" aria-label="${prefix} ${labels[r]}, ${hint ? 'suggested ' : ''}${esc(n || 'choose pick')}">${body}</button>`
  }

  function render() {
    report = plan(state);
    const a = count(state.ally), b = count(state.enemy), game = state.history.length + 1;
    $('mode').textContent = (state.example ? 'Practice series' : 'Custom series') + '   /   Best of 5';
    $('timeline').innerHTML = Array.from({length: 5}, (_, i) => i + 1 < game ?
        `<button class="step done" data-history="${i}" aria-label="Review game ${i + 1}">G${i + 1} <span>✓</span></button>` :
        i + 1 === game ? `<span class="step current" aria-current="step"><span>●</span> Game ${game}</span>` : `<span class="step later">G${i + 1}</span>`).join('');
    $('board').innerHTML = `
 <div class="row"><h2>Draft board</h2><div class="controls">
 <button id="undo" ${undo.length ? '' : 'disabled'}>↶ Undo</button>
 <button id="locks" class="outline">${report.locked.length} locked</button>
 </div></div>
 <div class="teams"><div class="team">Our team <b>${a} / 5</b></div><div></div><div class="team foe">Opponent <b>${b} / 5</b></div></div>
 ${roles.map(r => '<div class="pair">' + drawSlot('ally', r) + roleIcon(r) + drawSlot('enemy', r) + '</div>').join('')}
 <div class="legend"><span><i class="dot"></i>Suggested pick</span><span>Select a slot to change it</span></div>
 <div class="champs bans"><span class="label">Bans · ${state.bans.length}/10</span>
 ${state.bans.map((n, i) => `<button class="pill" data-unban="${i}" aria-label="Remove ban ${esc(n)}">${esc(n)} ×</button>`).join('')}
 <button id="ban" class="compact outline" ${state.bans.length === 10 ? 'disabled' : ''}>+ Ban</button></div>
 <div class="next"><span>${a + b < 10 ? (10 - a - b) + ' picks left to confirm' : game === 5 ? 'All five games planned' : 'All ten picks confirmed'}</span><button class="dark" id="record" ${a + b < 10 ? 'disabled' : ''}>${game === 5 ? 'Review series' : 'Record game ' + game + ' →'}</button></div>`;
    updateStrategy();
    renderCompare();
    $('depth').innerHTML = `<div><h3>${game === 5 ? 'Final game' : 'Next-game depth'}</h3><small>${game === 5 ? 'No reserve needed' : 'After this plan · bans expire'}</small></div>` +
        roles.map(r => {
          const n = report.reserve[r];
          return `<div><div class="metric"><span>${r}</span><b>${report.ok && game < 5 ? n : '–'}</b></div><div class="track"><i style="width:${100 * n / state.pool.filter(x => x.roles[r]).length}%"></i></div></div>`
        }).join('');
  }

  function updateStrategy() {
    const choice = report.best, open = 5 - count(state.ally);
    let note = 'All five positions are filled. Check the opponent and record the game when ready.';
    if (!report.ok) note = report.errors.join(' ');
    else if (open) {
      note = roles.filter(r => !state.ally[r]).map(r => choice.picks[r] + ' at ' + labels[r].toLowerCase()).join(' · ') + '.';
      const flex = roles.find(r => !state.ally[r] && report.alternatives[r].some(alt => alt.rating > grade(choice.picks[r], r) && alt.score < choice.score));
      if (flex) {
        const alt = report.alternatives[flex].find(x => x.rating > grade(choice.picks[flex], flex) && x.score < choice.score);
        const to = roles.find(r => choice.picks[r] === alt.name);
        if (to) {
          const gain = choice.score - alt.score;
          note = 'Save ' + alt.name + ' for ' + labels[to].toLowerCase() + '. Picking ' + choice.picks[flex] + ' for ' + labels[flex].toLowerCase() + ' adds ' + gain + (gain === 1 ? ' point' : ' points') + ' to the team score.';
        }
      }
    }
    $('strategy').innerHTML = hills + `<div class="label">Lineup projection</div>
 <div class="score">${choice?.score ?? '–'}<small> / 25</small><span class="scorelabel">Team comfort</span></div>
 <p>${esc(note)}</p><button class="action" id="fill" ${choice ? '' : 'disabled'}>${open ? 'Fill ' + open + ' open role' + (open > 1 ? 's' : '') : 'Review lineup'} ${arrow}</button>`;
  }

  function renderCompare() {
    const best = report.best;
    const options = best ? [{
      name: best.picks[role],
      score: best.score,
      picks: best.picks
    }, ...report.alternatives[role].slice(0, 2)] : [];
    $('comparison').innerHTML = `<div class="row"><h2>Compare picks</h2><button id="grades" class="link compact">Edit grades</button></div>
 <div class="switches">${roles.map(r => `<button data-role="${r}" aria-pressed="${role === r}" class="${role === r ? 'active' : ''}">${r}</button>`).join('')}</div>
 ${options.map((item, i) => {
      const changed = roles.filter(r => r !== role && item.picks[r] !== best.picks[r]);
      const diff = item.score - best.score;
      const moves = changed.map(r => r + ' → ' + esc(item.picks[r])).join('<br>');
      const detail = i ? (moves || 'No other swap') : 'Current plan';
      const tone = !i || diff > 0 ? 'topmark' : diff < 0 ? 'down' : '';
      const gain = diff > 0 ? ' (+' + diff + ')' : '';
      return `<button class="line" data-choice="${esc(item.name)}"><span>${esc(item.name)}</span><small>${detail}</small><b class="${tone}">${item.score}/25${gain}</b></button>`
    }).join('')}
 <p>${best ? 'Pick a row to pin ' + labels[role].toLowerCase() + '. All open roles adjust together.' : 'Change a pick or remove a ban to find a lineup.'}</p>`;
  }

  function historyHTML(h) {
    return h.map((g, i) => `<h3>Game ${i + 1}</h3><p>Our team · ${esc(roles.map(r => g.ally[r]).join(', '))}<br>Opponent · ${esc(roles.map(r => g.enemy[r]).join(', '))}</p>`).join('') || '<p>No earlier picks in this series.</p>'
  }

  function picker(side, r) {
    const current = state[side]?.[r], isBan = side === 'ban', editing = side === 'grade';
    const heading = editing ? 'Edit comfort grades' : isBan ? 'Ban for this game' : (side === 'ally' ? 'Our team' : 'Opponent') + ' · ' + labels[r];
    modal(heading, `<p>${editing ? 'Use 1 for developing and 5 for signature picks. Changes apply to this series.' : isBan ? 'A ban expires when you record this game.' : 'Earlier picks and current bans are unavailable.'}</p>
 <input type="search" id="filter" aria-label="Search champions" placeholder="Search champions" autocomplete="off">
 ${current ? '<button id="clear" class="outline compact">Clear ' + esc(current) + '</button>' : ''}
 <div id="choices"></div>`);
    const refresh = () => {
      const q = $('filter').value.trim().toLowerCase();
      const rows = state.pool.filter(x => (!r || x.roles[r]) && x.name.toLowerCase().includes(q))
          .sort((a, b) => (r ? b.roles[r] - a.roles[r] : 0) || a.name.localeCompare(b.name));
      $('choices').innerHTML = rows.map(x => {
        const n = x.name;
        if (editing) return `<div class="line"><span>${esc(n)}</span><small>${r}</small><select aria-label="Grade for ${esc(n)}" data-grade="${esc(n)}">${[1, 2, 3, 4, 5].map(v => '<option ' + (v === x.roles[r] ? 'selected' : '') + '>' + v + '</option>').join('')}</select></div>`;
        const used = state.history.findIndex(g => locked([g]).includes(n));
        const unavailable = used >= 0 ? 'Game ' + (used + 1) : state.bans.includes(n) ? 'Banned' : n !== current && [...Object.values(state.ally), ...Object.values(state.enemy)].includes(n) ? 'Picked' : '';
        const detail = unavailable || (isBan ? Object.keys(x.roles).join(' / ') : x.tags.join(' · '));
        return `<button class="line" data-pick="${esc(n)}" ${unavailable ? 'disabled' : ''}>${esc(n)}<small>${esc(detail)}</small>${r && !unavailable && side === 'ally' ? '<b>' + x.roles[r] + '/5</b>' : ''}</button>`;
      }).join('') || '<p>No matches in this practice pool.</p>';
    };
    $('filter').oninput = refresh;
    refresh();
    $('filter').focus();
    if (current) $('clear').onclick = () => commit(s => delete s[side][r]);
    if (editing) {
      const changes = new Map();
      $('choices').onchange = e => changes.set(e.target.dataset.grade, Number(e.target.value));
      $('filter').oninput = () => {
        refresh();
        for (const el of $('choices').querySelectorAll('select')) if (changes.has(el.dataset.grade)) el.value = changes.get(el.dataset.grade)
      };
      $('contents').insertAdjacentHTML('beforeend', '<button class="action" id="save">Apply ' + labels[r].toLowerCase() + ' grades ' + arrow + '</button>');
      $('save').onclick = () => commit(s => {
        for (const x of s.pool) if (changes.has(x.name)) x.roles[r] = changes.get(x.name)
      }, 'Grades updated');
      return
    }
    $('choices').onclick = e => {
      const b = e.target.closest('button[data-pick]');
      if (!b || b.disabled) return;
      commit(s => {
        if (isBan) s.bans.push(b.dataset.pick); else s[side][r] = b.dataset.pick
      });
    };
  }

  function confirmAction(title, text, caption, fn) {
    modal(title, `<p>${esc(text)}</p><button id="accept" class="action">${esc(caption)} ${arrow}</button>`);
    $('accept').onclick = () => {
      pop.close();
      fn()
    };
  }

  $('close').onclick = () => pop.close();
  $('how').onclick = () => modal('How to use the board', `
<h3>Plan a practice series</h3><p>Play out a best of five on paper. Once either side picks a champion, that champion is unavailable in later games. Bans last one game.</p>
<h3>Read the recommendation</h3><p>Green slots with a dashed border are suggestions. A score adds up five comfort grades from 1 to 5. It measures practice experience in a fictional pool, not win probability. The planner chooses distinct champions for open roles while preserving your picks.</p>
<h3>Test a change</h3><p>Choose JGL and try Poppy. Check the support pick, then undo. Change grades under Compare picks to reflect your own squad. Opponent choices are manual.</p>
<h3>Move forward</h3><p>Confirm both teams to record a game. Depth counts next-game options per role if this plan holds, before further opponent picks. Flex options can count in more than one role.</p>
<p>For practice and post-match review. No live game or personal player data.</p>`);
  for (const key of ['reset', 'new']) $(key).onclick = () => confirmAction(key === 'new' ? 'Start a new series?' : 'Load the example?', key === 'new' ? 'Clear both sides and all earlier games. Keep your comfort grades.' : 'Restore the game-three example and the original grades. You can undo this change.', key === 'new' ? 'Start series' : 'Load example', () => {
    role = 'JGL';
    commit(s => {
      const pool = s.pool;
      Object.assign(s, initial(key === 'reset'));
      if (key === 'new') s.pool = pool;
    });
  });
  $('export').onclick = () => {
    const data = JSON.stringify({
      version: 1,
      series: state,
      plan: report.best,
      locked: report.locked,
      depth: report.reserve
    }, null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
    a.download = 'atlas-game-' + (state.history.length + 1) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  document.querySelector('main').onclick = e => {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const d = el.dataset;
    if (d.slot) {
      const [side, r] = d.slot.split(':');
      picker(side, r);
      return
    }
    if (d.role) {
      role = d.role;
      renderCompare();
      return
    }
    if (d.choice) {
      commit(s => {
        s.ally[role] = d.choice
      }, d.choice + ' selected for ' + labels[role].toLowerCase());
      return
    }
    if (d.unban != null) {
      commit(s => s.bans.splice(+d.unban, 1));
      return
    }
    if (d.history != null) {
      modal('Earlier picks', historyHTML([state.history[+d.history]]).replace('Game 1', 'Game ' + (+d.history + 1)));
      return
    }
    switch (el.id) {
      case 'undo':
        if (undo.length) {
          state = undo.pop();
          render();
          toast('Previous board restored')
        }
        break;
      case 'locks':
        modal('Series locks', historyHTML(state.history) + '<p>Both sides lose access to all champions picked in earlier games.</p>');
        break;
      case 'ban':
        picker('ban');
        break;
      case 'grades':
        picker('grade', role);
        break;
      case 'fill':
        if (!report.ok) return;
        if (count(state.ally) < 5) commit(s => s.ally = {...report.best.picks}, 'Our five picks are confirmed');
        else modal('Lineup review', roles.map(r => `<div class="line"><span>${labels[r]}</span><small>${esc(state.ally[r])}</small><b>${grade(state.ally[r], r)}/5</b></div>`).join('') + '<p>Comfort total · ' + report.best.score + ' / 25</p>');
        break;
      case 'record':
        if (count(state.ally) !== 5 || count(state.enemy) !== 5) return;
        if (state.history.length === 4) {
          modal('Full series', historyHTML([...state.history, state]));
          return
        }
        confirmAction('Record game ' + (state.history.length + 1) + '?', 'All ten picks will be locked for both sides. Current bans will expire.', 'Record and advance', () => commit(s => {
          s.history.push({ally: s.ally, enemy: s.enemy});
          s.ally = {};
          s.enemy = {};
          s.bans = [];
        }, 'Game recorded. Ten more champions are locked.'));
        break;
    }
  };
  $('notice').textContent = "Draftroom Atlas isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.";
  render();
})();
