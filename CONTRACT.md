# Treat Patrol: build contract

Cute mobile first tower defense. Cats and dogs guard the treat bowl from things pets hate. Published as a claude.ai artifact: static files, no build step.

## Rules for all files
- Classic scripts (no modules, no libraries), each an IIFE that adds to `window.TP`. Read `js/data.js` first; do not edit it (the engine agent may tune numbers only). Load order: data, engine, pets, world, audio, board, app. No file touches another's exports at load time, only inside functions.
- Edit ONLY your own files. No git, no publishing, no servers left running, no new dependencies.
- Sandbox: no alert/confirm/prompt, no external requests except Google Fonts, no downloads. localStorage in try/catch.
- User facing text: plain friendly English, sentence case, no em dashes, no arrow characters, no emoji. "-ize" spellings.
- Must run at 60fps on a phone: no canvas shadowBlur or ctx.filter in per frame drawing, no per frame gradients in big numbers.
- Respect prefers-reduced-motion for decorative motion.

## Art direction
Chunky sticker look: cocoa outline `#4a2b29`, rounded joins, flat fills with one soft shade plane, light from top left, blush cheeks. UI palette: coral pink `#ff9d8a` dominant, butter `#ffe08a` support, tomato `#ec4a36` accent, white cards, cocoa text. No purple gradients, no navy, no neon. Fonts: Sniglet 800 for titles and numbers, Nunito 600/800 for body (Google Fonts, with fallbacks). Single light palette in both viewer themes (`color-scheme: light`).

## Units
Board is 9x11 cells. Game coordinates are in cells (cell center c+.5, r+.5). The renderer scales by `s` CSS pixels per cell.

## js/engine.js (pure, no DOM, Node loadable via require after data.js)
- `TP.newGame({level, diff, team, hero, run?})` returns `g`. level is a 0 based index, diff 0..2, team = array of pet ids, hero = hero id. If `run` is given, restore it.
- `g` fields: `level, diff, team, hero, paths` (array of `{pts:[[x,y]..center coords], len}`), `blocked` (Set of "c,r" path cells plus props), `props` (array `{c,r,v}`: 5 to 10 seeded blocked decoration cells, v 0..1 random variant, never on a path), `coins, lives, maxLives, wave` (waves completed), `waves` (total), `active` (wave running), `over` (0 playing, 1 won, -1 lost), `t` (seconds), `foes, pets, shots, clouds`, `ab` (seconds left on ability cooldown), `rage` (seconds left), `fx` (array of visual events; the renderer drains it with splice; engine caps it at 200).
- foe: `{id, k, hp, max, d (distance), path, x, y, dir (radians), hit (flash seconds), slowT, stunT, scale}`.
- pet: `{id, k (pet or hero id), c, r, lv (1..3), mode ('first'|'strong'), atk (0..1, set to 1 on attack, decays), face (-1|1), spent, buffed (bool)}`.
- shot: `{pr, x, y, a (angle), t}`. cloud: `{x,y,r,t,max}`.
- fx events `{k, x, y, ...}`: `hit{pr}`, `burst{r,pr}`, `pulse{r,pr}`, `beam{x2,y2,pr}`, `chain{pts}`, `pop{foe}`, `coin{n}`, `leak{n}`, `place{pet}`, `upgrade{pet}`, `sell`, `heal`, `ability{ab}`, `wave{n}`, `waveEnd{n,bonus}`, `win`, `lose`, `bossIn`.
- `TP.step(g, dt)`; caller uses dt = 1/60.
- `TP.canPlace(g,k,c,r)` (terrain, coins and hero once rule), `TP.freeCell(g,c,r)` (terrain only), `TP.place(g,k,c,r)` returns pet or null, `TP.upgradeCost(g,pet)` (null at max), `TP.upgrade(g,pet)`, `TP.sellValue(pet)` (70%; heroes 0 and cannot be sold but may be sold for re-placement: hero sell returns 70% of upgrades), `TP.sell(g,pet)`, `TP.stats(k,lv)` returns `{dmg,rate,range,buff,coin}`.
- `TP.startWave(g)`, `TP.useAbility(g)` returns bool (needs hero placed, wave active, ab<=0), `TP.waveInfo(level,w)` returns `[{k,n}]` for the preview of wave index w.
- `TP.saveRun(g)` returns plain JSON as of the last moment no wave was active; `TP.stars(g)` 1..3.

