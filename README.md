<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/readme-banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/brand/readme-banner-light.svg">
  <img src="docs/brand/readme-banner-dark.svg" alt="Krake by NEXRON Studios: Draw, explain and mime with your friends on one screen" width="100%">
</picture>
<br><br>
<img src="https://img.shields.io/badge/platform-web-50349c?style=flat-square&labelColor=19191a&logo=googlechrome&logoColor=f0efec" alt="Platform: web">
<img src="https://img.shields.io/badge/Vue-3-50349c?style=flat-square&labelColor=19191a&logo=vuedotjs&logoColor=f0efec" alt="Vue 3">
<img src="https://img.shields.io/badge/Tailwind-4-50349c?style=flat-square&labelColor=19191a&logo=tailwindcss&logoColor=f0efec" alt="Tailwind 4">
<img src="https://img.shields.io/badge/language-German-50349c?style=flat-square&labelColor=19191a" alt="Language: German">

</div>

A party guessing game for one screen. Teams take turns: one person draws, explains or mimes a term,
and their team guesses before the sand timer runs out. Krake runs in the browser on one PC, and
you mirror that screen to the TV.

The rules follow the classic board game Activity Original (Piatnik, 2015 rulebook) one to one: a
board of 48 fields, card stacks worth 3, 4 and 5 fields, open rounds where everyone guesses,
knocking pawns back, and a variant for exactly three players. The terms are our own: 450 cards
with six terms each. Activity is a trademark of Piatnik; Krake is not affiliated with it.

|                                        |                                                                                                                        |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 👥 **Teams**                           | 2 to 4 teams with names. Add, rename and move players, even mid-game. The TV's admin menu takes points or fields back. |
| 🎴 **Cards**                           | 2,700 terms in three difficulty stacks, one red open-round term per card.                                              |
| 🙈 **Secret terms on a shared screen** | The term shows only while the presenter holds the button.                                                              |
| ✏️ **Drawing pad**                     | Draw with mouse or touch, with eraser and undo.                                                                        |
| ⏳ **Sand timer**                      | 60 seconds by default, with sound, pause and a 10-second memorize phase.                                               |
| 💾 **Saved**                           | The game survives a reload; a mis-tapped result can be undone.                                                         |
| 📱 **Phones**                          | Players join over the home Wi-Fi; the presenter sees the term and draws on their phone.                                |
| 🌊 **Event fields**                    | Eight fields with a current, a whirlpool, a shark, a flood, an ebb or a message in a bottle.                           |
| 🏁 **Rounds mode**                     | As many terms as you can in the time, one point each; explain, mime, then draw.                                        |

## Play

```bash
npm install
npm run dev
```

Open http://localhost:5190 and press F11 for full screen. Phones on the same Wi-Fi scan the QR code
on the start screen (or open `http://<pc-ip>:5190/play`); allow Node.js through the Windows
firewall for private networks the first time. The rules are inside the app under
"Regeln", and `docs/CONCEPT.md` maps every rule to the code.

## Develop

| Command            | What it does                                    |
| ------------------ | ----------------------------------------------- |
| `npm run dev`      | Dev server on port 5190                         |
| `npm run build`    | Type check and production build                 |
| `npm test`         | Unit tests (Vitest), including the rules engine |
| `npm run test:e2e` | Layout at five screen widths (Playwright)       |
| `npm run format`   | Prettier                                        |

Vue 3, TypeScript, Vite, Tailwind 4, shadcn-vue, Pinia (persisted), vue-i18n. German only, because
the terms are German.

- `src/utils/game/`: the rules as pure functions (board, moves, knocking, open rounds)
- `src/stores/game.ts`: the game state and turn flow
- `server/`: a small WebSocket relay inside the Vite server; the TV is the host and checks every
  command a phone sends
- `src/data/terms/`: the three card stacks as JSON
- `docs/`: concept and the research on the original rules
