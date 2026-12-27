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

Two-player tic-tac-toe at http://localhost:3000/xo/.

X moves first and players take turns on the same screen. Click a cell, or move with the arrow keys and press Enter. Three in a row wins. "New round" clears the board and keeps the score (reloading the page resets it).

```sh
npm start                  # then open http://localhost:3000/xo/
npm test                   # unit tests

npm install                # once, for the browser test
npx playwright install chromium
node test/xo.browser.mjs   # needs port 3000 free; updates the screenshots in docs/xo/
```
