# Krakel: concept

A party guessing game for one screen: a PC mirrored to the TV, played by teams in the room. The
rules follow **Activity Original (Piatnik, rulebook no. 602825, © 2002, 2015)** with our own additions (marked below). The
terms are our own, written in the style of the original. Research: `docs/research-*.md`.

## Rules as implemented

| Rule (2015 rulebook)                                                                                                                                                                             | Where                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| 2 to 4 teams, at least 2 people each                                                                                                                                                             | `stores/game.ts` `setupProblems`, `MAX_TEAMS`                                                         |
| Exactly 3 people: everyone for themselves, every round is open, presenter and guesser both move by the card value, no knocking                                                                   | `isSolo`, `movesFor` `soloGuessed`, `applyMoves(…, canKnock=false)`                                   |
| Board of 48 fields, each a colour (which of the six terms) and a symbol (how to present)                                                                                                         | `utils/game/board.ts` `BOARD`. Slot 0/3 draw, 1/4 explain, 2/5 mime, as on the rulebook's sample card |
| Opening team picks its first presenter, then presenters rotate inside each team, teams play in order                                                                                             | `setPresenter`, `nextTurn`                                                                            |
| Presenter picks stack 3, 4 or 5 and draws the top card unseen by the others                                                                                                                      | `chooseStack`                                                                                         |
| House rule: every field offers two presentations (its own and the next one) and their four terms; the start field all six. The rulebook gives one term per field                                 | `fieldPresentations`, `fieldSlots`, `chooseSlot`                                                      |
| 25 s to pick and memorize, then the sand timer starts by itself (without a pick the term is drawn at random; our addition), set per presentation (60 s by default, the rulebook names no number) | `settings.pickSeconds`, `settings.turnSeconds`, `startActing`, `expireMemorize`                       |
| A result passes the turn on by itself after 10 s, in both modes; the TV keeps the time (our addition)                                                                                            | `turn.nextAt`, `useAutoNextTurn`                                                                      |
| Guessed in time: move by the card value. Not guessed: stay. Rule broken: stay, next team                                                                                                         | `resolveTurn` with `guessed`, `missed`, `foul`                                                        |
| Landing on an occupied field knocks that pawn one field back; only when moving forward                                                                                                           | `applyMoves`                                                                                          |
| Red term = open round, everyone guesses. Own team +6; another team +4 and the presenter's team +2, these two never knock each other. Card value does not count                                   | `isOpenRound`, `openOwn`, `openOther`                                                                 |
| First team to reach or pass the goal wins                                                                                                                                                        | `applyMoves` `winnerId`, `status = 'won'`                                                             |
| House rule from the rulebook: card values up or down by 1 or 2                                                                                                                                   | `settings.valueOffset`                                                                                |
| Agree before the game how exact a guess must be                                                                                                                                                  | shown on the setup screen as a hint, nothing to enforce                                               |

Open points the rulebook leaves open, and what we do: tie at the goal in one turn goes to the team
that guessed (it moves first); who starts is random unless chosen; picking the red term makes
it an open round.

## Which term belongs in which stack

Set after the game nights of 22 and 23.12.2026; check a new term against it before adding it. The
slot matters as much as the value: a hard term still has to be playable the way its slot asks for.

| Stack | Draw (slots 0, 3)                      | Explain (slots 1, 4)                   | Mime (slots 2, 5)                                      |
| ----- | -------------------------------------- | -------------------------------------- | ------------------------------------------------------ |
| 3     | one everyday object                    | an everyday word                       | one gesture                                            |
| 4     | a compound with a picture              | a familiar idea without an obvious cue | an activity or a figure with a typical pose            |
| 5     | a figurative word that can be sketched | a word people know but rarely define   | a scene in several steps, never a mere feeling or idea |

Too easy for 5: anything one cue gives away (Einstein, "Grundgesetz"). Unplayable as mime: abstract
nouns and character types (Prokrastination, Mittelmaß, Pechvogel).

## Event fields

Our addition to the board (22.12.2026, doubled on 23.12.2026), not in the rulebook. Sixteen fields
carry an event (`utils/game/events.ts` `EVENT_FIELDS`), good and bad in turn, never start or goal.
`EVENT_TONE` says which is which; the board shows good as a green circle and bad as a red diamond.
An event fires when the active team's pawn moved this turn and stops on the field (`landOnEvent`,
called in `resolveTurn`).

