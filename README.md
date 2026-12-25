# The Tallow King

A dark fantasy archery game in JavaScript and canvas. King Oswin does not die while souls burn in his tallow candles. Edran, the last grave warden, follows the trail of wax to the throne to set them free.

This project began as a tribute to John Di Troia's *Bow and Arrow* (1992) and is now a game of its own, with its own story, art, levels and rules. Nothing new should be based on the 1992 game.

Play: https://leandroalecrim.github.io/JS_BowArrow/

## Run locally

Open `index.html` in a modern browser. No dependencies or build step are required.

## Project structure

The game uses plain scripts, loaded in order by `index.html`, so it still opens by double-clicking the page. Scripts share one global scope: a script may use names from a later one inside functions, but not while loading.

| File | Responsibility |
| --- | --- |
| `js/config.js` | Levels, sprite names and balance values |
| `js/storage.js` | Saved progress and preferences |
| `js/i18n.js` | The language in use and how to look up a text |
| `js/texts/` | Every text the player reads, one file per language |
| `js/state.js` | All shared mutable game state |
| `js/animation.js` | Which frame of a sprite to show |
| `js/silhouettes.js` | Solid pixels of each sprite, generated for collision |
| `js/collision.js` | Geometry helpers |
| `js/targets/` | One definition per target type: creation, movement, collision and drawing |
| `js/stages.js` | What a level has besides targets, and the boiling tallow in the air |
| `js/stages/` | One stage per level that needs it: swamp, mill, pines, bell, crypt and throne |
| `js/audio.js` | Sound effects |
| `js/hud.js` | HUD: the numbers, warnings and time bar above the play area |
| `js/ui.js` | Menu over the canvas and buttons |
| `js/render.js` | Canvas drawing and sprite loading |
| `js/night.js` | The dark over each scene and the lights that open it |
| `js/rides.js` | What carries the archer up and down: lifts, vines and the crows |
| `js/screen.js` | Full screen, orientation and wake lock |
| `js/cutscenes.js` | The story: text, timing and drawing of each scene |
| `js/gameover.js` | The Game Over screen: timing and drawing of its scene |
| `js/game.js` | Rules, level flow, scoring and the simulation step |
| `js/input.js` | Mouse, touch, keyboard and button events |
| `js/main.js` | Startup and animation loop |

To add a level, append an entry to `LEVELS` in `js/config.js` and its name and goal to every file in `js/texts/`. If it needs a new kind of target, add a file under `js/targets/` (the contract is described in `js/targets/common.js`), load it in `index.html` before `js/audio.js`, and add its sprites to `SPRITES` and `scripts/art/drawings.js`. Its `scene` is a drawing in `scripts/art/backgrounds.js`, and its `ride` an entry of `RIDES` in `js/rides.js`.

## Languages

The game is in English, Brazilian Portuguese and Spanish: menus, messages, level names and story. It opens in the first of the browser's languages that it has, or in English. The Language button in Options changes it at any moment, also during a level or a scene, and the choice is saved. The name The Tallow King is the same in all of them.

To add a language, copy `js/texts/en.js`, translate it, load it in `index.html` and add its code to `LANGUAGES` in `js/i18n.js`, with a `language` text that names it in itself. Texts keep their `{names}`, which the game fills in. The words in `index.html` are the English ones, shown only until the scripts run. Tests check that no language lacks a text, and that each line of the story fits its shot: at most 85 characters, and time enough to read it.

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

