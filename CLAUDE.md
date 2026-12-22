# Krake

A party guessing game after the rules of Activity Original (Piatnik, 2015), for one PC mirrored to
a TV. Concept and the rule-to-code map: `docs/CONCEPT.md`. Research: `docs/research-*.md`.

- Start: `npm install && npm run dev` (port 5190, strict).
- Component prefix: Krk
- The rules live as pure functions in `src/utils/game/` with tests; the store `src/stores/game.ts`
  only orchestrates. A rule change starts in `docs/CONCEPT.md` and the tests.

## What deviates from the rules

- **German only.** The terms are German, so another UI language would not make the game playable.
  vue-i18n stays for structure; locale namespaces are split into `src/i18n/locales/de/*.ts`.
- **No server, no TanStack Query, no axios.** Everything is local; the store persists to
  localStorage.
- **One light theme.** Played on a TV in a lit room, where a dark UI washes out.
- **The card terms are written by us**, never copied from the real game.
- **Hard offset "sticker" shadows are the theme**, so the design gate ignores
  `hard-offset-shadow` (`.impeccable/config.json`). The cream ground stays a slop warning on
  purpose: a light sand reads best on a TV in a lit room.