| Good                                                           | Bad                               |
| -------------------------------------------------------------- | --------------------------------- |
| current +2, wind +4                                            | whirlpool -2, storm -4            |
| flood: next card value x2                                      | anchor: next card value half (up) |
| calm: next turn 1.5x the time                                  | ebb: next turn half the time      |
| bottle: next term is an open round                             |                                   |
| shark: swap with the team furthest ahead (nothing if you lead) |                                   |

Next-turn events sit in `Team.nextTurnEvent`, set and used up in `nextTurn`; fixed open-round steps
ignore the card value. Knocked pawns trigger nothing, events never chain, and no event move ends on
another event field. The field that acted on a team last (`Team.spentField`) does not act on it
again until another one has, so nobody is caught by the same storm twice. Event moves never knock,
never reach the goal and never pass start. The landing lives on the result phase (`landed`), so undo
and repeat need no extra state.

## Rounds mode

A second way to play next to the board, chosen on the setup screen (`settings.mode`). It is not in
the Activity rulebook; it borrows the speed round of games like Tabu and Time's Up.

| Rule                                                                                                                                                            | Where                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| The presenter acts as many terms as possible in the turn time; each guessed term is one point                                                                   | `stores/gameRounds.ts` `startRound`, `guessTerm` |
| Skipping is free, it only costs time                                                                                                                            | `skipTerm`                                       |
| Once the time is up the last answer still counts and ends the turn; "Zug beenden" skips it                                                                      | `guessTerm`, `skipTerm`, `endRound`              |
| Round 1 explain, round 2 mime, round 3 draw, then again                                                                                                         | `utils/game/rounds.ts` `ROUND_PRESENTATIONS`     |
| The team sends whoever had the fewest turns this game, then whoever did the round's presentation least, also across games; the team can still pick someone else | `roundPresenterIndex`, `Player.presented`        |
| Each team presents once per round; after `roundCount` rounds (2 to 6) the most points win                                                                       | `isGameOver`, `roundWinnerId`, `nextTurn`        |
| A tie at the top has no winner; the end screen shows the tie and the ranking                                                                                    | `winnerId = null`, `GameWinnerOverlay`           |
| Terms come from the easiest stack (3), in a term slot of the round's presentation                                                                               | `ROUND_STACKS`, `slotsFor`                       |
| A mis-tapped term is fixed on the tally by tapping it                                                                                                           | `toggleRoundTerm`                                |

The game screen shows a scoreboard in place of the board: the round, its presentation, the plan of
all rounds and the standings with who already presented. During a turn the term stays behind the
hold-to-reveal button, because the other team sits in front of the same TV; on the tally the terms
are shown openly. Memorize time, card values, open rounds and the three-player variant do not apply.

## One screen, secret terms

Everyone sees the TV. The term is shown only while the presenter **holds** the reveal button
(mouse, touch, Space or Enter), with a prompt for everyone else to look away. In a normal round
the opposing teams may also check the term the same way (in the real game the card is shown to
them); in an open round nobody but the presenter looks.

## Screens

- **Setup** (`/`): teams with name and colour, players with names, add, rename, move between
  teams, remove, shuffle teams, three-player mode, settings (time per presentation, pick time, value offset,
  sound), who starts, start button. Also reachable mid-game as a dialog to add or move people.
- **Game** (`/game`): team bar with positions, the board as a winding track with the pawns, the
  turn panel: whose turn and who presents, pick a stack, hold to see the term, timer, drawing pad
  when the field says draw, judging buttons (guessed, not guessed, rule broken; in open rounds
  which team guessed), the move animation with knocks, next turn, undo of the last result.
  Winner overlay with play again. In the rounds mode a scoreboard takes the board's place and the
  turn panel runs ready, act (Erraten, Überspringen) and the tally.
- **Rules** (`/rules`): the rules in plain German, reachable from setup and game.

## Data

- `src/types/game.type.ts`: all shared types.
- `src/data/terms/stack-{3,4,5}.json`: 150 cards each, six terms, index of the red term.
- `src/stores/game.ts`: the one store, persisted, so a reload keeps the game.
