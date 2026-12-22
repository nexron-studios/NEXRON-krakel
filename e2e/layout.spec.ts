import { expect, test, type Page } from '@playwright/test'

/** Every screen of the app, each waited for by its main heading. */
const SCREENS = ['/', '/rules']

const expectLayoutHolds = async (page: Page, isMobile: boolean) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  // scrollbar-gutter: stable makes the value negative by the reserved gutter width.
  expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0)
  if (!isMobile) return
  const zooming = await page
    .locator('input:visible, textarea:visible, select:visible')
    .evaluateAll((fields) =>
      fields
        .filter((field) => parseFloat(getComputedStyle(field).fontSize) < 16)
        .map((field) => field.outerHTML.slice(0, 80))
    )
  expect(zooming, 'inputs that make iOS zoom').toEqual([])
}

for (const path of SCREENS) {
  test(`layout holds on ${path}`, async ({ page, isMobile }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectLayoutHolds(page, isMobile)
  })
}
