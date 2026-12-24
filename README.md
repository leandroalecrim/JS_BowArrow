# The Tallow King

A dark fantasy archery game in JavaScript and canvas. King Oswin does not die while souls burn in his tallow candles. Edran, the last grave warden, follows the trail of wax to the throne to set them free.

This project began as a tribute to John Di Troia's *Bow and Arrow* (1992) and is becoming a game of its own, with its own story, art, levels and rules. Level 1 and the archer are done. Levels 2 to 12 below still belong to the earlier version and will be replaced; nothing new should be based on the 1992 game.

Play: https://leandroalecrim.github.io/JS_BowArrow/

## Run locally

Open `index.html` in a modern browser. No dependencies or build step are required.

## Project structure

The game uses plain scripts, loaded in order by `index.html`, so it still opens by double-clicking the page. Scripts share one global scope: a script may use names from a later one inside functions, but not while loading.

| File | Responsibility |
| --- | --- |
| `js/config.js` | Levels, sprite names and balance values |
| `js/storage.js` | Saved progress and preferences |
| `js/state.js` | All shared mutable game state |
| `js/animation.js` | Which frame of a sprite to show |
| `js/silhouettes.js` | Solid pixels of each sprite, generated for collision |
| `js/collision.js` | Geometry helpers |
| `js/targets/` | One definition per target type: creation, movement, collision and drawing |
| `js/messenger.js` | The white dove mission |
| `js/forest.js` | The flame and the thrown apples of the forest |
| `js/clouds.js` | The clouds that hide arrows |
| `js/audio.js` | Sound effects |
| `js/hud.js` | HUD: the numbers, warnings and time bar above the play area |
| `js/ui.js` | Menu over the canvas and buttons |
| `js/render.js` | Canvas drawing and sprite loading |
| `js/rides.js` | What carries the archer up and down: lifts, vines, the balloon and the eagle |
| `js/screen.js` | Full screen, orientation and wake lock |
| `js/game.js` | Rules, level flow, scoring and the simulation step |
| `js/input.js` | Mouse, touch, keyboard and button events |
| `js/main.js` | Startup and animation loop |

To add a level, append an entry to `LEVELS` in `js/config.js`. If it needs a new kind of target, add a file under `js/targets/` (the contract is described in `js/targets/common.js`), load it in `index.html` before `js/messenger.js`, and add its sprites to `SPRITES` and `scripts/art/drawings.js`. Its `scene` is a drawing in `scripts/art/backgrounds.js`, and its `ride` an entry of `RIDES` in `js/rides.js`.

## Branches (GitFlow)

| Branch | Starts from | Merges into | Purpose |
| --- | --- | --- | --- |
| `main` | | | Published version; each release is tagged, such as `v1.0.0` |
| `develop` | `main` | | Integration of the next version |
| `feature/<name>` | `develop` | `develop` | New levels, improvements and refactoring |
| `release/<version>` | `develop` | `main` and `develop` | Final checks before publishing |
| `hotfix/<version>` | `main` | `main` and `develop` | Urgent fixes to the published version |

Merge with `--no-ff` so each feature, release and hotfix stays visible in the history. Run the tests before every merge. Each release lists its changes in `CHANGELOG.md`.

## Controls

- Mouse: position the bow, then click to shoot. Click again to reload. Touch/pen: canvas gestures only move the archer; use the Shoot/Reload button to fire.
- Keyboard: use Up/Down to move and Space to shoot or reload. Keys work wherever the focus is, except that Space still activates a focused button.
- P, Escape, or the Pause button pauses/resumes. Losing window focus or hiding the tab automatically pauses gameplay.
- On touch screens, drag to move; the Shoot/Reload button is also available.
- After clearing a level, use Next Level to continue. Restart returns to level 1 and resets the score.

## Screen layout

