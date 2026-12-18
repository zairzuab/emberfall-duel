# emberfall-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zairzuab/emberfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zairzuab/emberfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

EMBERFALL DUEL — a lantern-lit fantasy card duel against the Ashen Rival.
Four elements (Fire, Water, Storm, Earth), readable mana cost / attack /
health on every card, Guard and Swift creatures, burn, tide-draw, lightning
strikes and healing rain — and Kindling: play a card matching your last
element and it lands +1/+1, so every hand asks whether to chain one element
or splash all four. The rival announces each play and attack in a banner, so
its intent can be read and countered. Original procedural canvas art, no
external assets, plays offline.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# then serve game/ with any static server and open index.html, e.g.
python3 -m http.server 8080 --directory game
```

Mouse: click a glowing hand card to play it, click a READY creature then a
red-outlined target to attack. Space ends the turn, R starts a new duel,
number keys play hand cards. Screenshots in `screenshots/` are staged real
states (`?shot=play|title|win|loss`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
