# Krake: concept

A party guessing game for one screen: a PC mirrored to the TV, played by teams in the room. The
rules follow **Activity Original (Piatnik, rulebook no. 602825, © 2002, 2015)** one to one. The
terms are our own, written in the style of the original. Research: `docs/research-*.md`.

## Rules as implemented

| Rule (2015 rulebook)                                                                                                                                           | Where                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 2 to 4 teams, at least 2 people each                                                                                                                           | `stores/game.ts` `setupProblems`, `MAX_TEAMS`                                                         |
| Exactly 3 people: everyone for themselves, every round is open, presenter and guesser both move by the card value, no knocking                                 | `isSolo`, `movesFor` `soloGuessed`, `applyMoves(…, canKnock=false)`                                   |
| Board of 48 fields, each a colour (which of the six terms) and a symbol (how to present)                                                                       | `utils/game/board.ts` `BOARD`. Slot 0/3 draw, 1/4 explain, 2/5 mime, as on the rulebook's sample card |
| Opening team picks its first presenter, then presenters rotate inside each team, teams play in order                                                           | `setPresenter`, `nextTurn`                                                                            |
| Presenter picks stack 3, 4 or 5 and draws the top card unseen by the others                                                                                    | `chooseStack`                                                                                         |
| On the start field the presenter picks any of the six terms, in that term's presentation                                                                       | `fieldSlot === null`, `chooseSlot`                                                                    |
| About 10 s to memorize, then the sand timer runs (60 s by default, the rulebook names no number)                                                               | `settings.memorizeSeconds`, `settings.turnSeconds`, `startActing`                                     |
| Guessed in time: move by the card value. Not guessed: stay. Rule broken: stay, next team                                                                       | `resolveTurn` with `guessed`, `missed`, `foul`                                                        |
| Landing on an occupied field knocks that pawn one field back; only when moving forward                                                                         | `applyMoves`                                                                                          |
| Red term = open round, everyone guesses. Own team +6; another team +4 and the presenter's team +2, these two never knock each other. Card value does not count | `isOpenRound`, `openOwn`, `openOther`                                                                 |
| First team to reach or pass the goal wins                                                                                                                      | `applyMoves` `winnerId`, `status = 'won'`                                                             |
| House rule from the rulebook: card values up or down by 1 or 2                                                                                                 | `settings.valueOffset`                                                                                |
| Agree before the game how exact a guess must be                                                                                                                | shown on the setup screen as a hint, nothing to enforce                                               |

Open points the rulebook leaves open, and what we do: tie at the goal in one turn goes to the team
that guessed (it moves first); who starts is random unless chosen; the red term on the start field
is an open round.

## One screen, secret terms

Everyone sees the TV. The term is shown only while the presenter **holds** the reveal button
(mouse, touch, Space or Enter), with a prompt for everyone else to look away. In a normal round
the opposing teams may also check the term the same way (in the real game the card is shown to
them); in an open round nobody but the presenter looks.

## Screens

- **Setup** (`/`): teams with name and colour, players with names, add, rename, move between
  teams, remove, shuffle teams, three-player mode, settings (timer, memorize time, value offset,
  sound), who starts, start button. Also reachable mid-game as a dialog to add or move people.
- **Game** (`/game`): team bar with positions, the board as a winding track with the pawns, the
  turn panel: whose turn and who presents, pick a stack, hold to see the term, timer, drawing pad
  when the field says draw, judging buttons (guessed, not guessed, rule broken; in open rounds
  which team guessed), the move animation with knocks, next turn, undo of the last result.
  Winner overlay with play again.
- **Rules** (`/rules`): the rules in plain German, reachable from setup and game.

## Data

- `src/types/game.type.ts`: all shared types.
- `src/data/terms/stack-{3,4,5}.json`: 150 cards each, six terms, index of the red term.
- `src/stores/game.ts`: the one store, persisted, so a reload keeps the game.