The page is only the game: the canvas at the largest 4:3 size that fits the window without scrolling, topped by the HUD. The HUD is a strip as wide as the canvas and in a darker tone of the level's color, so both read as one picture. It stays above the 800x600 play area instead of over it because targets, enemies and the archer use the full height of the screen. It shows the level, the bow's status, score, targets left (with the picture of the level's target), arrows, feathers and time; the bar at its lower edge empties with the clock. Arrows turn red at 3 or fewer, and the time at 10 seconds or less. The start screen, pause, level results, defeat and "How to play" appear as a menu over the canvas, which disappears during play. Restart is in that menu, so pause first to restart during a level. On devices with a touch screen the buttons sit beside the picture in landscape; in portrait the Shoot/Reload button is below it.

## Gameplay improvements

Level 2 allows 90 seconds, with balloons rising at 80 pixels per second and a gentle horizontal drift. Each balloon, red or yellow, has its own column. Level 3 recreates the described butterfly-in-bubble scene: 15 bubbles move up and down in fixed columns, reverse direction at the edges and contain butterflies with animated wings. The third level allows 75 seconds and adds 20 arrows to the remaining stock. Hitting a bubble fades its rim and releases the butterfly upward; each target scores once. See Collision below for what counts as a hit.

Short synthesized effects signal shooting, reloading, hits, level completion, victory and defeat. Use Sound: On/Off to toggle them; the preference is saved when storage is available. Audio begins after a user action and is optional in browsers without Web Audio support.

## Collision

- Only the tip of a flying arrow hits. A balloon or bubble that drifts into the shaft or the feathers is unharmed. This was seen on the original, frame by frame, in the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo): balloons at 0:20 and a bubble at 1:48. The same rule is used for every target and for the dove.
- An arrow just shot also hits whatever already stands between the string and its tip, so an enemy right in front of the bow is not missed.
- Only visible pixels count, using the frame on screen. Transparent corners and a balloon's knot and string do not count, and neither does anything outside the screen. A bubble counts as a full disk.
- The archer is hit when a visible pixel of an enemy or apple enters the 64x64 box around the body. The feather, the legs and the tips of the bow are outside it. An arrow hits the dove when its tip touches the dove's visible pixels.
- In stage 9, any part of the arrow catches fire in the flame. The video does not show whether the original requires the tip.
- The Bulls Eye stages measure the distance from the shaft to the center, as described there.

## Rules

Arrows can hit multiple balloons. Each red balloon or butterfly bubble scores 10 points immediately on impact and returns one arrow. Level 2 includes 15 red and five yellow balloons: yellow balloons cost 10 points (minimum score zero), give no ammunition or bonuses, and do not need to be hit to complete the level. Clearing a level adds 10 points per remaining second (rounded up) and per unused arrow. The last hit in the simulation step when time reaches zero wins; otherwise time expiry ends the level immediately. Running out of ammunition ends the game once all fired arrows have left the screen. Up to 10 unused arrows and all magic feathers carry between levels; each level supplies 20 additional arrows, or 30 in level 11, so none starts with more than 30, or 40 in level 11. Every ten valid hits within a level award 100 bonus points and one magic feather. Restart resets ammunition, feathers and bonus progress. These quantities are adaptation balance choices, not verified original values. Crow feathers absorb an enemy hit and give one second of protection; stage 4 introduces enemies and activates this protection. High scores persist in browser storage when available.

The game preloads sprites and uses a fixed simulation step for consistent movement across display refresh rates. Pausing freezes the clock and animations. Clearing a level displays a completion screen and waits for Next Level. This preserves the score and remaining resources on screen until you continue; Restart explicitly begins a new game.

## Sprites

All sprites are drawn in `scripts/art/drawings.js` as shaded pixel art with dark outlines, lit from the upper left. Each sprite has its own palette (`PALETTES`), with three to six tones for each material. Edran wears a torn ash-gray cloak and a collar of crow feathers; his bow is bone, his quiver hangs at the hip and a lantern at the belt. Targets and enemies of levels 2 to 12 are still those of the earlier version. In level 11 the Pyronians are dark coal with a dark outline while arrows work, and bright with a glowing outline while they burn them. The string, the grip and the arrow have fixed places in the archer's drawing, because the game shoots from them, and the arrow in its hand is the one that flies. Motion has 12 to 24 frames per animation, including the archer taking an arrow from the quiver, nocking and drawing it. `SPRITES` in `js/config.js` lists each sprite's size, number of frames and speed. The game loads `images/<name>.png`, a strip with every frame side by side. The canvas is enlarged by whole numbers on dense and full-screen displays, so the pixels stay crisp and even. Names ending in `_pop` play once after a hit.

