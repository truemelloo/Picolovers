import { test, expect } from '@playwright/test'

for (const [width, height] of [
  [1440, 950],
  [390, 844],
]) {
  test.describe(width + 'px', () => {
    test.use({ viewport: { width, height }, hasTouch: width < 500, isMobile: width < 500 })
    test('atraso de rede e trocas consecutivas preservam o último pedido', async ({ page: p }) => {
      let release
      const gate = new Promise((r) => (release = r))
      await p.route('**/builder/pitaya.webp', async (route) => {
        await gate
        await route.continue()
      })
      await p.goto('/')
      await p.locator('.copy button').click()
      const selection = p.locator('.options select')
      const btn = (name) => p.getByRole('button', { name, exact: true }).click()
      const preview = p.locator('.studio')
      await btn('Copo')
      await btn('Aumentar bolas')
      await btn('Chocolate')
      await btn('Granulado')
      await expect(preview.locator('.cup .syrup')).toBeVisible()
      await selection.selectOption('6')
      await expect(preview).toHaveAttribute('aria-busy', 'true')
      await btn('Caramelo')
      await btn('Castanha')
      await expect(preview.locator('.syrup')).toHaveAttribute('src', '/builder/chocolate.webp')
      await expect(preview.locator('.ice').first()).toHaveAttribute('src', '/builder/morango.webp')
      await expect(preview.locator('.onSide')).toHaveAttribute('src', '/fruit/morango0.webp')
      await expect(preview.locator('.sprinkles')).toHaveCount(1)
      for (const id of [1, 6, 5, 6, 3]) await selection.selectOption(String(id))
      await expect(preview.locator('.assembly')).toHaveAttribute('data-recipe', 'mirtilo')
      const loaded = p.waitForResponse('**/builder/pitaya.webp')
      release()
      await (await loaded).finished()
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      )
      await expect(preview.locator('.onSide')).toHaveAttribute('src', '/fruit/mirtilo0.webp')
      await expect(preview.locator('.ice[src="/builder/mirtilo.webp"]')).toHaveCount(3)
      await expect(preview.locator('.syrup')).toHaveAttribute('src', '/builder/caramelo.webp')
      await expect(preview.locator('.sprinkles')).toHaveCount(2)
      await p.locator('.options .pill').click()
      await expect(p.locator('.item .cup .print')).toBeVisible()
      await expect(p.locator('.item .cup .ice[src="/builder/mirtilo.webp"]')).toHaveCount(3)
    })
    test('hero mantém o produto antes e durante a troca animada', async ({ page: p }) => {
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      await p.addInitScript(() => {
        sessionStorage.intro = '1'
      })
      let release
      const gate = new Promise((r) => (release = r))
      await p.route('**/scenes/manga.webp', async (route) => {
        await gate
        await route.continue()
      })
      await p.goto('/')
      await expect(p.locator('.model')).toHaveClass(/loaded/)
      await p.getByRole('button', { name: 'Próximo sabor' }).click()
      await p.waitForTimeout(360)
      await expect(p.locator('.hero')).not.toHaveClass(/changing/)
      await expect(p.locator('.model img')).toHaveAttribute('src', '/cones/morango.webp')
      await p.evaluate(() => {
        window.observations = { count: 0, missing: 0, mixed: 0, front: 0 }
        const watch = () => {
          const hero = document.querySelector('.hero')
          const model = hero.querySelector('.model')
          const next = hero.querySelector('.forming')
          const current = model.querySelector('img')
          const active = document.querySelector('.app').dataset.flavor
          const visible = (el) => parseFloat(getComputedStyle(el).opacity) > 0.5
          const stats = window.observations
          if (hero.classList.contains('changing')) {
            stats.count++
            const base = visible(model) && current.naturalWidth > 0
            const cover =
              visible(next) && next.naturalWidth > 0 && getComputedStyle(next).display !== 'none'
            if (!base && !cover) stats.missing++
            if (
              !base &&
              cover &&
              +getComputedStyle(hero.querySelector('.product')).zIndex >
                +getComputedStyle(hero.querySelector('.liquid')).zIndex
            )
              stats.front++
            if (
              !current.src.endsWith('/' + active + '.webp') ||
              !hero.querySelector('.fruit1 img').src.endsWith('/' + active + '1.webp')
            )
              stats.mixed++
          }
          if (!stats.count || hero.classList.contains('changing')) requestAnimationFrame(watch)
        }
        watch()
      })
      release()
      await expect(p.locator('.app')).toHaveAttribute('data-flavor', 'manga')
      await expect(p.locator('.hero')).not.toHaveClass(/changing/)
      const stats = await p.evaluate(() => window.observations)
      expect(stats.count).toBeGreaterThan(4)
      expect(stats.front).toBeGreaterThan(0)
      expect(stats.missing).toBe(0)
      expect(stats.mixed).toBe(0)
    })
  })
}
