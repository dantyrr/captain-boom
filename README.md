# Captain Boom and the Skeleton King

## ▶ [Play it now: dantyrr.github.io/captain-boom](https://dantyrr.github.io/captain-boom/)

A pirate gates shooter for phones, tablets and computers. Slide left and right, pick your gates, grow your crew and send the Skeleton King packing. No ads, nothing to buy, no waiting.

<p>
  <img src="docs/title.jpg" width="24%" alt="Title screen with the Skeleton King on his bony ship">
  <img src="docs/crew.jpg" width="24%" alt="A big pirate crew firing cannonballs at skeletons">
  <img src="docs/whirl.jpg" width="24%" alt="A pirate spinning with a ring of swords">
  <img src="docs/fort.jpg" width="24%" alt="A crew attacking a bone fort with two towers">
</p>

## How to play

- **Phone or tablet:** slide one finger left and right.
- **Computer:** move the mouse, or use the arrow keys (or A and D). P or Esc pauses.
- Your pirates fire by themselves, straight ahead. Where you stand decides what you hit and which gate you go through.
- **`?` gates** hide a surprise. Keep shooting one to peek inside, or take a chance. About 1 in 3 is a trap!

## Levels

| World | Level | What you do |
| --- | --- | --- |
| Sunny Shores | Sunny Bones Beach | Grow a giant crew |
| | Brothers' Cove | Play as Zac and Ham together |
| | Storm the Bone Forts | Attack three forts, then beat Bosun Crunch |
| Spooky Sea | One Brave Pirate | Pick one hero and how to fight |
| | The Whirling Pirate | Spin with swords. Keep moving to spin faster |
| | Guard the Harbor | Protect the wall |
| | Build a Dream Team | Mix fighters, archers, wizards and healers, then beat Bosun Crunch |
| Ghost Waters | Raid on Ghost Gate | Lead a team against three forts |
| | The King's Last Stand | Guard the wall and beat the Skeleton King |

There is also a new challenge every day and every week. Gold you win unlocks heroes and lucky charms.

## Play without internet

Download [`dist/captain-boom.html`](dist/captain-boom.html) and double-click it. The whole game is in that one file.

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
