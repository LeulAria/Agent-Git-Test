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

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/notes` | List notes (`?q=` search, `?limit=` cap) |
| GET | `/api/notes/:id` | One note with its body |
| POST | `/api/notes` | Create a note |
| PATCH | `/api/notes/:id` | Change title or body |
| DELETE | `/api/notes/:id` | Delete a note |
| GET | `/api/stats` | Counts, words, duplicate titles |
