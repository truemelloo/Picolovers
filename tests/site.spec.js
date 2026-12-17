import { test, expect } from '@playwright/test'
import { flavors } from '../src/config/data.js'
const btn = (page, name) => page.getByRole('button', { name, exact: true })
const flavor = (p, name) => expect(p.locator('.app')).toHaveAttribute('data-flavor', name)
const start = async (p) => {
  await p.goto('/')
  await p.locator('#inicio').waitFor()
  await p.evaluate(() => document.fonts.ready)
}
test('10 temas, imagens, teclado, estado persistente e seletor externo', async ({ page: p }) => {
  await start(p)
  await expect(p.locator('.intro')).toHaveCount(0)
  for (const f of flavors) {
    await flavor(p, f.id)
    await expect(p.locator('h1')).toHaveText(f.name.toUpperCase())
    await expect
      .poll(() => p.locator('.model img').evaluate((el) => el.naturalWidth))
      .toBeGreaterThan(350)
    await expect(p.locator('.hero .fruit1 img')).toHaveAttribute('src', f.fruit + '1.webp')
    await expect(p.locator('.hero .waves')).toHaveAttribute('style', new RegExp(f.scene))
    await p.keyboard.press('ArrowRight')
  }
  await flavor(p, 'morango')
  await p.keyboard.press('ArrowLeft')
  await flavor(p, 'framboesa')
  await p.reload()
  await flavor(p, 'framboesa')
  await p.locator('.scroll').click()
  await btn(p, 'Trocar tema de sabor').click()
  await p.locator('.choices button').nth(3).click()
  await flavor(p, 'mirtilo')
  await expect(p.locator('footer')).toHaveCSS('background-color', 'rgb(44, 23, 90)')
  await expect(p.locator('header')).toHaveClass('stuck')
})
test('arraste, compra direta, quantidades, remoção e destaque', async ({ page: p }) => {
  await start(p)
  await p.locator('.scroll').click()
  await btn(p, 'Avançar no catálogo').click()
  await expect(p.locator('[data-pos="0"] h3')).toHaveText('Manga')
  const r = await p.locator('.rail').boundingBox()
  await p.mouse.move(520, r.y + 100)
  await p.mouse.down()
  await p.mouse.move(350, r.y + 102, { steps: 8 })
  await p.mouse.up()
  await expect(p.locator('[data-pos="0"] h3')).toHaveText('Maracujá')
  await btn(p, 'Adicionar Maracujá ao pedido').click()
  await flavor(p, 'morango')
  await btn(p, 'Aumentar quantidade de Maracujá').click()
  await expect(p.locator('.summary')).toContainText('32,00')
  await btn(p, 'Diminuir quantidade de Maracujá').click()
  await expect(p.locator('.summary')).toContainText('16,00')
  await btn(p, 'Remover Maracujá').click()
  await expect(p.locator('.empty')).toBeVisible()
  await p.keyboard.press('Escape')
  await p.locator('[data-pos="0"] .text-link').click()
  await flavor(p, 'maracuja')
  await expect.poll(() => p.evaluate(() => scrollY)).toBe(0)
})
test('pedido personalizado, preço, persistência, WhatsApp em demonstração e limpeza', async ({
  page: p,
}) => {
  await start(p)
  await p.locator('.copy button').click()
  await p.locator('select').selectOption('3')
  for (const name of [
    'Aumentar bolas',
    'Copo',
    'Chocolate',
    'Granulado',
    'Castanha',
    'Aumentar unidades',
  ])
    await btn(p, name).click()
  await expect(p.locator('.studio .ball')).toHaveCount(3)
  await expect(p.locator('.studio .sprinkles')).toHaveCount(2)
  await expect(p.locator('.studio .syrup')).toHaveAttribute('src', '/builder/chocolate.webp')
  await expect(p.locator('.options .pill')).toContainText('54,00')
  await p.locator('.options .pill').click()
  await flavor(p, 'morango')
  await expect(p.locator('.summary')).toContainText('54,00')
  await p.reload()
  await p.locator('.bag').click()
  await btn(p, 'Finalizar pelo WhatsApp').click()
  const msg = await p.locator('textarea').inputValue()
  for (const s of [
    '2 × Mirtilo',
    '27,00',
    'Copo',
    '3 bolas',
    'chocolate',
    'Granulado',
    'Castanha',
    '54,00',
  ])
    expect(msg).toContain(s)
  await expect(p.locator('dialog a[href*="wa.me"]')).toHaveCount(0)
  await btn(p, 'Copiar mensagem').click()
  await expect(btn(p, 'Mensagem copiada')).toBeVisible()
  await btn(p, 'Editar pedido').click()
  await btn(p, 'Limpar carrinho').click()
  await btn(p, 'Sim, limpar pedido').click()
  await p.reload()
  await p.locator('.bag').click()
  await expect(p.locator('.empty')).toBeVisible()
})
test('responsividade e foco do pedido em dezesseis tamanhos', async ({ page: p }) => {
  await start(p)
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [430, 932],
    [600, 900],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1152, 740],
    [1440, 900],
    [2560, 1440],
    [568, 320],
    [667, 375],
    [844, 390],
    [932, 430],
  ]) {
    await p.setViewportSize({ width, height })
    const issues = await p.evaluate(() => {
      let results = []
      if (document.body.scrollWidth > innerWidth) results.push('overflow')
      for (const el of document.querySelectorAll(
        'header a,header button, .chef, .hero button,.copy,.scroll,.herofoot,.options, .section-head,footer a, .editorial, .options .pill',
      )) {
        const r = el.getBoundingClientRect()
        if (!r.width) continue
        if (r.left < -2 || r.right > innerWidth + 2) results.push(el.className + ' lateral')
        if (el.closest('.hero') && r.bottom > innerHeight + 1)
          results.push(el.className + ' altura')
      }
      const b = (s) => document.querySelector(s).getBoundingClientRect()
      if (b('.copy').bottom > b('.scroll').top && b('.copy').right > b('.scroll').left)
        results.push('copy')
      return results
    })
    expect.soft(issues, width + 'px').toEqual([])
  }
})
test('mobile com gesto, menu e montagem', async ({ browser }) => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await start(p)
  const c = await p.context().newCDPSession(p)
  await c.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 290, y: 360 }],
  })
  for (let x = 265; x >= 80; x -= 20) {
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 360 }] })
    await p.waitForTimeout(20)
  }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await flavor(p, 'manga')
  await c.detach()
  await p.locator('.hamburger').tap()
  await p.locator('dialog a[href="#montar"]').tap()
  await expect(p.locator('select')).toBeInViewport()
  await btn(p, 'Copo').tap()
  await btn(p, 'Caramelo').tap()
  await p.locator('.options .pill').tap()
  await expect(p.locator('dialog .item')).toContainText('Calda de caramelo')
  await p.close()
})
test('introdução uma vez, luz, transição, bloqueio, scrubbing e saída', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await start(p)
  await expect(p.locator('.intro')).toHaveCount(0, { timeout: 4000 })
  expect(await p.evaluate(() => sessionStorage.intro)).toBe('1')
  await p.reload()
  await expect(p.locator('.intro')).toHaveCount(0)
  await expect(p.locator('.model')).toHaveClass(/loaded/)
  await p.mouse.move(120, 260)
  await expect
    .poll(() => p.locator('.hero').evaluate((el) => Number(el.style.getPropertyValue('--mx'))))
    .toBeLessThan(-0.2)
  await btn(p, 'Próximo sabor').click()
  await p.keyboard.press('ArrowLeft')
  await expect(p.locator('.hero')).toHaveClass(/changing/)
  await flavor(p, 'manga')
  await expect(p.locator('.hero')).not.toHaveClass(/changing/)
  await p.mouse.move(600, 300)
  await p.mouse.wheel(0, 280)
  await expect
    .poll(() => p.locator('.hero').evaluate((el) => Number(el.style.getPropertyValue('--melt'))))
    .toBeGreaterThan(0.2)
  await flavor(p, 'maracuja')
  await expect(p.locator('.hero')).not.toHaveClass(/changing/)
  await p.mouse.wheel(0, 500)
  await expect.poll(() => p.evaluate(() => scrollY)).toBeGreaterThan(300)
})
test('sem WebGL mantém produto e navegação', async ({ page: p }) => {
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (k, ...args) {
      return k === 'webgl' ? null : get.call(this, k, ...args)
    }
  })
  await start(p)
  await expect(p.locator('.model img')).toBeVisible()
  await btn(p, 'Próximo sabor').click()
  await flavor(p, 'manga')
  await expect(p.locator('.model img')).toBeVisible()
})
test('seletor do início, CTA, copo e remoção de opções', async ({ page: p }) => {
  await start(p)
  await btn(p, 'Selecionar sabor').click()
  await p.locator('.choices button').nth(8).click()
  await flavor(p, 'melancia')
  await p.locator('.copy button').click()
  await expect(p.locator('.options select')).toHaveValue('8')
  await btn(p, 'Diminuir bolas').click()
  await btn(p, 'Copo').click()
  await btn(p, 'Morango').click()
  await btn(p, 'Coco ralado').click()
  await expect(p.locator('.studio .ball')).toHaveCount(1)
  await expect(p.locator('.options .pill')).toContainText('14,50')
  await btn(p, 'Sem calda').click()
  await btn(p, 'Coco ralado').click()
  await expect(p.locator('.options .pill')).toContainText('11,00')
  await p.locator('.options .pill').click()
  await expect(p.locator('.item')).toContainText('Copo · 1 bola · Sem calda')
})
test('carrinho com diferentes receitas e itens repetidos', async ({ page: p }) => {
  await start(p)
  await p.locator('header a[href="#sabores"]').click()
  for (const name of ['Manga', 'Morango', 'Manga']) {
    await btn(p, 'Adicionar ' + name + ' ao pedido').click()
    await btn(p, 'Continuar escolhendo').click()
  }
  await p.locator('.bag').click()
  await expect(p.locator('.item')).toHaveCount(2)
  await expect(p.locator('.summary')).toContainText('46,00')
  await btn(p, 'Finalizar pelo WhatsApp').click()
  await expect(p.locator('textarea')).toHaveValue(/2 × Manga[\s\S]*1 × Morango[\s\S]*46,00/)
})
