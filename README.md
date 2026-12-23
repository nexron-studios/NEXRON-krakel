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

Krakel is a party guessing game for the living room. One person draws, explains or mimes a secret
term, and their team guesses before the time runs out. The game runs in the browser of one computer
that you mirror to the TV. Everyone else joins with their phone, without an app or an account.

The name mixes the German words for octopus (Krake) and scribble (krakeln). The game and all its
terms are in German.

<table>
  <tr>
    <td width="74%"><img src="docs/screenshots/drawing.webp" alt="The TV: the team Korallen is on, 40 seconds are left, and a snowman is being drawn"></td>
    <td width="26%"><img src="docs/screenshots/phone.webp" alt="The phone of the presenter: the secret term Schneemann, the pens and the sheet with the same drawing"></td>
  </tr>
  <tr>
    <td><b>On the TV.</b> Everyone sees the drawing appear and guesses along.</td>
    <td><b>On the phone.</b> Only the presenter sees the term.</td>
  </tr>
</table>

## How a turn goes

1. **Pick a stack.** 3 is easy, 4 is medium, 5 is tricky. The number is also how many fields you move.
2. **Pick a term.** Your field offers two of the three ways to present, with four terms in total. You
   have 25 seconds to choose and memorize.
3. **Present it.** Draw on the phone, explain without using the word, or mime without a sound.
4. **Guessed in time?** Your pawn moves. The first team to reach the goal wins.

If the term is red, it is an open round and every team may guess.

<img src="docs/screenshots/event.webp" alt="The board with green circles and red diamonds on some fields; the team Korallen just landed on Windstille and gets more time next turn" width="100%">

**Event fields** shake things up. A green circle helps you, a red diamond hurts you:

| Helps                                         | Hurts                                 |
| --------------------------------------------- | ------------------------------------- |
| Strömung and Rückenwind: 2 or 4 fields ahead  | Strudel and Sturm: 2 or 4 fields back |
| Flut: your next card counts double            | Anker: your next card counts half     |
| Windstille: more time on your next turn       | Ebbe: half the time on your next turn |
| Hai: swap places with the team in the lead    |                                       |
| Flaschenpost: your next term is an open round |                                       |

**No time for a board?** In the rounds mode each team presents as many terms as it can before the
clock runs out. Every guessed term is a point.

## Also in it

- **2,700 terms of our own**, sorted by how hard they are to draw, explain or mime. A card comes back
  only after its whole stack was played, even across games.
- **2 to 4 teams**, or exactly three people who each play for themselves.
- **Your own pace:** separate times for drawing, explaining and miming, from 20 to 120 seconds.
- **Made for real evenings:** add or move players mid-game, take back a result, repeat a turn. A reload
  keeps the game.
- **No phone at hand?** Hold a button on the computer to see the term, and draw there or on paper.
- **Sound, music and dark mode**, each with its own switch.

## Play

You need [Node.js](https://nodejs.org) 22 or newer on the computer at the TV.

```bash
git clone https://github.com/nexron-studios/NEXRON-krakel.git
cd NEXRON-krakel
npm install
npm run dev
```

1. Open http://localhost:5190 and keep it in one tab. That tab runs the game.
2. Scan the QR code on the start screen with each phone and choose a team.
3. Start the game.

<img src="docs/screenshots/setup.webp" alt="The start screen: two teams with three players each, the settings, and the QR code for phones with the Krakel octopus in the middle" width="100%">

### If a phone cannot join

- **Same Wi-Fi?** Guest networks often keep devices apart from each other.
- **Windows firewall:** allow Node.js for private networks when Windows asks.
- **Two tabs open?** Only the newest one runs the game. Close the others.

Krakel is made for your home network. It has no accounts and no access control, so don't put it on the
open internet.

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
- `docs/CONCEPT.md`: every rule and where it lives in the code, and what makes a term easy or hard.
  Start here before you change a rule or add terms.

## Credits

The board mode is based on the rules of the board game Activity Original by Piatnik, with changes and
additions of our own. All terms are written for Krakel. Activity is a trademark of Piatnik; Krakel is
not affiliated with or endorsed by Piatnik.

<div align="center">
<sub>Krakel is a NEXRON Studios tool. Banner from docs/brand/banner.json.</sub>
</div>
