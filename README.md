# Rainpost Garden

[![Make the best gardening game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/qingwaUU/rainpost-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/qingwaUU/rainpost-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Grow the cove's winter provisions on nine terraced beds. You have 18 days, from spring to autumn, to earn 240 contract points. Open `game/index.html` in desktop Chrome to play offline — the game is static files with no network requests.

## How it plays

- Select a bed with the mouse or arrow keys. Choose seeds with 1–3 or the seed inventory.
- Use P to plant, W to water, H to harvest, R to refill and Space to end the day. Enter uses the current tool. The action buttons work with the mouse.
- Three crops pay on different schedules: Sunroot takes 3 moist nights and pays 5, Ribbon Pea takes 4 and pays 8, Moonbeet takes 4 and pays 9. Harvesting in a crop's own season pays a bonus — Sunroot +3 in spring, Ribbon Pea +3 in summer, Moonbeet +6 in autumn — and a crop grown outside its season needs one extra moist night.
- Water carries between days: one pour adds a level of moisture (up to two), rain soaks every bed, and heat dries them twice as fast. The can holds five pours and the cistern gives one refill a day.
- Soil carries too: every harvest spends soil — Moonbeet spends two — and a bed left fallow recovers a point overnight. Spent soil grows nothing, so rotation is the whole game: rest a bed, plant peas, save the rich beds for Moonbeet.
- Every harvest returns seeds — two in season, one out of it. The last day is your final harvest before the season closes.

## Layout

- `game/rules.js` — the season: crops, weather, water, soil, scoring.
- `game/art.js` — the terrace, the beds, the crops at every stage, and the keeper.
- `game/garden.js` — the controls, the inventories, the calendar, and the ending.
- `game/garden.css` — the look. `game/index.html` — the page.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` and writes `dossier.json` with the kit's vendored library.

The screenshots are browser captures of this game, one per season. For the make.fun entrypoint, run `main.ts` under Node.js 22.18+ with `MAKEFUN_OUTPUT_DIR` set to a clean output directory.
