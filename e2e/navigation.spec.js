import { test, expect } from '@playwright/test'

const project = (page, name) => page.getByRole('button', { name: 'Explore project: ' + name })

test('desktop section gestures and navigation links land on the active section', async ({ page }) => {
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: 'Primary navigation' })
  await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
  await page.mouse.wheel(0, 180)
  await expect(page).toHaveURL(/\/career$/)
  await expect.poll(() => page.locator('#career-heading').evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(0)
  await nav.getByRole('link', { name: 'Projects' }).click()
  await expect(project(page, 'Commandy')).toBeInViewport()
  await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page')
})

test('a wheel gesture advances one section and keyboard navigation can return', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Andy Tran' })).toBeVisible()
  await page.mouse.wheel(0, 120)
  await expect(page).toHaveURL(/\/career$/)
  await page.mouse.wheel(0, 120)
  await expect(page.locator('#career-heading')).toBeFocused()
  await expect(page).toHaveURL(/\/career$/)
  await page.keyboard.press('PageUp')
  await expect(page.locator('#center')).toBeFocused()
  await expect(page).toHaveURL(/\/resume\/?$/)
})

test('switching companies replaces the detail entry and restores focus on Back', async ({ page }) => {
  await page.goto('career/')
  const origin = page.getByRole('button', { name: 'Explore all roles at BMO' })
  await origin.click()
  await page.getByRole('button', { name: 'View CIBC career experience' }).click()
  await expect(page).toHaveURL(/career\?detail=CIBC$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/career$/)
  await expect(origin).toBeFocused()
  await page.goForward()
  await expect(page.getByRole('heading', { name: 'Career experience at CIBC' })).toBeAttached()
  await page.keyboard.press('Escape')
  await expect(origin).toBeFocused()
})

test('a refreshed chapter deep link closes safely after switching chapters', async ({ page }) => {
  await page.goto('about/?detail=working')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Personal finance tools' })).toBeVisible()
  await page.getByRole('button', { name: /02 Interests/ }).click()
  await expect(page).toHaveURL(/about\?detail=interests$/)
  await page.getByRole('button', { name: /Back to About/ }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.getByRole('button', { name: /Explore Interests/ })).toBeFocused()
})

test('desktop cards slide on selection and support keyboard close and Forward', async ({ page }) => {
  await page.goto('projects/')
  const button = project(page, 'Commandy')
  await button.press('Enter')
  const slides = page.locator('.project-slot--sliding')
  await expect(slides.first()).toBeAttached()
  await expect(slides).toHaveCount(0)
  const close = page.getByRole('button', { name: 'Close project: Commandy' })
  await expect(close).toBeFocused()
  await close.press('Space')
  await expect(button).toBeFocused()
  await page.goForward()
  await expect(close).toBeVisible()
})

test('reduced motion keeps the selected project first without a slide', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('projects/')
  await project(page, 'Commandy').click()
  await project(page, 'Career Portfolio').click()
  await expect(page.locator('.project-slot').first()).toHaveAttribute('data-project-id', 'career-portfolio')
  await expect(page.locator('.project-slot--sliding')).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(project(page, 'Commandy')).toBeFocused()
})

test.describe('compact navigation', () => {
  test.use({ hasTouch: true })

  for (const width of [390, 820, 1180]) {
    test(`projects expand in place at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('projects/')
      const button = project(page, 'Commandy')
      await button.scrollIntoViewIfNeeded()
      const scrollY = await page.evaluate(() => window.scrollY)
      await button.click()
      await expect(page.locator('#commandy-details')).toBeVisible()
      const slots = await page.locator('.project-slot').evaluateAll(cards =>
        cards.map(card => ({ id: card.dataset.projectId, left: card.offsetLeft, width: card.offsetWidth })))
      expect(slots.map(card => card.id)).toEqual(['personal-finance-app', 'commandy', 'career-portfolio'])
      expect(slots.every(card => card.left === slots[0].left && card.width === slots[0].width)).toBe(true)
      await page.getByRole('button', { name: 'Close project: Commandy' }).click()
      await expect(button).toBeFocused()
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(scrollY, 0)
    })
  }

  test('timeline restores the role disclosure after Back', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('career/')
    const button = page.locator('.career-toggle').first()
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.goBack()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toBeFocused()
  })
})
