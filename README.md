# Captain Boom and the Skeleton King

Double-click `index.html` to play, or open `dist/captain-boom.html` (the whole game in one file). No internet needed.

**Controls:** slide a finger, move the mouse, or use the arrow keys (or A and D). P or Esc pauses.

## Where to change things

| I want to change... | Open this |
| --- | --- |
| The name, colors, words, or swap in real pictures and sounds | `config/theme.js` |
| How hard it is, mystery gate odds, bullets per pirate | `config/balance.js` |
| Levels: gates, skeleton waves, forts, bosses | `data/levels.js` |
| What gates do, and what hides in `?` gates | `data/gates.js` |
| Skeletons and bosses | `data/enemies.js` |
| Heroes, weapons and team mates | `data/heroes.js` |
| Daily and weekly twists, lucky charms | `data/challenges.js` |
| Songs | `data/music.js` |

**Mystery gates:** `boonChance` in `config/balance.js` is 0.65, so about 2 out of 3 are good and 1 out of 3 is a trap.

**Levels:** all are open. Set `lockLevels: true` in `config/balance.js` to make players win one to open the next.

## Tools (need Node.js)

- `node tools/bots.js 40 deckhand harbor` has robot players test a level
- `node tools/pack.js` rebuilds the one-file version

## Good to know

Progress is saved in the browser on that one device. Fonts are Kalam and Pirata One (open licenses). All art and sound is drawn and made by code.