## js/pets.js
- `TP.drawPet(ctx, k, x, y, s, o)` draws pet or hero centered at x,y in a box of side s px; feet near y+.42s. `o = {t (seconds), face, atk, lv, sleepy, silhouette, still}`. Level shows as a cushion under the pet: 1 none, 2 butter cushion, 3 tomato cushion with gold trim.
- `TP.petIcon(k, px, {silhouette})` returns a cached canvas (2x density, CSS size px).

## js/world.js
- `TP.drawFoe(ctx, k, x, y, s, o)` `o={t, dir, hit, slow, stun}`; no health bar.
- `TP.drawShot(ctx, pr, x, y, s, a, t)` for yarn, snow, bone, water, star, moon, shuriken, stick, coin.
- `TP.paintBoard(ctx, level, s, {props})` paints the static ground, checker, path, props, entry signs (s px per cell, whole 9x11 board) in the world's look. `TP.drawBowl(ctx, x, y, s, hurt01)` the treat bowl at the path end.
- `TP.levelThumb(level, px)` cached small canvas of the board for the map screen.
- `TP.paintHome(ctx, w, h, t)` full illustrated title scene, any aspect ratio, uses drawPet; leave the top 30% calm for the title.
- `TP.foeIcon(k, px)` canvas.
- `TP.mapLayout(w)` and `TP.paintMap(ctx, layout, done)` draw the scrolling trail map (level 1 at the bottom, 12 at the top); app.js puts the tappable stops and the hero on top.

## js/audio.js
- `TP.sfx(name)` with names: place, upgrade, sell, shoot, bark, pop, coin, leak, wave, win, lose, ability, tap, unlock. Soft minimal WebAudio synth, quiet, rate limited. `TP.setMuted(bool)`. Context created on first user gesture.

## js/board.js
- `TP.mountBoard(canvas, api)` returns `B` with: `B.setGame(g)`, `B.draw(dt)` (called by app each frame after stepping), `B.resize()`, `B.select(k|null)` (pet id to place), `B.dragFrom(k, pointerEvent)` (start a drag from a tray card), `B.selected` (placed pet or null), `B.deselect()`, `B.destroy()`.
- `api` callbacks: `onPlace(k,c,r)`, `onPick(pet|null)`, `onBadPlace(reason)`. The board fits its canvas to the parent element's size (ResizeObserver, DPR capped at 2), centered, whole cells visible.
- Draws ground cache, bowl, range rings, valid cell highlights while placing, ghost, pets, foes with health bars, shots, clouds, fx particles, floating coin text, screen shake on leak. Plays sfx from fx events. Tap a cell to place the selected pet or pick a placed pet; drag from tray with the ghost lifted above the finger on touch; arrow keys move a cursor cell and Enter acts.

## index.html, css/app.css, js/app.js
Screens (home, map, pets, game), dialogs, HUD, tray, loop, save and sync. App owns the loop: `n` steps of 1/60 per frame for speed 1x or 2x, then `B.draw`.

## Upgrade paths, traits and automatic waves (30 Dec 2026; replaces anything above about `lv` upgrades)
- `js/skills.js` loads after data.js: `TP.TYPES`, `TP.TRAITS`, `TP.SKILLS` (20 pets, 2 paths, 4 tiers), `TP.stats(k, up)`, `TP.immune(st, traits)`, `TP.counters(k, trait, ownTiers)`, `TP.skillCoins`, `TP.skillTreats`, `TP.tierOpen`.
- A pet has `up: [a, b]`. The first upgrade picks the path and locks the other one for that pet (`TP.tierOpen`). Old saves holding both keep growing the taller path. `p.lv` (1 to 3) is worked out from `up` and only sets the look.
- `TP.pathState(g, p, path)` is `max`, `closed`, `learn` or `ok`. `TP.upgrade(g, p, path)`. Heroes grow with the waves and are not bought.
- `newGame({ own, auto })`: `own` is the tiers learned in the skill tree, `auto` starts waves by itself. `g.next` counts down once a pet is placed; set it to 0 to call the wave early.
- Foes carry `tr` (traits) and `sneaky`; `TP.FOES[k].kids` burst out and keep the traits. The fx event `immune` shows when an attack does nothing.
- Save: `earned` (all treats ever earned) and `tree`. Treats left = earned minus the price of the tree. Devices merge by the higher value of each.
- Balance: `node tools/balance.mjs` for the table, `--fit` for the hp trims in `K.lvl`.

