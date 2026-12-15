import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import { existsSync } from 'node:fs'
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const server = await preview({
  preview: { host: '127.0.0.1', port: 5187, strictPort: true },
})
const browser = await chromium.launch(
  existsSync(chrome) ? { executablePath: chrome } : {},
)
const errors = []
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
    })
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.setDefaultTimeout(4000)
    page.setDefaultNavigationTimeout(15000)
    await page.goto('http://127.0.0.1:5187/')
    await page.locator('#home h1').waitFor({ timeout: 15000 })
    const at = (s) => page.locator(s)
    const click = (s) => at(s).click()
    const go = async (id) => {
      if (width === 390) await click('.toggle')
      await click('nav a[href="#' + id + '"]')
      await expect
        .poll(() =>
          at('#' + id).evaluate((s) => Math.abs(s.getBoundingClientRect().top)),
        )
        .toBeLessThan(1)
      await expect(at('nav [aria-current]')).toHaveAttribute('href', '#' + id)
    }
    await go('technology')
    await click('.track-copy button')
    await at('.lookup input').fill('unknown')
    await click('.lookup .action')
    await expect(at('.lookup [role=alert]')).toContainText('not found')
    await at('.sample').last().click()
    await click('.lookup .action')
    await expect(at('.ticket')).toContainText('Delivered')
    await go('services')
    for (const button of await at(
      '.hc-offers button,.hc-extras button',
    ).all()) {
      await button.click()
      await expect(at('.hc-modal')).toBeVisible()
      await page.keyboard.press('Escape')
    }
    await go('solutions')
    await click('#solutions .hc-pill')
    await at('[name=to]').selectOption('0')
    await click('.hc-estimate button')
    await expect(at('.hc-estimate [role=status]')).toContainText(
      'different cities',
    )
    await at('[name=to]').selectOption('1')
    await click('.hc-estimate button')
    await click('.hc-estimate a')
    await expect(at('textarea')).toHaveValue(/6500 kg/)
    await expect(at('nav [aria-current]')).toHaveAttribute('href', '#contact')
    await go('careers')
    await at('.hc-jobs button').first().click()
    await click('dialog a')
    await expect(at('[name=topic]')).toHaveValue('Careers')
    await expect(at('textarea')).toHaveValue(/Freight Coordinator/)
    await expect(at('nav [aria-current]')).toHaveAttribute('href', '#contact')
    await page.waitForTimeout(500)
    await click('.hc-message button')
    await expect(at('.hc-message input:invalid')).toHaveCount(2)
    await at('[name=name]').fill('Marina Lee')
    await at('[name=email]').fill('marina@example.org')
    await click('.hc-message button')
    await expect(at('.hc-message')).toContainText('Demo complete')
    await click('.hc-message button')
    await expect(at('textarea')).toHaveValue('')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await click('.brand')
    await expect(at('#home h1')).toBeInViewport()
    await page.evaluate(() => scrollBy(0, innerHeight / 2))
    await expect(at('.flight-clouds')).toHaveCount(6)
    await expect(at('.flight-clouds img').first()).toHaveCSS(
      'transform',
      'none',
    )
    await page.close()
    console.log(width, 'passed')
  }
  expect(errors).toEqual([])
} catch (error) {
  console.error(errors)
  throw error
} finally {
  await browser.close()
  await server.close()
}
