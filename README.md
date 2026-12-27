# Pulse Notes (with tags)

A small notes dashboard built on Node built-ins only. Used to exercise Volt's pull-request workflow.

```sh
npm start   # http://localhost:3000
npm test
```

## Search tips

Search matches note titles and bodies, ignoring case.

Case does not matter: "Milk" finds "milk".

## Tags

Notes can carry tags.
Tags are case-insensitive.

## X/O game

A two-player tic-tac-toe game. Run `npm start` and open http://localhost:3000/xo/.

X moves first and players take turns on one screen. Click a cell, or move with the arrow keys and press Enter. Three in a row wins. "New round" clears the board and keeps the score; reloading the page resets it.

```sh
npm start                  # serves the game
npm test                   # unit tests
node test/xo.browser.mjs   # browser test; needs port 3000 free
```

Before the first browser test, run `npm install` and `npx playwright install chromium`.