## Levels 13 to 100
- `js/levels.js` (loads after data.js) adds worlds 5 to 12, 11 levels each, and `TP.MAPS`, the pages of the trail map. It is written by `tools/make-levels.mjs`; do not rerun that after release, since saved games remember where pets stand.
- A world sets `tex` and `road` (ground and path style), `like` (foe traits it favours) and `waves` (wave themes it favours). 
- `js/scenery.js` (loads after world.js) draws their props and ground bits through `TP.artKit`.
- Special foes arrive in small groups that grow. From level 13 on, sneaky foes wait until wave 9.
- `node tools/balance.mjs 13 25` checks a range of levels and `--fit 13 25` fits their hp trims, so ranges can run side by side.

## Twenty pets, nine heroes, bosses and harder roads (30 Dec 2026; replaces anything above that disagrees)
- Eight more pets and four more heroes, unlocked by beating boss levels: pets at 20, 30 ... 90, heroes at 25, 45, 65, 85.
- New attack kinds: `ray` (line through everyone), `roll` (ball back up the path), `drop` (falls on a foe anywhere), `trap` (toys that wait on the road, stored in `g.clouds` with `trap`).
- Bosses: `TP.bossOf(level)` gives the boss of every fifth level or null. Four take turns (`boss`, `bigduck`, `pickle`, `thunder`), level 100 is the Vroom King. A foe with `boss: 1` acts in `bossActs`; the fx event is `bossAct {foe, r}`. The thundercloud sets `p.hide` (seconds a pet does nothing).
- `tools/make-levels.mjs` writes the roads of levels 4 to 100: long, cross, knot, merge, three (entrances), split and bowls (two bowls). A straight crossing gets a bridge (`crossings` in world.js). Paths may share cells and may end at different bowls.
- If roads or props change after release, `TP.newGame({run})` takes pets off blocked cells and pays back what they cost. Refit the hp trims (`K.lvl`) after any change to the roads.
- Checked by `tools/balance.mjs` on 30 Dec 2026: a simple bot wins all 100 levels on Cozy and Playful, and 82 on Zoomies.

## Pet groups, picks, xp and the hero shop (31 Dec 2026; replaces anything above about treats buying skills or pets tied to one level)
- `TP.GROUPS`: Throwers, Splashers, Dazzlers, Helpers, five pets each. `TP.SLOTS` lists `{at, g}`: beating level `at` lets the player choose any pet left in group g. A pet's `u` only makes that list. `TP.rewards(n)` returns `{picks, heroes}`.
- Boop, Wam, Shukshuk and Mango (ids `captain`, `luna`, `bark`, `shadow`) join for free. Heroes with `treats` are bought once level `u` is beaten.
- Skills cost the pet's own xp (`TP.skillXP(i)`). `TP.waveXP(g, w)` shares a cleared wave's xp between the pets on the board by coins spent on them. Skills can also be learned from the upgrade panel during a level.
- Save fields: `pals` (pets), `hired` (paid heroes), `gifts` (paid heroes an older save already had, never charged), `xp` (total earned per pet, learned tiers are subtracted). Saves without them keep every friend and skill they had, and treats once spent on skills are free again.
- `node tools/campaign.mjs [diff] [levels] [seed]` plays like a new player with random picks and real xp. Run several seeds after changing levels or pets. Two short roads to two bowls are the hardest maps, so keep them out of the first 20 levels.


## Looks (js/looks.js)
- A placed pet carries `p.v`, written `pet|path|tier` (empty before its first upgrade). The engine only stamps it on shots, clouds and fx; it never changes the rules.
- `TP.look(v)` gives the weapon, headgear, back piece, shot, colors, move and particles. Tier 1 changes the weapon, 2 adds headgear, 3 a cape or pack, 4 the final form with a glow.
- `TP.drawPet` and `TP.petIcon` take `{ v }`. `TP.drawLookShot` draws what flies. The outfits use the pens in `TP.petPens`.
- The skills page shows every tier as a picture; tapping one previews it in the big portrait, which also swings the weapon.

## Heroes (js/skills.js, js/engine.js, js/looks.js)
- Heroes start every level at 1 and grow to 10. `g.hxp` rises with each beaten foe while the hero is on the board; all foes of a level are worth `TP.HEROMAX`. `TP.heroLevel(xp)` and `TP.HEROLV` hold the steps. `p.hl` is the level.
- `TP.HEROSKILLS[hero]` is five skills at levels 1, 3, 5, 7, 10: power, buff, second power, buff, final form. Buffs name who they help in `to` (`sp`, `g` or `all`), see `TP.helps`. Helped pets carry `p.fan`.
- `TP.useAbility(g)` is the first power, `TP.useAbility(g, true)` the second (`g.ab2`). Effects: `heroUp`, `blast`.
- Looks: `TP.heroForm(hero, level)` gives `hero|0|1..4` at levels 3, 5, 7 and 10. `TP.POWERART` names the drawing of the second power.
- Runs save `hxp` and `ab2`. Runs without `hxp` get a fair share from the waves already beaten.

