// Fictional comfort grades for one practice squad, 1 (developing) to 5 (signature).
// Role coverage and tags are editorial examples, not live patch or player data.
(() => {
  'use strict';
  const champion = (name, roles, ...tags) => ({name, roles, tags});
  globalThis.AtlasRoster = [
    champion('Aatrox', {TOP: 3}, 'Flank', 'Sustain'),
    champion('Gnar', {TOP: 4}, 'Engage', 'Poke'),
    champion('Ornn', {TOP: 5}, 'Engage', 'Scaling'),
    champion('Renekton', {TOP: 5}, 'Pressure', 'Flank'),
    champion('Fiora', {TOP: 2}, 'Split push', 'Duel'),
    champion('Camille', {TOP: 3}, 'Pick', 'Split push'),
    champion("K'Sante", {TOP: 4}, 'Peel', 'Frontline'),
    champion('Jax', {TOP: 4, JGL: 1}, 'Duel', 'Split push'),
    champion('Rumble', {TOP: 5, MID: 3}, 'Zone', 'Pressure'),
    champion('Kennen', {TOP: 3, MID: 2}, 'Flank', 'Engage'),
    champion('Gragas', {TOP: 4, JGL: 3, MID: 2, SUP: 2}, 'Peel', 'Engage'),
    champion('Ambessa', {TOP: 2}, 'Dive', 'Duel'),
    champion('Sion', {TOP: 3}, 'Frontline', 'Engage'),
    champion('Jayce', {TOP: 2, MID: 3}, 'Poke', 'Pressure'),

    champion('Vi', {JGL: 5}, 'Dive', 'Pick'),
    champion('Sejuani', {JGL: 4, TOP: 2}, 'Engage', 'Frontline'),
    champion('Jarvan IV', {JGL: 3}, 'Engage', 'Dive'),
    champion('Wukong', {JGL: 5, TOP: 2}, 'Flank', 'Engage'),
    champion('Xin Zhao', {JGL: 4}, 'Pressure', 'Duel'),
    champion('Lee Sin', {JGL: 5}, 'Pick', 'Pressure'),
    champion('Skarner', {JGL: 4, TOP: 2}, 'Pick', 'Frontline'),
    champion('Nocturne', {JGL: 2}, 'Dive', 'Pick'),
    champion('Maokai', {JGL: 4, SUP: 4, TOP: 3}, 'Engage', 'Vision'),
    champion('Poppy', {JGL: 5, SUP: 5, TOP: 3}, 'Peel', 'Frontline'),
    champion('Viego', {JGL: 3}, 'Resets', 'Duel'),
    champion('Kindred', {JGL: 2}, 'Scaling', 'Peel'),
    champion('Nidalee', {JGL: 1}, 'Poke', 'Pressure'),
    champion('Ivern', {JGL: 2}, 'Shields', 'Peel'),

    champion('Ahri', {MID: 5}, 'Pick', 'Roam'),
    champion('Orianna', {MID: 5}, 'Zone', 'Teamfight'),
    champion('Azir', {MID: 4}, 'Scaling', 'Zone'),
    champion('Taliyah', {MID: 5, JGL: 3}, 'Roam', 'Zone'),
    champion('Sylas', {MID: 3, TOP: 1}, 'Dive', 'Sustain'),
    champion('Syndra', {MID: 5}, 'Burst', 'Pick'),
    champion('Viktor', {MID: 4}, 'Scaling', 'Zone'),
    champion('Galio', {MID: 4, SUP: 2}, 'Roam', 'Peel'),
    champion('Akali', {MID: 3, TOP: 2}, 'Flank', 'Burst'),
    champion('Ryze', {MID: 2, TOP: 1}, 'Scaling', 'Roam'),
    champion('LeBlanc', {MID: 2}, 'Burst', 'Pick'),
    champion('Lissandra', {MID: 3}, 'Engage', 'Pick'),
    champion('Twisted Fate', {MID: 1}, 'Roam', 'Pick'),
    champion('Annie', {MID: 2, SUP: 1}, 'Burst', 'Engage'),

    champion("Kai'Sa", {BOT: 5}, 'Scaling', 'Dive'),
    champion('Jinx', {BOT: 5}, 'Scaling', 'Resets'),
    champion('Xayah', {BOT: 4}, 'Peel', 'Teamfight'),
    champion('Ezreal', {BOT: 4}, 'Poke', 'Mobility'),
    champion('Varus', {BOT: 5, MID: 2}, 'Poke', 'Pick'),
    champion('Ashe', {BOT: 4, SUP: 2}, 'Pick', 'Vision'),
    champion('Caitlyn', {BOT: 3}, 'Pressure', 'Siege'),
    champion('Jhin', {BOT: 3}, 'Pick', 'Poke'),
    champion('Aphelios', {BOT: 3}, 'Scaling', 'Teamfight'),
    champion('Sivir', {BOT: 3}, 'Waveclear', 'Engage'),
    champion('Kalista', {BOT: 2}, 'Pressure', 'Mobility'),
    champion('Draven', {BOT: 1}, 'Pressure', 'Burst'),
    champion('Tristana', {BOT: 4, MID: 3}, 'Siege', 'Resets'),
    champion('Ziggs', {BOT: 2, MID: 3}, 'Siege', 'Poke'),

    champion('Nautilus', {SUP: 4}, 'Engage', 'Pick'),
    champion('Rakan', {SUP: 5}, 'Engage', 'Peel'),
    champion('Braum', {SUP: 4}, 'Peel', 'Frontline'),
    champion('Alistar', {SUP: 4}, 'Engage', 'Frontline'),
    champion('Rell', {SUP: 5}, 'Engage', 'Teamfight'),
    champion('Leona', {SUP: 5}, 'Engage', 'Frontline'),
    champion('Thresh', {SUP: 3}, 'Pick', 'Peel'),
    champion('Lulu', {SUP: 3}, 'Shields', 'Peel'),
    champion('Nami', {SUP: 3}, 'Sustain', 'Engage'),
    champion('Renata Glasc', {SUP: 2}, 'Peel', 'Zone'),
    champion('Bard', {SUP: 2}, 'Roam', 'Pick'),
    champion('Milio', {SUP: 2}, 'Shields', 'Peel'),
    champion('Taric', {SUP: 1}, 'Sustain', 'Teamfight'),
    champion('Karma', {SUP: 3, MID: 2, TOP: 1}, 'Shields', 'Poke'),
  ];

  // Game three forces a trade-off. Poppy is our best jungler and support.
  globalThis.AtlasExample = {
    history: [
      {
        ally: {TOP: 'Ornn', JGL: 'Sejuani', MID: 'Orianna', BOT: 'Jinx', SUP: 'Braum'},
        enemy: {TOP: 'Renekton', JGL: 'Xin Zhao', MID: 'Azir', BOT: "Kai'Sa", SUP: 'Rell'},
      },
      {
        ally: {TOP: "K'Sante", JGL: 'Lee Sin', MID: 'Ahri', BOT: 'Ezreal', SUP: 'Alistar'},
        enemy: {TOP: 'Rumble', JGL: 'Maokai', MID: 'Sylas', BOT: 'Varus', SUP: 'Leona'},
      },
    ],
    ally: {TOP: 'Gnar', BOT: 'Xayah'},
    enemy: {JGL: 'Vi', SUP: 'Nautilus'},
    bans: ['Wukong', 'Taliyah', 'Rakan'],
  };
})();
