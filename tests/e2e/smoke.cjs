// Browser smoke test. Needs the sample data (tests/fixtures/sample.ts) and a running server.
// BASE_URL=http://localhost:3001 node tests/e2e/smoke.cjs
const { chromium } = require('playwright')
const BASE = process.env.BASE_URL || 'http://localhost:3001'
let fails = 0
const ok = (c, m) => { console.log(c ? 'ok -' : 'FAIL -', m); if (!c) fails++ }
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))

  // Home
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  ok(await p.locator('h1').innerText() === 'Ibrahim Shehata', 'home shows the name as the main heading')
  ok(await p.locator('text=[Sample] Installed and hydrotested plant piping').count() > 0, 'featured project shows on home')
  ok(await p.locator('script[type="application/ld+json"]').count() > 0, 'structured data present')

  // Theme toggle persists
  await p.getByRole('button', { name: /switch to dark/i }).click()
  await p.reload({ waitUntil: 'networkidle' })
  ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'dark mode persists after reload')
  await p.getByRole('button', { name: /switch to light/i }).click()

  // Dropdown
  await p.getByRole('button', { name: 'Projects' }).click()
  await p.getByRole('link', { name: 'Power Generation' }).click()
  await p.waitForURL(/category=power-generation/)
  await p.waitForTimeout(500)
  ok(await p.locator('main article').count() === 1, 'category menu link filters projects to 1')
  await p.getByRole('button', { name: /^All/ }).click()
  await p.waitForTimeout(300)
  ok(await p.locator('main article').count() === 2, 'All shows both projects')
  await p.getByPlaceholder(/Search by project/).fill('gas plant')
  await p.waitForTimeout(400)
  ok((await p.locator('main article').count()) === 1 && p.url().includes('q=gas'), 'project search filters and updates the URL')

  // Project page
  await p.goto(BASE + '/projects/sample-gas-plant-piping', { waitUntil: 'networkidle' })
  ok(await p.locator('text=Main contractor').count() === 0 && await p.locator('text=My position').count() === 1, 'project facts render, empty ones hidden')
  const tiles = p.locator('section[aria-labelledby="gal"] li button')
  ok(await tiles.count() === 6, 'project gallery shows 6 approved photos (sensitive one excluded)')
  await tiles.first().click()
  await p.waitForSelector('.yarl__root')
  ok(await p.locator('.yarl__root').isVisible(), 'lightbox opens')
  await p.keyboard.press('ArrowRight')
  await p.waitForTimeout(800)
  ok((await p.locator('.yarl__counter').innerText()).includes('2'), 'arrow key moves to next photo')
  await p.keyboard.press('Escape')
  await p.waitForTimeout(500)
  ok(await p.locator('.yarl__root').count() === 0, 'Escape closes the lightbox')
  await p.getByRole('button', { name: /^Welding$/ }).click().catch(() => {})
  ok(await tiles.count() >= 1 && await tiles.count() < 6, 'activity filter narrows the gallery')
  const slider = p.locator('input[type=range]')
  await slider.fill('20')
  ok(await slider.inputValue() === '20', 'before/after slider moves')
  await p.getByRole('button', { name: /play video/i }).click()
  ok(await p.locator('iframe[src*="youtube-nocookie.com/embed/aqz-KE-bpKQ"]').count() === 1, 'video player loads only after clicking play')

  // Draft project is not public
  const r = await p.goto(BASE + '/projects/sample-draft-pipeline')
  ok(r.status() === 404, 'draft project returns 404')

  // CV download without a CV falls back
  await p.goto(BASE + '/cv/download')
  ok(p.url().includes('/cv?missing=1') && (await p.locator('text=not available yet').count()) === 1, 'Download CV explains when no CV is uploaded yet')

  // Search
  await p.goto(BASE + '/search?q=hydrotest', { waitUntil: 'networkidle' })
  ok(await p.locator('main li').count() >= 2, 'search finds the project and video for "hydrotest"')

  // Contact form: too fast is refused, valid passes
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Send message' }).click()
  await p.waitForSelector('[role=alert]')
  ok(true, 'empty/fast submission shows an error')
  await p.waitForTimeout(3200)
  await p.getByLabel('Name').fill('Test Recruiter')
  await p.getByLabel('Email').fill('recruiter@example.test')
  await p.getByLabel(/^Message/).fill('Hello, this is an automated test message.')
  await p.getByRole('button', { name: 'Send message' }).click()
  await p.waitForSelector('text=Message sent', { timeout: 15000 })
  ok(true, 'valid message is sent')

  // Mobile menu
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const mp = await m.newPage()
  await mp.goto(BASE + '/', { waitUntil: 'networkidle' })
  await mp.getByRole('button', { name: 'Open menu' }).click()
  await mp.locator('#mobile-menu').getByRole('link', { name: 'Experience' }).click()
  await mp.waitForURL(/experience/)
  await mp.waitForTimeout(1000)
  ok(await mp.locator('#mobile-menu').count() === 0, 'mobile menu navigates and closes')
  for (const path of ['/', '/projects', '/projects/sample-gas-plant-piping', '/gallery', '/certificates', '/videos', '/contact', '/cv']) {
    await mp.goto(BASE + path, { waitUntil: 'networkidle' })
    const over = await mp.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    ok(over <= 0, `no sideways scrolling on phone: ${path}`)
  }
  ok(errs.length === 0, 'no JavaScript errors' + (errs.length ? ': ' + errs.join(' | ') : ''))
  await b.close()
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED')
  process.exit(fails ? 1 : 0)
})()