Each level has its own scene, drawn in `scripts/art/backgrounds.js` in the same pixel art: graveyard, village, garden, swamp, tournament by day, volcano, open sky, windmills, dark forest, the same tournament at dusk, ash valley and dungeon. Targets, enemies and arrows cross the whole picture, so a scene has no dark outlines, keeps its tones close together and avoids the colors of what flies over it. `scene` in `LEVELS` names the picture, and `background` is one of its colors, used by the HUD and shown until the picture loads. After changing a scene, run `node scripts/build-backgrounds.js`, which needs no browser.

In each level something carries the archer up and down, chosen to fit the scene (`ride` in `LEVELS`):

| Levels | Ride | Why |
| --- | --- | --- |
| 1, 2, 5, 10 | Wooden lift with a rope, a wheel and a counterweight | Graveyard, village and tournament have builders; the graveyard's counterweight is a coffin, and the tournament's lift has cloth in its colors |
| 6, 12 | Iron lift on chains | A mine shaft beside the volcano, and the dungeon's own chains |
| 8 | The mill's sack hoist | It takes the grain up in real mills |
| 3, 4, 9 | A log tied to a vine, a dry vine or a rope | The trees of the garden, the swamp and the dark forest hold it |
| 7 | A balloon | Above the clouds there is nothing to hang from |
| 11 | A gray eagle | Open, burning ground, with nothing to climb |

Rides are only drawn. They do not move the archer, stop arrows or take hits, and everything that flies passes in front of them. The guide posts and branches are part of the scenes; the moving parts are sprites.

After changing a drawing or `SPRITES`, run:

```sh
node scripts/build-sprites.js
```

Add sprite names to render only those, such as `node scripts/build-sprites.js archer_draw archer_release archer_empty`. Browser versions may differ in a few pixels, so this keeps the other images untouched.

It needs Chrome or Edge to render the drawings, and also updates `js/silhouettes.js`, the solid pixels of each frame. Arrow collision uses the silhouette of the frame on screen. The arrow itself hits with a fixed shape, a one-pixel shaft and its feathers, so its steel head does not reach farther than it did before. A test fails if the images, the configuration and the silhouettes disagree.

The first sprites of this project are kept under `images/originals`, and the art of earlier versions under `images/source-art`.

## Verification

With Node.js 16 or newer:

```sh
node tests/game.test.js
```

Regression tests use simulated canvas, input, image loading, storage and animation frames. They cover pause, restart, deadline rules, scores, collision, responsive pointer coordinates and refresh-rate independence. They do not replace visual testing in a browser.

To estimate the difficulty of every level with simulated players of three skills:

```sh
node scripts/simulate-difficulty.js --games=10 --player=average
```

The players are models, not people: use them to compare levels and changes, not to predict how a person will do. The options are listed at the top of the script.

## Original-game reference

The original help file describes carrying unused arrows forward, awarding arrows for targets, and granting protective magic feathers alongside target bonuses. The thresholds and quantities above are explicit adaptation choices. Timers remain part of this adaptation.

Visual verification of stage 3 remains pending: it has not been compared with the [original-game walkthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) yet. The current vertical-only movement has therefore been retained; it must not be described as visually verified against the original.
The archer is drawn together with the bow, in three animations: drawing the string on reload, releasing it after a shot, and waiting with an empty bow.

## Level 1: The Vigil

Fourteen candles burn on the graves of a hillside cemetery. A flame that is shot goes out and frees the soul it held, for the standard rewards. Only the flame counts: wax and stone stop the arrow, which stays stuck there, also after the candle is out. An arrow that puts out a flame flies on and can reach another one behind it. The flames sway and gutter low once every few seconds, so a low aim is safer but closer to the wax. Nothing attacks here. The stage allows 60 seconds and 20 arrows.

`graves` in `LEVELS` places each grave on one of the `TERRACES` of the scene (`scripts/art/backgrounds.js`) and picks its stone. Tests check that every flame can be reached with the other graves in place.

## Level 4: Bog walkers

