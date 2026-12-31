# Treat Patrol

A cute tower defense game where cats and dogs guard the treats from vacuums, bath ducks and other things pets hate.

![Treat Patrol](site/share.jpg)

- 100 levels in twelve worlds, with a boss on every fifth level
- 20 pets, each with two upgrade paths that change their look and attack
- 9 heroes that level up during a level and learn five skills
- Three difficulties, made for phone and computer

## Run it

No packages to install. Open `index.html` in a browser, or build the website version into `dist/`:

```bash
node tools/build.mjs
```

## How it is made

Plain HTML, CSS and JavaScript with canvas drawings, no framework and no image files for the game art. The rules live in `js/engine.js` and run without a browser, so `tools/campaign.mjs` can play whole campaigns to check the difficulty. `CONTRACT.md` explains how the parts fit together.

Made by RJ Beso.