The page is only the game: the canvas at the largest 4:3 size that fits the window without scrolling, topped by the HUD. The HUD is a stone strip as wide as the canvas and in a darker tone of the level's color, so both read as one picture. It stays above the 800x600 play area instead of over it because targets, enemies and the archer use the full height of the screen. It shows the level, the bow's status, score, targets left (with the picture of the level's target), arrows, the three places for feathers and time; the candle lying on its lower edge burns down with the clock. Arrows turn red at 3 or fewer, and the time at 10 seconds or less. The start screen, pause, level results, defeat and "How to play" appear as a menu over the canvas, which disappears during play. Restart is in that menu, so pause first to restart during a level. Options and "How to play" take the place of the menu they were opened from, and Back or Escape returns to it.

The pictures of the menus and the HUD (the name of the game, borders, buttons, stone, candle) are drawn by code in `scripts/art/interface.js`. After changing one, run `node scripts/build-interface.js`; the tests fail if `images/interface/` is out of date. The flames are the `flame` sprite of the game.

Game Over is a scene of its own: the level goes dark and Edran burns among the king's candles, next to an hourglass, his quiver or his lantern, by the reason of the defeat. Its menu comes in after about a second, so a click meant for the bow does not restart the game. The title is a drawing for each language (`lost_en`, `lost_pt`, `lost_es` in `scripts/art/interface.js`): a new language needs its own and a line in `css/style.css`. The rest of the art is in `scripts/art/gameover.js`; run `node scripts/build-backgrounds.js niche` and `node scripts/build-sprites.js edran_candle crow_waits left_behind` after changing it.

On devices with a touch screen the buttons sit beside the picture in landscape; in portrait the Shoot/Reload button is below it.

## Sound

Short synthesized effects signal shooting, reloading, hits, level completion, victory and defeat. Use Sound: On/Off to toggle them; the preference is saved when storage is available. Audio begins after a user action and is optional in browsers without Web Audio support.

## Collision

- Only the tip of a flying arrow hits. What drifts into the shaft or the feathers is unharmed.
- An arrow just shot also hits whatever already stands between the string and its tip, so an enemy right in front of the bow is not missed.
- Only visible pixels count, using the frame on screen. Transparent corners do not count, and neither does anything outside the screen, behind a sill or under the water.
- The archer is hit when a visible pixel of an enemy or of boiling tallow enters the 64x64 box around the body. The feather, the legs and the tips of the bow are outside it.
- In the crypt an arrow is a point, its tip, because it turns.

## Cutscenes

The story is told in short scenes of drawn pictures, with one line of text each: the opening, from the title screen; one before each level from 2 to 12; and the ending, after the king falls. They go on by themselves. A click, a tap, Space, Enter or the right arrow shows the next picture, and Skip or Escape ends the scene. Restart and retries do not repeat them, and opening the options makes a scene wait.

`CUTSCENES` in `js/cutscenes.js` has the duration, camera, sounds and drawing of every shot; the lines are in `js/texts/`. A scene named `before` plus the id of a level plays before that level. Scenes are drawn at twice the size of the game's pixels, 400x210 at a time between two black bars. Oswin has a drawing of his own in every shot he is in; those and the other sprites made only for the scenes are in `scripts/art/story.js`, and in `scripts/art/interludes.js` for the scenes before levels 2, 3, 5, 6, 7, 8, 10 and 11. The name on the grave of the opening is drawn twice, in the picture and lit up in `js/cutscenes.js` (`FIRST_NAME`); a test keeps both in the same place. Their pictures are drawn in `scripts/art/cutscenes.js` and written to `images/cutscenes/` by `node scripts/build-backgrounds.js`. An animation that plays once along a shot has 12 frames for each second of it: when a shot gets longer, give its sprites more frames. Its large sprites go in the `cast` of the shot, so they are ready when it starts. The camera and the sprites of a scene move by single pixels of the canvas, not by whole pixels of the drawing, so slow movements do not jump. The text is page text over the canvas, so it stays sharp on phones and screen readers can read it.

## Rules

A target scores 10 points and returns one arrow, unless its level says otherwise. A knight scores 20, a candle of the crown 30, the ringer 50, and the soul that glows in the crypt 50 more. A villager costs 10 points and 5 seconds. A candle that was lit again returns the arrow but gives no more points. Clearing a level adds 10 points per remaining second (rounded up) and per unused arrow. The last hit in the simulation step when time reaches zero wins; otherwise time expiry ends the level immediately. Running out of ammunition ends the game once all fired arrows have left the screen. Each level supplies 20 arrows (25 in levels 10 and 11, 30 in level 12), and up to 10 unused ones carry on. Every ten hits within a level award 100 points and one crow feather, up to three at a time, and each completed level gives back all three. A feather absorbs an enemy hit and gives one second of protection. High scores persist in browser storage when available. Progress and high scores saved before 2.0.0 are not used, because they belong to other levels; sound, control side and drag sensitivity are.

The game preloads sprites and uses a fixed simulation step for consistent movement across display refresh rates. Pausing freezes the clock and animations. Clearing a level displays a completion screen and waits for Next Level. This preserves the score and remaining resources on screen until you continue; Restart explicitly begins a new game.

## Difficulty and accessibility

Options has two difficulties (`DIFFICULTIES` in `js/config.js`), and a third for who has the twelve names. Normal is the default and the only one before they existed. Easy has no time limit and reloads the bow by itself once the string settles. It can change in the middle of a level: the clock stops where it is, or goes on from there. A level played in Easy, even in part, gives no points for the time left. The difficulty also counts in replays. Hard is Normal without crow feathers, which neither protect nor are won, and with 60% of each level's arrows.

Game speed slows the levels to 85% or 70% (`GAME_SPEEDS`), clock included, but not the scenes, the menus or the archer's answer to the keyboard. It does not change the points.

When the device asks for less motion (`reducedMotion()` in `js/animation.js`), nothing blinks or trembles, the camera of the scenes stands still, and the lantern of level 6 swells and fades. A new effect that blinks or shakes must check it too.

The main button of a menu takes the focus: at once on pause, and a second after a level ends (`MENU_DELAY` in `js/game.js`), so a key pressed for the last shot does not choose something. The hidden `announcer` tells screen readers about pause, a completed level and the ending; the status in the HUD tells them about a defeat. Aiming still depends on sight.

## The twelve names

A level won against the clock from start to end, in the journey or in a replay, gives back the name of a soul (`SOUL_NAMES` in `js/config.js`), shown beside a flame in the Levels page. A level played in Easy, even in part, does not. Game speed makes no difference. With the twelve names comes a last scene (`names` in `js/cutscenes.js`), which the Levels page then offers again, and Options gains the Hard difficulty and the Cloak of the Names, which only changes how Edran looks in the levels.

`tallowKing.names` holds the levels whose names came back. Saves without it are from when Normal was the only difficulty, so all their completed levels count. The sprites of the cloak are the archer's with `_named` after the name, with the same sizes and frames, and those of the scene are in `scripts/art/epilogue.js`.

## Replaying levels

Levels, in the menu, shows the twelve levels and opens those already completed; it appears once there is one. A replay is apart from the journey (`replaying` in `js/state.js`): it starts with no points, the level's own arrows and the feathers of who gets there (three, or none in the first level), skips the scenes, and touches neither the checkpoint nor the high score. Main Menu goes back to the title, where Continue has the journey as it was.

`tallowKing.completed` holds how many levels were ever completed; a new game or the ending does not erase it. Saves from before it count the levels behind the checkpoint. Whoever had already finished the game then has no checkpoint left, so their levels cannot be recognized and open again as they are completed.

## Sprites

All sprites are drawn in `scripts/art/drawings.js` as shaded pixel art with dark outlines, lit from the upper left. Each sprite has its own palette (`PALETTES`), with three to six tones for each material. Edran (`scripts/art/edran.js`) wears a deep hood, a torn cloak and a cape of crow feathers; his bow is bone, his quiver hangs at the hip, and a lantern and the lead tags of his graves at the belt. He is dark, so a cold light runs along his hood and his back to set him apart from the scene. His face is typed pixel by pixel, and the scenes share his head, body and cape; `wear` gives his colors to what they draw with the common materials. Amber light marks what can be shot; what is cold or pale cannot, or not yet. The string, the grip and the arrow have fixed places in the archer's drawing, because the game shoots from them, and the arrow in its hand is the one that flies. Motion has 12 to 24 frames per animation, including the archer taking an arrow from the quiver, nocking and drawing it. `SPRITES` in `js/config.js` lists each sprite's size, number of frames and speed. The game loads `images/<name>.png`, a strip with every frame side by side, in more than one row when they pass 4096 pixels (`SHEET_WIDTH`), because phones may not draw a wider picture. The canvas is enlarged by whole numbers on dense and full-screen displays, so the pixels stay crisp and even. Names ending in `_pop` play once after a hit.

Each level has its own scene, drawn in `scripts/art/backgrounds.js` in the same pixel art: all at night or dusk, from the graveyard to the throne room. Scenes that hold targets read their places from `LEVELS`, so rebuild them after moving a target. Targets, enemies and arrows cross the whole picture, so a scene has no dark outlines, keeps its tones close together and avoids the colors of what flies over it. `scene` in `LEVELS` names the picture, and `background` is one of its colors, used by the HUD and shown until the picture loads. After changing a scene, run `node scripts/build-backgrounds.js`, which needs no browser.

In each level something carries the archer up and down, chosen to fit the scene (`ride` in `LEVELS`):

| Levels | Ride | Why |
| --- | --- | --- |
| 1, 2 | Wooden lift with a rope, a wheel and a counterweight | Graveyard and village have builders; the graveyard's counterweight is a coffin |
| 5 | The mill's sack hoist | It takes the grain up in real mills |
| 9, 11, 12 | Iron lift on chains | The furnaces, the crypt and the king's hall have iron of their own |
| 3 | A log tied to a vine | The trees of the garden hold it |
| 6, 7, 10 | Nothing: he walks along a trail | The wood, the lists and the valley are open ground seen from a little above, so up is away for him and for the enemies. His steps follow how far he moves (`updateSteps` in `js/rides.js`), and his legs are a sprite of their own |
| 4 | A raft | The lake is seen from above, so up is away and down is closer |
| 8 | A flock of crows with a net | Open sky, with nothing to hang from |

In each level up is either height or distance, for the archer, the targets and the scene alike, never one for some and the other for the rest.

Rides are only drawn. They do not move the archer, stop arrows or take hits, and everything that flies passes in front of them. The guide posts and branches are part of the scenes; the moving parts are sprites.

After changing a drawing or `SPRITES`, run:

```sh
node scripts/build-sprites.js
```

It draws a few sprites at a time in up to three browsers, and stops if one leaves a frame empty. Add sprite names to render only those, such as `node scripts/build-sprites.js archer_draw archer_release archer_empty`. Browser versions may differ in a few pixels, so this keeps the other images untouched.

It needs Chrome or Edge to render the drawings, and also updates `js/silhouettes.js`, the solid pixels of each frame. Arrow collision uses the silhouette of the frame on screen. The arrow itself hits with a fixed shape, a one-pixel shaft and its feathers, so its steel head does not reach farther than it did before. A test fails if the images, the configuration and the silhouettes disagree.

## Verification

With Node.js 16 or newer:

```sh
node tests/game.test.js
```

Regression tests use simulated canvas, input, image loading, storage and animation frames. They cover pause, restart, deadline rules, scores, collision, responsive pointer coordinates and refresh-rate independence. They do not replace visual testing in a browser.

To estimate the difficulty of every level with simulated players of three skills:

```sh
node scripts/simulate-difficulty.js --games=10 --player=average
node scripts/simulate-difficulty.js --level=8 --games=25
```

The players are models, not people: use them to compare levels and changes, not to predict how a person will do. The options are listed at the top of the script.

The archer is drawn together with the bow, in three animations: drawing the string on reload, releasing it after a shot, and waiting with an empty bow.

## Level 1: The Vigil

Fourteen candles burn on the graves of a hillside cemetery. A flame that is shot goes out and frees the soul it held, for the standard rewards. Only the flame counts: wax and stone stop the arrow, which stays stuck there, also after the candle is out. An arrow that puts out a flame flies on and can reach another one behind it. The flames sway and gutter low once every few seconds, so a low aim is safer but closer to the wax. Nothing attacks here. The stage allows 60 seconds and 20 arrows.

`graves` in `LEVELS` places each grave on one of the `TERRACES` of the scene (`scripts/art/backgrounds.js`) and picks its stone. Tests check that every flame can be reached with the other graves in place.

## Levels 2 to 12

| Level | What happens | Rule |
| --- | --- | --- |
| 2 Nobody Sleeps | Wax servants show up at the windows, among the people of the village | At most four servants and three villagers at a time. Hitting a villager costs points and time |
| 3 The Wax Garden | Statues wake one after another and walk to the archer | Asleep they stop arrows. Halfway to the archer each one turns to stone again for 3 seconds. A melting statue also melts those right beside it. One that walks out comes back |
| 4 Drowned Candles | Candles rise from the swamp and sink | Only the two oldest flames, the amber ones, go out, and they stay up for 8 seconds instead of 4.8. Shooting a pale one lights the last again |
| 5 The Bone Mill | Souls hang from chains behind moving columns of bones | Bones stop arrows; the columns move, then rest with their gaps lined up |
| 6 Eyes in the Pines | Wax wolves run in the dark | Only the eyes show, until the lantern flares or the wolf is close. Wolves may be dodged |
| 7 The Hollow Joust | Empty armors charge in six tracks | The first arrow takes the shield, the second the flame. Those that ride past come back |
| 8 Crow Road | Giant moths fly around the archer | Each moth splits in two when hit; the small ones do not |
| 9 The Rendering Pits | Furnaces throw boiling tallow in arcs | The fire can only be hit while the hatch is open, which lasts the flight of an arrow to it plus 3 seconds. Tallow cannot be shot |
| 10 The Penitents | A procession walks to the sound of a bell | It moves only while the bell rings. Three arrows silence the ringer and end the level |
| 11 Crypt of Names | Souls are kept in niches, behind slabs | Slabs stop straight arrows. Wedges and walls turn them; dots show the first turns |
| 12 The Tallow King | Oswin rises and sinks in his own wax, throwing tallow | Put out the seven candles of his crown. He lights one again every seven and a half seconds |

Places, speeds and times are in `LEVELS`. The rest is in the file of each target and stage. Tests check the rule of every level, and that every niche and every candle of the crown can be reached.

## Mobile and full screen

The layout always fills the browser window. Full Screen uses native browser fullscreen; the button is hidden where it is not supported, such as on iPhone. The HUD and controls remain visible and the game preserves its 4:3 aspect ratio. The layout uses dynamic viewport height and safe-area padding. Touch and pen input on the canvas never fires: movement and shooting are separate, so dragging cannot spend arrows. Mouse clicks and Space retain their existing behavior. The Shoot/Reload button has a larger touch target. Native fullscreen availability depends on the browser; on a real phone the game was played up to level 8, and the later levels and other devices are still to be verified.
### Mobile comfort

Touch/pen dragging is relative: the initial touch never repositions the archer, and subsequent finger movement follows the current canvas scale. A separate second finger can press Shoot/Reload immediately while dragging continues; generated click events are suppressed to avoid duplicate actions. Gestures clear on pause, restart, pointer cancellation and resize. Controls: Left/Right chooses the shooting button side and saves that preference. Coarse-pointer devices show the stage objective and Begin Level before the timer starts, including checkpoint retries. In portrait, the menu suggests rotating the phone. Shot/reload buttons briefly change color and status text announces shots, reloads and feather protection.

A slow finger moves the archer less than a fast one (`DRAG_PACE`), so fine aim and long moves both fit in one drag. Candles, crown and furnace hatches are only 15 to 20 pixels tall, about 8 to 10 pixels of finger on a phone, so an arrow shot on a touch screen also hits them when it passes up to four pixels away (`TOUCH_AIM`). Mouse and keyboard keep the exact rule.

The aim line (`drawAimLine` in `js/render.js`, `AIM_LINE` in `js/config.js`) is a row of faint dashes at the height of the next arrow, on every device and in every difficulty. It shows only while there is an arrow on the string and is drawn behind targets and obstacles, so it does not tell whether the way is clear. Level 11 has its own dots instead, with or without it. Aim line in Options turns it off, and the choice is saved.

Drag sensitivity cycles through Normal (1x), Fast (1.5x), and Slow (0.65x) using the Drag button. It affects touch/pen relative movement and preserves mouse/keyboard behavior. The chosen preset is saved in browser storage; invalid preferences fall back to Normal. Changing sensitivity ends the current movement gesture; touch the canvas again to continue dragging.

The Options menu groups language, sound, difficulty, game speed, control side, drag sensitivity and aim line to reduce toolbar height on mobile. Opening it during play pauses the game. Closing it leaves the game paused; Resume closes the menu and continues. Escape closes the menu with keyboard focus restored to Options. The native details/summary control supports keyboard interaction.

Native full screen requests landscape orientation through Screen Orientation API and releases the lock when leaving fullscreen. Browsers that do not support orientation locking keep fullscreen usable and display the portrait rotation hint; rotate the device manually there. The game retains its 800x600 simulation and 4:3 picture.

On coarse-pointer devices, Resume displays a three-second countdown before gameplay restarts. Stage time, enemies, animations and ammunition remain frozen during the countdown. Pause, opening Options or leaving the tab cancels it; the next Resume starts again at three. Desktop resume remains immediate.

Fullscreen play (or any play where native fullscreen is not supported) requests a screen wake lock to prevent automatic dimming/locking on supported secure browser contexts. Pausing, leaving fullscreen or completing/losing a stage releases it. Resume requests it again. Options shows active/inactive/unavailable status. Unsupported or denied requests do not affect gameplay; system power settings may release the lock. Real-device validation remains pending.

Defeat messages explain whether the cause was timeout, exhausted arrows or an unprotected enemy hit. The canvas and status text indicate Continue when a checkpoint exists, otherwise Restart. Starting/retrying a level clears the old reason.
