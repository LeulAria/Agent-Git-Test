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

Note ids are never reused, even after a delete.

Notes can carry tags.
Tags are case-insensitive.
