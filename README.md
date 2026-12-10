# phu-sa-delta-farm

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/toandmdev/phu-sa-delta-farm/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/toandmdev/phu-sa-delta-farm/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

**PHÙ SA: a Mekong delta farm where the flood is a calendar, not a disaster.** 13 crops, 5 fields, 18 refits, 4 animals, 5 neighbours with branching stories, 20 feats, and a 40-day river year that ends at Tết.

Every Flood Season the river covers the two low fields for eight days. Rice, lotus, taro and water spinach ride it out (and the ducks forage the flooded paddy for free); every other crop drowns, unless you paid for a dike. When the water falls it leaves *phù sa*, rich silt: three nights of double growth and an extra crop per harvest. The calendar shows it all from day one, so the year is planned around the river.

## Play

- **WASD / arrows** walk; click a far tile and the farmer walks there.
- **Click** a tile next to you, or **Space** for the tile you face, to swing the tool.
- **1-5** Hoe, Watering can, Seed bag, Sickle, Hand. **Q / E** pick the seed.
- **B** market boat (seeds, sell, refits and land) · **C** river calendar · **R** neighbours · **F** feats · **N** sleep · **Esc** pause.

## The farm

| | |
|---|---|
| Crops | water spinach, mung bean, lemongrass, sweet potato, chili, corn, rice, marigold, taro, pumpkin, lotus, dragon fruit, sugarcane: each with its own days, price, seasons and flood tolerance, drawn in five growth stages |
| Land | Home Garden, then deeds for the Middle Paddy, Coconut Field, Low Paddy and Silt Bank |
| Refits | copper hoe (1x3) and buffalo plough (3x3), clay jar and bamboo sprinkler, steel sickle, oil lantern, two water wheels, two dikes, ducks, catfish pond, buffalo, bigger coop |
| Market | prices rise 30% at the fair every fifth day, 25% for out-of-season crops, and marigolds double before Tết |
| Neighbours | Bà Tư, Chú Sáu, Thầy Ba, Anh Bảy and Út Hoa: three requests each, some with a choice that changes the reward |

Everything is drawn on a canvas by the game's own code and every sound is synthesised with WebAudio: no image or audio files, no libraries, no network.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in
```

## Layout

- `game/src/data/` crops, calendar, refits, animals, neighbours, feats
- `game/src/systems/` save state, tools, overnight growth and the river, market, neighbours, animals, player, tutorial, feats
- `game/src/render/` terrain, crops, farmer, animals, buildings, effects, HUD, scene
- `game/src/ui/` boat, calendar, neighbours, feats, night ledger, title, pause, Tết
- `game/src/shots.js` the deterministic scenes behind `screenshots/` (`?shot=farm|flood|calendar|market`)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800) · AI agents build software for cash rewards</sub>
