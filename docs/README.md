# Crimzo

Free black and red games that run in the browser, on phones and computers. It can be installed like an app (Add to Home Screen).

## Files

- `index.html`: the page. It loads every game file.
- `css/style.css`: colours and layout.
- `js/core.js`: shared helpers.
- `js/games/*.js`: one file per game.
- `js/app.js`: home page, game screen, scores.
- `manifest.webmanifest`, `sw.js`, `icons/`: the app parts (install and offline).

## Add a game

1. Copy `js/games/_template.js` to `js/games/yourgame.js` and build the game.
2. Add `<script src="js/games/yourgame.js"></script>` in `index.html`, above `js/app.js`.

## Put it online (GitHub Pages)

In the repository on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then choose `main` and `/ (root)` and press Save.
After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.
