# Draftroom Atlas

[Open the practice board](https://ambrosinistefan8-stack.github.io/draftroom-atlas/) · [Watch the 43-second walkthrough](https://youtu.be/JnxlpC2MNKc)

Draftroom Atlas is an offline practice board for coaches reviewing a best-of-five League of Legends series. In game three, would you put Poppy in jungle or save her for support? The board shows how each option changes the other four picks and the squad's overall comfort score.

## Run locally

Keep the project files together and open `index.html` in a modern desktop browser. The board runs directly from the folder. It needs no server, sign-in, network connection, API key or package installation. Edits stay in the current tab. Use **Export** to save a JSON snapshot before closing or reloading the page.

## Try the game-three decision

1. Choose **Load example**. The two completed games have locked 20 champions. Gnar and Xayah are already on your side. The opponent has Vi and Nautilus. The current bans are Wukong, Taliyah and Rakan.
2. Look at the suggested five. Poppy has the top grade in both jungle and support. The team can pick her only once.
3. In **Compare picks**, select **JGL** (jungle) and compare Poppy with Skarner. Check the change at support as well as the total.

| Plan | Top | Jungle | Mid | Bot | Support | Total |
| --- | --- | --- | --- | --- | --- | --- |
| Highest combined grade | Gnar 4 | Skarner 4 | Syndra 5 | Xayah 4 | Poppy 5 | **22/25** |
| Poppy in jungle | Gnar 4 | Poppy 5 | Syndra 5 | Xayah 4 | Karma 3 | **21/25** |

The swap gains one point in jungle and costs two at support. Karma is one of several equally rated replacements. A coach can still choose that trade if the matchup calls for it.

## Plan a series

- Choose **New series** to start from game one. Use the role slots to enter known picks on either side. Add the current bans and edit the squad's comfort grades to test your own assumptions.
- Compare the options while roles are open. In the example, **Fill 3 open roles** applies the suggested picks on your side. Use **Undo** to revisit a decision.
- Complete both lineups before recording a game. Each recorded game removes all ten picks from both teams' future options. By game five, 40 names are unavailable before the first ban. Ordinary bans expire at the end of each game.
- Check next-game depth before committing. It counts each role's remaining candidates after your suggested five and the opponent's known picks. A flex champion can appear in several counts. Adding these counts would overstate the number of champions available.

## How the search works

Each allowed champion and role pairing has a practice grade from 1 to 5. The engine maximizes the sum across five distinct champions while respecting the coach's fixed slots, series locks, opposing picks and current bans.

Five roles have 32 possible subsets. The engine considers one champion at a time and retains the highest total for each subset of filled roles. It processes larger bitmasks first so a single champion cannot occupy two positions. To compare a substitution, it fixes that choice, preserves the other manual picks and solves the remaining slots again. If no complete assignment exists, the board withholds a recommendation.

## Scope and sources

The 70 names come from the [champion directory](https://www.leagueoflegends.com/en-us/champions/). The series model follows the [Fearless Draft format](https://lolesports.com/en-US/news/lol-esports-in-2025). The sample series, role coverage, tags and grades are fictional practice data. The pool is deliberately limited.

The score measures the squad's stated comfort. It cannot predict win probability, matchup quality, team synergy or future opponent choices. Coaches enter draft positions manually and decide when a series is over. This tool is for preparation and review only. It reads no game client, player account, match feed or live patch data.

## Verify the engine

With Node.js 24 or 26, run the following command from this folder.

```sh
node --test tests/engine.test.mjs
```

The tests cover the example, role conflicts, expired bans, both teams' locks, game five and exhausted pools. An independent exhaustive search checks the recommendations and substitution scores across 128 reproducible sample pools.

## License and attribution

The original code and documentation are available under the [BSD 3-Clause license](LICENSE). Champion names identify the draft options. All third-party names, trademarks and associated rights remain with their owners. This independent practice prototype is free to use. It contains no game artwork, official client data or player records.

Draftroom Atlas isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