## Difficulty climb (js/engine.js)
- `TP.headroom(level)` is the target: how many times tougher foes could be before a strong player loses on Playful. It falls from 2.6 to 1.35, bosses squeeze and the next level breathes. `node tools/balance.mjs --fit from to` finds `K.lvl` for it, a few levels are then eased by hand.
- `TP.pace(level)` makes foes walk up to 22% faster by level 100. `TP.challenge(level, diff)` is the 1 to 10 shown in the level popup.
- `node tools/campaign.mjs diff 100 seed 2` plays as a casual player. Hearts lost should climb and nobody should get stuck.

## Music, Skills screen and hero button
- `js/audio.js`: everything is played live, no audio files. `TP.music(tune, key)` picks `home`, `play` or `boss` (`TUNES`: tune, chords, bpm; bass, chords, drums and fills are added by `playOn`). `TP.setVolume` and `TP.setMusic` take 0 to 100, 50 is the default. `TP.shotSound(pr)` gives the sound of an attack. Cats meow and dogs bark when placed; foes popped in a row climb a scale.
- Skills screen: `.squad` shows all 20 pets, one tap picks one; a locked pet opens its card.
- In a level the hero is `.herobtn` inside `.heropod` at the bottom left: drag it to place the hero. The five skills are always visible, fanned around it on a quarter round wooden panel tucked into the screen corner (`.heropod::before`; bottom right on sideways screens where the board fills the left) (`.orbs`; `.ab` and `.ab.two` are the powers, `.perk` the rest). Tapping the hero shows `.tools` (target and Move).
- Skills are learned only outside a level. `g.own` is a copy of the skill tree taken when the level starts, saved as `run.own`; runs saved before that use the tree at the time they are resumed.

### Exits
Every road leaves the board through an edge, the way it came in. The last point of a path in `TP.LEVELS` is one cell outside the board, like the first. `buildPaths` stops the road right on the edge, and `board.js` draws the bowl there, over the wooden frame. `tools/run-out.mjs` made the exits; run it again after `tools/make-levels.mjs` (`--dry` only reports). Pets saved on a tile that is road or decoration now are paid back in full.

### Enemy banner
`.notes` along the bottom of the board holds short toasts and the enemy banner (`.news`). `waveBegan` queues one card for each boss, each foe the player has never met and each special power new to this level; `nextNews` shows them for 5 seconds each. The banner hides while a pet is being placed and moves up on upright screens while the hero buttons are open.

### iPhone status bar
iOS 26 and later blur what lies under the status bar unless a fixed, full width, solid element sits at the very top. `mount(el, top)` adds that strip (`.cap`) in the color of the screen's top edge; the CSS shows it only on upright iPhones and iPads. Do not add `apple-mobile-web-app-status-bar-style: black-translucent`, it brings the blur back.

## Tricks, Heroes screen and bigger waves (31 Dec 2026)
- `js/tricks.js` loads after `skills.js`. `TP.TREES` holds six trees of 18 tricks (six rows on five columns); ids are tree id + row + place, so never reorder or rename them, saves use them. `cleanTricks` drops anything that could not have been learned.
- Trick points are worked out from the stars, never saved: 1 for a beaten level, 1 more for a boss level, 1 for every 5 stars. All 300 stars give 300 points and every trick together costs 198.
- `state.tricks` is the list in learned order, `state.tv` counts changes so the newest list wins between devices. A run keeps its own copy (`run.tricks`), so tricks never change inside a level.
- `TP.stats(k, up, tricks)`, `TP.petCost(g, k)`, `TP.stepCost(g, k, path, i)` and `TP.sellValue(p, g)` include tricks. Use them instead of the plain numbers.
- Heroes have their own screen (`showHeroes`); Pets has four groups. The Skills screen has two tabs: Tricks and Pet paths (the old one).
- Waves are about 1.9 times bigger. `K.coin` lowers the coins of each foe (`g.dust` keeps the fractions) so the total stays the same. The bot in `tools/balance.mjs` learns tricks as it goes (`tricksFor`).
- `node tools/look.mjs <folder> [check]` opens the game in headless Chrome at eight sizes, tests the screens and saves pictures. The checks are in `tools/look-checks.mjs`.