After freeing the butterflies, Next Level opens the swamp. Twelve slime creatures approach from the right in staggered positions at 55–65 pixels per second. Shoot them or move vertically to dodge them. An enemy touching the archer consumes one magic feather and grants one second of protection (the archer flashes); contact without feathers ends the game. Passed enemies count as dodged and give no points, arrows or bonuses. Shooting a slime gives the usual target reward. Resolve the entire wave to reach level 5.

The stage supplies 20 arrows on top of the carried stock and allows 90 seconds. Restart clears the wave and resources. Pause freezes enemies and protection. These mechanics and quantities are an adaptation of the swamp theme, not a visually verified reproduction of the original: https://en.everybodywiki.com/Bow_and_Arrow_(pc_game).
## Checkpoints

Completing a non-final level automatically saves the next level, score, unused arrows and magic feathers in browser storage. Continue appears on the initial screen and after defeat; it restarts that level with its full timer and adds its arrow supply exactly once. Repeated retries restore the same saved stock. Restart begins at level 1 but retains the checkpoint until another completed level replaces it. Final victory clears the checkpoint. Saves belong to this browser/site; when storage is unavailable, checkpoints remain usable only during the current page session.

## Level 5: The Range

The first accuracy test. As in the original, it is the same test as stage 10, described there: same target, speed, rings and rules. Only the start differs: here the target begins near the top, moving up, as in the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) (3:56).

The stage allows 90 seconds and supplies 20 arrows in addition to carried stock. No enemies attack here; feathers are preserved. Clearing level 4 saves a checkpoint for level 5. Continue restores that checkpoint after failure. Completing level 5 saves a checkpoint and unlocks level 6.

## Level 6: Burning Slope

