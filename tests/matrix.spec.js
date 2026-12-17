import { test, expect } from '@playwright/test'
import { flavors } from '../src/config/data.js'

test.describe.configure({ mode: 'parallel' })
for (const [width, height] of [
  [1440, 950],
  [390, 844],
]) {
  test('1.920 receitas visuais em ' + width + ' × ' + height, async ({ browser }) => {
    test.setTimeout(360000)
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    await page.locator('.copy button').click()
    await page.locator('.studio[aria-busy="false"]').waitFor()
    const count = await page.evaluate(async (flavors) => {
      const studio = document.querySelector('.studio')
      const options = document.querySelector('.options')
      const [vessels, sauces, extras] = [...options.querySelectorAll('.chips')].map((group) => [
        ...group.querySelectorAll('button'),
      ])
      const select = options.querySelector('select')
      const step = async (label) => {
        options.querySelector('[aria-label="' + label + '"]').click()
        await Promise.resolve()
      }
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
      const result = new Set()
      const saucesFiles = ['', 'chocolate', 'morango-calda', 'caramelo']
      for (let cup = 0; cup < 2; cup++) {
        vessels[cup].click()
        await Promise.resolve()
        for (const balls of [1, 2, 3]) {
          for (
            let n = Number(options.querySelector('.stepper b').textContent);
            n !== balls;
            n += Math.sign(balls - n)
          )
            await step(n > balls ? 'Diminuir bolas' : 'Aumentar bolas')
          for (let sauce = 0; sauce < 4; sauce++) {
            sauces[sauce].click()
            await Promise.resolve()
            for (let mask = 0; mask < 8; mask++) {
              const chosen = extras.map((_, k) => !!(mask & (1 << k)))
              for (const [k, button] of extras.entries()) {
                if ((button.getAttribute('aria-pressed') === 'true') !== chosen[k]) {
                  button.click()
                  await Promise.resolve()
                }
              }
              for (const f of flavors) {
                select.value = String(f.index)
                select.dispatchEvent(new Event('change', { bubbles: true }))
                // The browser must be able to lay out each actual selection.
                await frame()
                for (let i = 0; i < 240 && studio.ariaBusy === 'true'; i++) await frame()
                const assembly = studio.querySelector('.assembly')
                const key = [f.id, cup, balls, sauce, mask].join('/')
                function check(ok, label) {
                  if (!ok) throw new Error(key + ' · ' + label)
                }
                check(
                  assembly.dataset.recipe === f.id &&
                    assembly.classList.contains(cup ? 'cup' : 'cone'),
                  'receita',
                )
                check(studio.querySelector('.onSide').src.endsWith(f.fruit + '0.webp'), 'fruta')
                check(
                  assembly
                    .querySelector('.vessel')
                    .src.endsWith(cup ? '/copo-azul.webp' : '/casquinha.webp'),
                  'recipiente',
                )
                if (cup)
                  check(
                    assembly.querySelector('.print').src.endsWith('/brand/picolovers.png') &&
                      assembly.querySelector('.lip').src === assembly.querySelector('.vessel').src,
                    'embalagem',
                  )
                const scoops = assembly.querySelectorAll('.ball')
                check(scoops.length === balls, 'bolas')
                if (!cup) {
                  const rim = assembly.querySelector('.vessel').getBoundingClientRect()
                  const stack = [...scoops].map((node) => node.getBoundingClientRect())
                  check(
                    stack[0].bottom > rim.top + rim.width * 0.22 &&
                      stack[0].bottom < rim.top + rim.width * 0.72,
                    'encaixe do cone',
                  )
                  check(
                    stack.at(-1).top > studio.getBoundingClientRect().top - 4,
                    'limite superior',
                  )
                  for (let i = 1; i < stack.length; i++) {
                    const overlap = (stack[i].bottom - stack[i - 1].top) / stack[i].height
                    check(overlap > 0.18 && overlap < 0.55, 'empilhamento vertical')
                  }
                  check(assembly.textContent.trim() === '', 'texto residual')
                }
                for (const [i, ball] of scoops.entries()) {
                  const top = i === balls - 1 || (cup === 1 && balls === 2)
                  check(
                    ball.querySelector('.ice').src.endsWith('/builder/' + f.id + '.webp'),
                    'sabor',
                  )
                  const syrup = ball.querySelector('.syrup')
                  check(
                    top && sauce ? syrup?.src.endsWith('/' + saucesFiles[sauce] + '.webp') : !syrup,
                    'calda',
                  )
                  chosen.forEach((active, k) =>
                    check(
                      !!ball.querySelector('.topping' + k + ' i') === (top && active),
                      'complemento ' + k,
                    ),
                  )
                }
                for (const image of studio.querySelectorAll('img')) {
                  const rect = image.getBoundingClientRect()
                  check(
                    image.complete &&
                      image.naturalWidth > 0 &&
                      rect.width > 5 &&
                      rect.height > 5 &&
                      image.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
                    'imagem ' + image.src,
                  )
                }
                const price =
                  f.price +
                  (balls - 2) * 400 +
                  (sauce ? 200 : 0) +
                  chosen.filter(Boolean).length * 150
                check(
                  Number(options.querySelector('.pill').textContent.replace(/\D/g, '')) === price,
                  'preço',
                )
                result.add(key)
              }
            }
          }
        }
      }
      return result.size
    }, flavors)
    expect(count).toBe(1920)
    expect(errors).toEqual([])
    await page.close()
  })
}