## Free placement and the fifth upgrade (31 Dec 2026)
- Pets stand anywhere. `p.c` and `p.r` may be fractions; the middle of a pet is still `c + .5, r + .5`. `TP.spotTrouble(g, c, r)` says why a spot is not free ('edge', 'path', 'prop', 'taken'), `TP.nearSpot` slides to the closest free one, which is what makes a finger good enough. Sizes: `TP.FOOT`, `TP.ROADHALF`, `TP.PROPR`. Never compare places with `===`.
- Obstacles can be cleared for coins (`TP.clearCost`, `TP.clearProp`): 80, then 40 more each time. `g.spots` is every obstacle of the level, `g.props` the ones still there, `g.gone` the cleared ones, saved with the run. The board calls `api.onProp`, the app shows the price bubble.
- While placing, a tap always places. On top of a friend it slides to right beside that friend.
- Runs saved on whole tiles still load; a saved pet that would now stand on a road or a prop is paid back in full.
- The ground is open with soft patches, no checkerboard. While placing, the board tints what a footprint may not touch.
- `TP.TIERS` is 5. The fifth upgrades are in `LAST` in `js/skills.js`, 9 times the price of the pet and 2,000 XP. Their looks (`TP.drawLegend`, `LEGEND` colors) add rays, a crown and the pet's own shots circling it.
- One path can go to 5 and the other stops at `TP.SIDE` (2), so 5/2 is the most a pet can have. `closed` now means a side path that is full. This replaces the older rule that the first upgrade locks the other path.
- The bot plans whole paths; with `focus: 8` it saves up for legends. `--fit` tunes against the stronger of the two.
- Hero names: Boop (`captain`), Wam (`luna`), Shukshuk (`bark`), Mango (`shadow`), Raya (`queen`), Anya (`sue`), Walter (`miso`), Berta (`puff`), Ryu (`ryu`). The ids never change, saves use them. The Shiba with the id `mango` is called Kiko, so the hero can be Mango.
- Boop is a golden retriever and Labrador mix. Wam is a tilapia tabby: gray brown with dark stripes.
- `state.vol` (1 to 100), `state.sound` (false = volume 0) and `state.mus` (0 to 100). There is no speaker button, only Settings.
- Three manual saves live in `treat-patrol-saves` (`openSaves`): copies of the whole state. Loading one raises `gen`, so the account copy follows. Reset progress leaves them alone.
- Long press does nothing anywhere: no menu, selection or dragging.
- Hero xp: every wave is worth the same (`TP.HEROMAX` over the waves, at least `TP.HEROWAVES`), shared by what its foes are worth. Level 10 comes in the last waves; levels with under 15 waves end lower. Saved runs without `hx: 2` are moved to the new steps at the same level.

## The story (1 Jan 2027)
- `js/story.js` holds all words: `TP.CHAPTERS` (one for each world), `TP.TALES` (scenes by level: `5b` plays before level 5, `5a` after winning it the first time), `TP.PLOT` (one line for each level, shown in the level popup) and `TP.TAUNT` (what a boss says in the banner). It has no pictures, so Node can load it.
- `js/stage.js` draws the torn photo (`TP.photoPic`, `TP.scrapPic`), the Golden Treat and the stage (`TP.paintStage`). Winning the last level of a chapter gives its photo piece; pieces are worked out from the stars, never saved.
- Scenes play on the board (`actOut` in `js/app.js`), never on a screen in between. The level waits (`S.act`), foes walk in at the entrance (`B.enter`, `TP.FOES` or a hero from `NEWCOMER`), friends come from the bowl. A speaker that already stands on the board as a pet speaks for itself. A `scrap` line puts the photo piece where the last foe was and waits for a tap. The full screen player (`playTales`) is only for reading chapters again in the story book.
- While waves run, `talkTick` shows short bubbles that never stop the game or catch a tap: `TP.TAUNT` (a boss, on arrival and at half health), `TP.VOICE` (the hero: placed, boss, lost treat, last wave) and `TP.MID` (any pet, halfway through the level).
- `state.tales` keeps the ids that were seen and joins between devices. A save from before the story counts every beaten level as seen. The Story screen (`showStory`) replays whole chapters.
- Heroes that cost treats (Raya, Anya, Walter, Berta, Ryu) offer to join in their scene. Nothing in the story may say that the player already has them.
- The plot: the Vroom King is the first vacuum of the family, put away and forgotten. He takes the treats because he thinks treats bring company. `o.glad` in `TP.drawFoe` makes him smile.
