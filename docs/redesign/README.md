# Redesign working notes

This folder holds working material for the 2026 redesign: screenshots,
the historical artwork inventory and private planning notes. `docs/` is
excluded from `dist/` by `scripts/build-static.js`, so nothing here is
published.

## Checkpoint

The redesign starts from `main` at commit `3911d38`
("Set the remaining titles in timeline labels; fix a misquoted Kurtz line").
That commit is the untouched, recoverable state of the live site. To return
to it:

```sh
git checkout 3911d38
```

Baseline checks at that commit: `node scripts/build-static.js` builds 5,052
files; `node scripts/check-site.js` passes on 1,259 pages; `node --test
tests/*.test.mjs` passes 225 of 225 tests.
