import { test, expect } from '@playwright/test'
for (const [width, height] of [
  [1440, 950],
  [390, 844],
]) {
  test.describe('Movimento em ' + width, () => {
    test.use({
      viewport: { width, height },
      reducedMotion: 'no-preference',
      isMobile: width < 500,
      hasTouch: width < 500,
    })
    test('rolagem livre nos dois sentidos, montagem e sacola', async ({ page: p }) => {
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await p.addInitScript(() => (sessionStorage.intro = '1'))
      await p.goto('/')
      await p.waitForSelector('.model.loaded')
      const go = async (sel, block = 'center') => {
        await p
          .locator(sel)
          .first()
          .evaluate((el, block) => el.scrollIntoView({ block, behavior: 'instant' }), block)
        await p.waitForTimeout(200)
      }
      if (width > 500) {
        await p.mouse.move(680, 450)
        await p.mouse.wheel(0, 210)
        await expect.poll(() => p.evaluate(() => scrollY)).toBeGreaterThan(120)
        await expect(p.locator('.app')).toHaveAttribute('data-flavor', 'manga')
      } else {
        const c = await p.context().newCDPSession(p)
        await c.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: 170, y: 500 }],
        })
        for (let i = 1; i < 8; i++) {
          await c.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: 170, y: 500 - i * 36 }],
          })
          await p.waitForTimeout(32)
        }
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await expect.poll(() => p.evaluate(() => scrollY)).toBeGreaterThan(110)
        await c.detach()
      }
      await p.waitForTimeout(1000)
      const paths = [
        '.catalog',
        '.ingredients figure',
        '#montar',
        '.about figure',
        '.final',
        'footer',
      ]
      for (const sel of [...paths, ...paths.slice().reverse()]) {
        await go(sel)
        await expect(p.locator(sel)).toBeInViewport()
        if (sel.includes('figure')) {
          await expect(p.locator(sel)).toHaveCSS('clip-path', 'none')
          await expect(p.locator(sel + ' img')).toBeVisible()
          const read = () =>
            p.locator(sel).evaluate((el) => Number(el.style.getPropertyValue('--reveal')))
          await p.locator(sel).evaluate((el) =>
            scrollBy({
              top: el.getBoundingClientRect().top - innerHeight + 80,
              behavior: 'instant',
            }),
          )
          await expect.poll(read).toBeLessThan(0.92)
          await go(sel)
          await expect.poll(read).toBe(1)
        }
      }
      await go('#montar', 'start')
      const btn = (name) => p.getByRole('button', { name, exact: true }).click()
      await btn('Diminuir bolas')
      await expect(p.locator('.studio .departure')).toHaveCount(0)
      await expect(p.locator('.studio .ball')).toHaveCount(1)
      await btn('Aumentar bolas')
      await btn('Aumentar bolas')
      await btn('Caramelo')
      await btn('Castanha')
      await p.waitForTimeout(920)
      await expect(p.locator('.studio .ball')).toHaveCount(3)
      await expect(p.locator('.studio .scoop-2 .syrup')).toBeVisible()
      await btn('Copo')
      await btn('Casquinha')
      await expect(p.locator('.studio .departure')).toHaveCount(0)
      await expect(p.locator('.studio .cone .ice')).toHaveCount(3)
      await p.locator('.options .pill').click()
      await expect(p.locator('.flight .cone')).toBeVisible()
      await expect(p.locator('.item .thumb .ball')).toHaveCount(3)
      await expect(p.locator('.added')).toBeVisible()
      await expect(p.locator('.flight')).toHaveCount(0)
      await p.locator('.item button[aria-label^="Remover"]').click()
      await expect(p.locator('.empty')).toBeVisible()
      await btn('Fechar')
      await expect(p.locator('dialog')).toHaveCount(0)
      await go('.catalog')
      await p.locator('article[data-pos="0"] .buy button').click()
      await expect(p.locator('.flight > img')).toBeVisible()
      await expect(p.locator('.item')).toHaveCount(1)
      expect(errors).toEqual([])
    })
  })
}
