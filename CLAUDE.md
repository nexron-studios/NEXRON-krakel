# Krakel

A party guessing game after the rules of Activity Original (Piatnik, 2015), for one PC mirrored to
a TV. Concept and the rule-to-code map: `docs/CONCEPT.md`. Research: `docs/research-*.md`.

- Start: `npm install && npm run dev` (port 5190, strict).
- Component prefix: Krk
- The game was called Krake until 22.12.2026. Storage keys and the socket path keep that name, or
  saved games would be lost.
- The rules live as pure functions in `src/utils/game/` with tests; the store `src/stores/game.ts`
  only orchestrates. A rule change starts in `docs/CONCEPT.md` and the tests.

## What deviates from the rules

- **German only.** The terms are German, so another UI language would not make the game playable.
  vue-i18n stays for structure; locale namespaces are split into `src/i18n/locales/de/*.ts`.
- **No backend, no TanStack Query, no axios.** The store persists to localStorage. The only server
  part is the LAN relay in `server/` (a Vite plugin, dev and preview): it forwards messages, the TV
  stays the authority over the game.
- **Dark mode is per device** (22.12.2026; before that light only). It follows the system until
  the switch on the TV is used. It is not a game setting, because those go to every phone. The
  drawing pad stays light, since strokes are shared in their final colour.
- **The card terms are written by us**, never copied from the real game.
- **Hard offset "sticker" shadows are the theme**, so the design gate ignores
  `hard-offset-shadow` (`.impeccable/config.json`).
- **Palette "Lagune":** light sea-blue ground, white cards, navy ink. The first sand-and-violet
  palette was rejected as unfriendly (22.12.2026); no sand, beige or brown grounds.