Inspired by the original erupting hillside and incoming flaming lava rocks (https://en.everybodywiki.com/Bow_and_Arrow_(pc_game)). Eighteen fireballs approach horizontally from the right at 95–115 pixels per second, staggered across the wave. Shoot them for the standard rewards or dodge vertically; passed fireballs give no rewards. Contact consumes a feather and grants one second of protection; without feathers it ends the game. Resolve all eighteen to win. The stage lasts 90 seconds and adds 20 arrows to carried stock. These quantities and trajectories are adaptation choices.

The fireball sprite is 50x22. Its rock leads on the LEFT and flames trail on the RIGHT, facing the archer's side of the screen. Clearing stage 6 saves a checkpoint and unlocks stage 7.
## Level 7: The Messenger

Protect the white messenger dove and shoot all twelve hostile vultures. The dove enters from the right about a second ahead of the first vulture, climbs to the left and leaves through the top in about five seconds. The vultures fly straight to the left at 60–70 pixels per second, 180 pixels apart. A friendly hit, a vulture passing the archer (including contact), timeout or exhausted ammunition ends the attempt. Feathers cannot restore a failed messenger mission. The dove's departure sets messageDelivered. The stage ends when the dove is gone and every vulture has been shot, saves a checkpoint and unlocks stage 8.

The stage grants 20 arrows on top of carried stock and lasts 90 seconds. Continue restores the stage-7 checkpoint with fresh enemies and a healthy dove. Restart resets the messenger. The dove's path and the straight flight of the vultures were seen on the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) (6:55 to 7:18). Speeds, spacing, quantities and the time limit are adaptation choices; the original's vultures are faster. Theme reference: https://en.everybodywiki.com/Bow_and_Arrow_(pc_game). The original help file specifically requires saving the dove and stopping all vultures.

The bird sprites are images/vulture.png (40x28, facing LEFT toward the archer) and images/dove.png (28x26, facing LEFT, the way it flies). The dove carries the message.
## Level 8: Spinning Blades

Seventy-five whirling blades cross the screen from right to left. Shoot them for the standard rewards or dodge vertically; passed blades give no rewards. Contact consumes a feather and grants one second of protection; without feathers it ends the game. The stage ends when the whole wave has been shot or has passed, and unlocks stage 9.

Measured on the original, from a [screenshot](https://www.myabandonware.com/game/bow-and-arrow-qg2) and a [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo): the three white blades with a pink outline and their size, the plain green background, the straight horizontal flight at random heights, one blade every 80 pixels, a speed of about 165 pixels per second, about 75 blades, a rotation of about a third of a turn every 0.17 seconds, and a hit that breaks the hub and stops the blades where they are.

Adaptation choices: the direction of rotation (the original alternates two frames, which does not show it), the blades drifting apart after a hit, the rewards, the feather rule on contact, the 20 arrows and the 75-second limit. In the original an arrow disappears when it hits; here it flies on, as in the other stages. The original's screen is also narrower and lower, so blades there leave less room to dodge.

The sprite images/whirl.png is 32x32.

## Level 9: Angry Grove

Seven angry trees line the right edge and take turns throwing apples straight at the archer's side. A plain arrow is lost against the bark. An arrow that crosses the flame rising through the middle of the screen catches fire, and a burning arrow destroys a tree. An apple consumes a feather and grants one second of protection; without feathers it ends the game. The stage ends when every tree has burned. Completing it unlocks stage 10.

Seen or measured on the original, from the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) (8:25 to 8:51): the plain green background, the trees' two poses, size and spacing, the two alternating groups that each throw about every 3 seconds, the apples' straight flight at about 125 pixels per second, the flame a little right of the center and its 9.1-second cycle from bottom to top, plain arrows stopping at the trees, burning arrows destroying them, and the charred snag left for an instant.

Adaptation choices: seven trees instead of five, because this screen is taller (the original's five also fill its edge); a flame faster than the original's 56 pixels per second, to keep its cycle on the taller screen; arrows passing through apples, and the penalty for being hit by one, neither of which the video shows; the frames between the two poses; the rewards; the 20 arrows and the 120-second limit.

## Level 10: The Range at Dusk

The second accuracy test. One small target slides up and down near the right edge, leaves the screen at both ends and comes back. The black, red and blue rings give 10, 20 and 30 points, keep the arrow stuck in the target and do not return it. The white center gives 200 points and ends the stage. Nothing attacks here. Completing it unlocks stage 11.

Seen or measured on the original, from the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) (9:11 to 10:22): the plain green background, the target's size, colors and distance from the right edge, its constant speed of about 54 pixels per second, the turn only after leaving the screen, the start low on the screen moving down, the arrows that stay stuck and move with the target, the points of each ring (100, 200, 300 and 2000, in a game where a balloon gives 100; here everything is ten times smaller) and the center ending the stage. The original's stage 5 is the same test, with the same target and speed.

Adaptation choices: the center accepts a shaft up to 3 pixels away, a little more than its drawing; the target quivers when struck; arrows are not returned by the outer rings, which the video does not make clear; the 20 arrows and the 90-second limit. This screen is taller than the original's, so each crossing takes longer.

The sprite images/target.png is 20x40.

## Level 11: Fire Walkers

One hundred fire walkers march in a straight line from the right edge. Each one keeps switching between dark and bright red, about twice a second. An arrow puts out a dark one, for 20 points and the standard rewards, and flies on; a bright one burns the arrow and keeps marching. Contact consumes a feather and grants one second of protection; without feathers it ends the game. The stage ends when the whole march has been shot or has passed. Completing it unlocks stage 12.

Seen or measured on the original, from the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) (10:22 to 13:10, three attempts): the plain green background, the two poses, their colors and size, the 100 walkers, one every 80 pixels at random heights, the straight march at about 127 pixels per second, the 0.55-second cycle, half dark and half bright, that starts dark as each one enters, the arrow destroyed by a bright one, the arrow that flies on after hitting a dark one, the 200 points per hit (20 here, where everything is ten times smaller), the yellow outline left for an instant, contact ending the game, and the stage ending once the march has passed.

Adaptation choices: the frames between the two poses; the outline crumbling before it disappears; the feather rule on contact, since the video never shows whether feathers help here; the returned arrows and the bonus every ten hits; the 30 arrows, ten more than in the other levels, and the 90-second limit. This screen is taller and wider than the original's, which leaves more room to dodge.

The sprite images/pyronian.png is 32x48. Its first half is dark and its second half bright, and the game uses that to decide which arrows burn.

## Level 12: The Cells

Ten fairies are held in bubbles that slide up and down in fixed columns, leave the screen at both ends and come back. Popping a bubble frees its fairy, which flies away to the upper left, for 7 points and the standard rewards. The arrow flies on. Three strange clouds move the same way in front of the bubbles: arrows pass behind them unharmed and are out of sight meanwhile. Nothing attacks here. It is the last stage of the original's shareware version and the last implemented here, so freeing every fairy wins and clears the checkpoint.

