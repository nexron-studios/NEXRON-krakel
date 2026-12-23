<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/readme-banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/brand/readme-banner-light.svg">
  <img src="docs/brand/readme-banner-dark.svg" alt="Krakel by NEXRON Studios: Draw, explain and mime with your friends on one screen" width="100%">
</picture>
<br><br>
<img src="https://img.shields.io/badge/platform-web-484ad7?style=flat-square&labelColor=19191a&logo=googlechrome&logoColor=f0efec" alt="Platform: web">
<img src="https://img.shields.io/badge/Vue-3-484ad7?style=flat-square&labelColor=19191a&logo=vuedotjs&logoColor=f0efec" alt="Vue 3">
<img src="https://img.shields.io/badge/Tailwind-4-484ad7?style=flat-square&labelColor=19191a&logo=tailwindcss&logoColor=f0efec" alt="Tailwind 4">
<img src="https://img.shields.io/badge/phones-join%20by%20QR%20code-484ad7?style=flat-square&labelColor=19191a" alt="Phones join by QR code">
<img src="https://img.shields.io/badge/language-German-484ad7?style=flat-square&labelColor=19191a" alt="Language: German">

</div>

Krakel is a party guessing game for the living room. One person draws, explains or mimes a term, and
their team guesses before the time runs out. It runs in the browser on one computer, you mirror that
screen to the TV, and everyone else joins with their phone.

The name mixes the German words for octopus (Krake) and scribble (krakeln). Game and terms are in
German.

|                                      |                                                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| 🎲 **Two ways to play**              | A board with 48 fields, or timed rounds where every guessed term is a point.                                                         |
| 📱 **Phones join by QR code**        | The presenter sees the secret term and draws on their own phone, live on the TV. Without a phone, holding a button reveals the term. |
| 🎴 **2,700 terms of our own**        | Three stacks from easy to tricky. On the board you pick from four terms and two ways to present them.                                |
| 🌊 **Event fields**                  | A current, a whirlpool, a shark, a flood, an ebb or a message in a bottle change the turn.                                           |
| ⏳ **Your own pace**                 | Set the time for drawing, explaining and miming separately, from 20 to 120 seconds.                                                  |
| 👥 **2 to 4 teams, or three people** | Add, move or remove players mid-game, take points back, repeat a turn. A reload keeps the game.                                      |

## Play

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/nexron-studios/NEXRON-krakel.git
cd NEXRON-krakel
npm install
npm run dev
```

Open http://localhost:5190 on the computer at the TV and keep it in one tab: that tab runs the game.
Phones on the same Wi-Fi scan the QR code on the start screen. On Windows, allow Node.js through the
firewall for private networks the first time.

Krakel is made for your home network. It has no accounts and no access control, so don't put it on
the open internet.

## Develop

| Command            | What it does                                     |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Dev server on port 5190                          |
| `npm run build`    | Type check and production build                  |
| `npm test`         | Unit tests (Vitest), including the rules engine  |
| `npm run test:e2e` | Browser tests at five screen widths (Playwright) |
| `npm run format`   | Prettier                                         |

Vue 3, TypeScript, Vite, Tailwind 4, shadcn-vue, Pinia, vue-i18n.

- `src/utils/game/`: the rules as pure functions (board, moves, events, rounds)
- `src/stores/game.ts`: the game state and turn flow
- `server/`: a small WebSocket relay inside the Vite server; the TV is the host and checks every
  command a phone sends
- `src/data/terms/`: the three card stacks as JSON
- `docs/`: the concept, which maps every rule to the code, and the research behind it

## Credits

The board mode is based on the rules of the board game Activity Original by Piatnik, with changes and
additions of our own. All terms are written for Krakel. Activity is a trademark of Piatnik; Krakel is
not affiliated with or endorsed by Piatnik.

<div align="center">
<sub>Krakel is a NEXRON Studios tool. Banner from docs/brand/banner.json.</sub>
</div>
