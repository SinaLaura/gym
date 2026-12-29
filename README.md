# Ankaboot

A phone app for my gym workout: my exercises, one set at a time, a rating of how hard each
exercise felt, and a history of past workouts.

Plain HTML, CSS and JavaScript, no build step. Try it locally with `python3 -m http.server`.
Every push to `main` is published to GitHub Pages.

- Everything is saved on the phone only (`localStorage`, keys `gym.*`). Don't change the shape of that data without
  converting what is already saved.
- It works offline after the first visit.
- Other apps on the same `github.io` address share its caches, so `sw.js` only deletes its own (`gym-*`).