Seen or measured on the original, from the [full playthrough](https://www.youtube.com/watch?v=dcv-XKmUPjo) (13:10 to 14:14): the plain green background, the clouds, fairies and bubbles and their sizes, the row of 13 columns, 30 pixels apart, with the three clouds first, the two speeds of about 54 and 72 pixels per second, the faster ones starting downward, the turn only after leaving the screen, the arrow that flies on after popping a bubble, the freed fairy's flight at about 70 pixels per second on each axis, in front of the clouds, the arrow that crosses two clouds hidden behind them with no effect, and the stage ending with the last fairy.

Adaptation choices: the 7 points, because the original gave between 50 and 90 per fairy (everything is ten times smaller here) by a rule the video does not make clear; the random start of each column and the one-in-three chance of starting downward (4 of the 13 did in the video); the beating wings and the swelling clouds, which are still in the original; the row placed near the middle of this wider screen; the returned arrows; the 20 arrows and the 90-second limit. The arrow crosses clouds only once in the video, so another effect cannot be ruled out.

The sprites are images/fairy.png (22x30) and images/cloud.png (30x43). The bubble is the one of stage 3.

## Mobile and full screen

The layout always fills the browser window. Full Screen uses native browser fullscreen; the button is hidden where it is not supported, such as on iPhone. The HUD and controls remain visible and the game preserves its 4:3 aspect ratio. The layout uses dynamic viewport height and safe-area padding. Touch and pen input on the canvas never fires: movement and shooting are separate, so dragging cannot spend arrows. Mouse clicks and Space retain their existing behavior. The Shoot/Reload button has a larger touch target. Native fullscreen availability depends on the browser; real-device visual verification is still pending.
### Mobile comfort

Touch/pen dragging is relative: the initial touch never repositions the archer, and subsequent finger movement follows the current canvas scale. A separate second finger can press Shoot/Reload immediately while dragging continues; generated click events are suppressed to avoid duplicate actions. Gestures clear on pause, restart, pointer cancellation and resize. Controls: Left/Right chooses the shooting button side and saves that preference. Coarse-pointer devices show the stage objective and Begin Level before the timer starts, including checkpoint retries. In portrait, the menu suggests rotating the phone. Shot/reload buttons briefly change color and status text announces shots, reloads and feather protection. Real Android/iPhone testing remains pending.

Drag sensitivity cycles through Normal (1x), Fast (1.5x), and Slow (0.65x) using the Drag button. It affects touch/pen relative movement and preserves mouse/keyboard behavior. The chosen preset is saved in browser storage; invalid preferences fall back to Normal. Changing sensitivity ends the current movement gesture; touch the canvas again to continue dragging.

The Options menu groups sound, control side and drag sensitivity to reduce toolbar height on mobile. Opening it during play pauses the game. Closing it leaves the game paused; Resume closes the menu and continues. Escape closes the menu with keyboard focus restored to Options. The native details/summary control supports keyboard interaction.

Native full screen requests landscape orientation through Screen Orientation API and releases the lock when leaving fullscreen. Browsers that do not support orientation locking keep fullscreen usable and display the portrait rotation hint; rotate the device manually there. The game retains its 800x600 simulation and 4:3 picture.

On coarse-pointer devices, Resume displays a three-second countdown before gameplay restarts. Stage time, enemies, animations and ammunition remain frozen during the countdown. Pause, opening Options or leaving the tab cancels it; the next Resume starts again at three. Desktop resume remains immediate.

Fullscreen play (or any play where native fullscreen is not supported) requests a screen wake lock to prevent automatic dimming/locking on supported secure browser contexts. Pausing, leaving fullscreen or completing/losing a stage releases it. Resume requests it again. Options shows active/inactive/unavailable status. Unsupported or denied requests do not affect gameplay; system power settings may release the lock. Real-device validation remains pending.

Defeat messages explain whether the cause was timeout, exhausted arrows, an unprotected enemy hit, friendly fire on the dove, or an escaped vulture. The canvas and status text indicate Continue when a checkpoint exists, otherwise Restart. Starting/retrying a level clears the old reason.
