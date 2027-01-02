# Crimzo weekly improvement log

Read this first each week. Add a new dated section at the top after every run.
The site files are in `docs/` (served by GitHub Pages at https://crimzogames.com).
This `ops/` folder is NOT served to players.

## Backlog (ideas not done yet — pick from here, add new ones)
- Real iPhone Safari is untested; watch for Safari-only issues (pointer lock, audio unlock, 100vh).
- Privacy page has no contact email yet (owner will provide one — do not invent one).
- Google sign-in popup is untested end to end.
- Check first-load speed on slow 3G (vendor Firebase scripts load after page load).

- "How to play" side box is a long wall of text for Plane Pilot, Golf, Stick Brawl and Range: split it into short bullets.
- Landscape games on an upright phone are small (big black areas): try a taller view or bigger picture.
- Badge / challenge pop-ups cover the top of the game while playing: move them to a corner or show them after the round.
- Formula, GT and Superbike were the slowest to draw in tests (about 45 fps with no graphics card): look for savings.
- On an iPhone SE held sideways the picture fills the screen, so the pause and X buttons sit on top of it.
- Real tilt steering still needs a check on a real phone.

## Runs

### 2027-01-02
Tested: all 19 games on PC 1280, PC 1920, iPhone 13, Pixel 7 (upright + sideways) and iPad, plus home, search, daily and the
login pop-up. No page errors before or after. Not tested: real logins and live leaderboards (blocked in the test browser), real phones.

Changed:
- In-game buttons (restart / graphics / tilt) no longer cover the game. They sit in the title bar, or in the black edge in full screen
  (`placeTools` in app.js). If there is no black edge, only the pause button shows.
- New pause for every game: pause button, P key, controller Start, and by itself when the tab or app is hidden. The pause menu has
  Keep playing, Restart, Sound, Graphics and Menu. Game sounds stop while paused.
- M now mutes sounds in every game. New games should make their sound engine with `CRIMZO.actx()` so pause and mute work.
- Play button moved above the device / difficulty / graphics choices, so it is easy to find. Sideways phones: it stays in the corner.
- Fixed: old games kept listening (tilt, touch, timers) after you left them and could affect the next game. All listeners in `play()`
  now use `listen(...)` and are switched off in `stop()`.
