import { expect, test } from '@playwright/test'

const PRESENTER_ID = 'p1'
const MINUTE_MS = 60_000

const team = (id: string, color: number, playerIds: string[]) => ({
  id,
  name: id,
  color,
  playerIds,
  position: 9,
  presenterIndex: 0,
  score: 0
})

/** A running drawing turn, as the TV stores it. Slot 0 is drawn. */
const drawingGame = () => ({
  players: [PRESENTER_ID, 'p2', 'p3', 'p4'].map((id) => ({ id, name: id })),
  teams: [team('Team 1', 1, [PRESENTER_ID, 'p2']), team('Team 2', 4, ['p3', 'p4'])],
  status: 'playing',
  activeTeamIndex: 0,
  turn: {
    kind: 'act',
    card: { stack: 4, index: 0 },
    slot: 0,
    endsAt: Date.now() + MINUTE_MS,
    remainingMs: MINUTE_MS,
    durationMs: MINUTE_MS
  },
  decks: { 3: [], 4: [], 5: [] },
  winnerId: null,
  undoSnapshot: null,
  turnCount: 0
})

test('the sheet of a drawing presenter stays above the judge buttons', async ({ browser, page }, {
  project
}) => {
  // The relay knows one TV, so only one project may play at a time.
  test.skip(project.name !== 'phone', 'one TV per relay')

  const tv = await browser.newPage()
  await tv.addInitScript(
    (game) => localStorage.setItem('game', game),
    JSON.stringify(drawingGame())
  )
  await tv.goto('/game')
  await page.addInitScript(
    (player) => localStorage.setItem('krake-play-player', player),
    JSON.stringify({ id: PRESENTER_ID, name: PRESENTER_ID })
  )
  await page.goto('/play')

  const heading = page.getByRole('heading', { name: 'Wie lief es?' })
  await expect(heading).toBeVisible()
  const sheet = (await page.locator('canvas').boundingBox())!
  expect(sheet.height).toBeGreaterThan(200)
  expect(sheet.y + sheet.height).toBeLessThanOrEqual((await heading.boundingBox())!.y)
  await tv.close()
})
