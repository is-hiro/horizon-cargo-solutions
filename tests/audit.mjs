import { chromium } from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch(
  existsSync(chrome) ? { executablePath: chrome } : {},
)
const server = await (
  await import('vite')
).preview({ preview: { port: 5186, host: '127.0.0.1', strictPort: true } })
const errors = []
const page = await browser.newPage()
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
await page.goto(process.env.URL || 'http://127.0.0.1:5186')
await page.waitForSelector('.hero', { timeout: 15000 })
await page.evaluate(() => document.fonts.ready)
await page.locator('.cloud-intro[data-ready]').waitFor({ state: 'attached' })
await page.locator('.cloud-intro').waitFor({ state: 'hidden' })
await page.locator('.lift.loaded').waitFor()
const descent = await page.locator('.lift').evaluate((el) => {
  const entry = el
    .getAnimations()
    .find((animation) => animation.animationName === 'lower-container')
  if (!entry) throw Error('Container entry missing')
  entry.pause()
  const duration = Number(entry.effect.getTiming().duration)
  const positions = [0, 0.35, 0.69, 1].map((fraction) => {
    entry.currentTime = duration * fraction
    return el.getBoundingClientRect().bottom
  })
  el.getAnimations().forEach((animation) => animation.finish())
  return positions
})
assert.ok(
  descent[0] < 0 &&
    descent[1] > 0 &&
    descent[1] < descent[3] &&
    descent[2] > descent[3],
)
async function waitForClouds() {
  await page.evaluate(async () => {
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )
    await Promise.all(
      [...document.querySelectorAll('.flight-clouds')].flatMap((bank) =>
        bank
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished.catch(() => {})),
      ),
    )
  })
}
const sections = page.locator('main>section')
assert.equal(await sections.count(), 7)
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [768, 1024],
  [1280, 720],
  [1920, 1080],
]) {
  await page.setViewportSize({ width, height })
  const shots = []
  for (const section of await sections.all()) {
    await section.evaluate((s) => s.scrollIntoView({ behavior: 'instant' }))
    await waitForClouds()
    const id = await section.getAttribute('id')
    const box = await section.boundingBox()
    if (box.height > height + 1) console.log(width, id, box.height)
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    )
    const data = await page.screenshot({
      path: 'artifacts/' + width + '-' + id + '.jpg',
      quality: 92,
      type: 'jpeg',
    })
    shots.push({
      input: await sharp(data).resize(360).toBuffer(),
      left: (shots.length % 3) * 360,
      top: Math.floor(shots.length / 3) * Math.round((height * 360) / width),
    })
  }
  await sharp({
    create: {
      width: 1080,
      height: 3 * Math.round((height * 360) / width),
      channels: 3,
      background: '#eee',
    },
  })
    .composite(shots)
    .jpeg()
    .toFile('artifacts/' + width + '.jpg')
}
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  await page.setViewportSize({ width, height })
  const banks = page.locator('main > .flight-clouds')
  assert.equal(await banks.count(), 6)
  for (const bank of await banks.all()) {
    const valid = await bank.evaluate((el) => {
      const rect = el.getBoundingClientRect()
      return (
        rect.height >= innerHeight &&
        rect.height < innerHeight * 1.25 &&
        Math.abs(
          el.previousElementSibling.getBoundingClientRect().bottom - rect.top,
        ) < 1 &&
        Math.abs(
          el.nextElementSibling.getBoundingClientRect().top - rect.bottom,
        ) < 1
      )
    })
    assert.ok(valid, 'Clouds must occupy their own space between sections')
  }
  for (const [index, bank] of (await banks.all()).entries()) {
    await bank.evaluate((el) => {
      const top = scrollY + el.getBoundingClientRect().bottom - 300
      scrollTo({ top, behavior: 'instant' })
    })
    await waitForClouds()
    const strip = await page.screenshot({
      clip: { x: 0, y: 220, width, height: 160 },
      path: 'artifacts/' + width + '-join-' + index + '.png',
    })
    const pixels = await sharp(strip).removeAlpha().raw().toBuffer()
    const stride = width * 3
    let change = 0
    for (let i = 80 * stride; i < 81 * stride; i++) {
      change += Math.abs(pixels[i] - pixels[i - stride])
    }
    assert.ok(change / stride < 7, 'Visible sky seam at section ' + index)
  }
  const first = banks.first()
  await first.evaluate((el) =>
    el.scrollIntoView({ block: 'center', behavior: 'instant' }),
  )
  await waitForClouds()
  const capture = () =>
    first.evaluate((el) => [
      el.getBoundingClientRect().top,
      getComputedStyle(el.firstElementChild).opacity,
      ...Array.from(
        el.querySelectorAll('img'),
        (img) => getComputedStyle(img).transform,
      ),
    ])
  const pose = await capture()
  assert.equal(pose[1], '1')
  await page.waitForTimeout(1200)
  assert.deepEqual(
    await capture(),
    pose,
    'Clouds must persist when scrolling stops',
  )
  await page.screenshot({
    path: 'artifacts/' + width + '-divider.jpg',
    quality: 92,
    type: 'jpeg',
  })
  await page.evaluate(() => scrollBy({ top: 100, behavior: 'instant' }))
  await waitForClouds()
  const exitPose = await capture()
  assert.ok(Number(exitPose[1]) < Number(pose[1]))
  assert.notDeepEqual(exitPose.slice(2), pose.slice(2))
  await page.evaluate(() => scrollBy({ top: -100, behavior: 'instant' }))
  await waitForClouds()
  assert.deepEqual(await capture(), pose)
}
await browser.close()
await server.close()
assert.deepEqual(errors, [])
