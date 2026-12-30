// Viewport verification via Chrome DevTools Protocol (no external deps).
// Usage: node scripts/viewport-check.mjs <baseUrl> <outDir>
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const BASE = process.argv[2] ?? 'http://localhost:3100'
const OUT = process.argv[3] ?? join(tmpdir(), 'viewport-shots')
mkdirSync(OUT, { recursive: true })

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 9333
const VIEWPORTS = [
  { name: '320', width: 320, height: 720 },
  { name: '375', width: 375, height: 720 },
  { name: '390', width: 390, height: 800 },
  { name: '430', width: 430, height: 800 },
  { name: 'desktop', width: 1280, height: 900 },
]
const SLUGS = [
  'jharokha-emerald', 'thoranam-kanchi', 'olive-grove', 'toran-griha-pravesh', 'noir-laurel',
  'genda-phool-mehndi', 'jharokha-reveal', 'midnight-deco', 'skyward-first-birthday', 'kalash-blessings',
  'udaipur-palace', 'kanchi-silk', 'garden-vows', 'sangeet-nights', 'midnight-soiree',
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`)
      if (res.ok) return (await res.json()).webSocketDebuggerUrl
    } catch {}
    await sleep(250)
  }
  throw new Error('Chrome DevTools endpoint did not come up')
}

const results = []
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(tmpdir(), 'cdp-viewport-profile')}`,
  '--no-first-run', '--disable-gpu', 'about:blank',
], { stdio: 'ignore' })

try {
  const ws = new WebSocket(await getWsUrl())
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })

  let msgId = 0
  const pending = new Map()
  const events = []
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
    else if (msg.method) events.push(msg.method)
  }
  const send = (method, params = {}, sessionId) => new Promise((resolve) => {
    const id = ++msgId
    pending.set(id, resolve)
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
  })

  // Create a fresh tab target for isolation.
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' })
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true })
  await send('Page.enable', {}, sessionId)
  await send('Runtime.enable', {}, sessionId)

  async function evalJs(expression) {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId)
    return r.result?.result?.value
  }
  async function nav(url) {
    events.length = 0
    await send('Page.navigate', { url }, sessionId)
    for (let i = 0; i < 80; i++) {
      await sleep(150)
      if (events.includes('Page.loadEventFired')) break
      const ready = await evalJs('document.readyState')
      if (ready === 'complete') break
    }
    await sleep(700) // let client components hydrate
  }
  async function shot(name) {
    const r = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
    if (r.result?.data) writeFileSync(join(OUT, `${name}.png`), Buffer.from(r.result.data, 'base64'))
  }

  const METRICS = `(() => {
    const de = document.documentElement
    const vw = de.clientWidth
    const offenders = []
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
        const cls = String(el.className?.baseVal ?? el.className ?? '').slice(0, 50)
        offenders.push(el.tagName + '.' + cls + ' right=' + Math.round(r.right))
      }
    })
    // clipped text: element hides overflow and content is wider
    let clipped = 0
    document.querySelectorAll('p,span,h1,h2,h3,li,button,a').forEach((el) => {
      const cs = getComputedStyle(el)
      if ((cs.overflow === 'hidden' || cs.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 2) clipped++
    })
    return {
      vw, scrollW: de.scrollWidth, hOverflow: de.scrollWidth > vw + 1,
      offenderCount: offenders.length, offenders: offenders.slice(0, 6), clippedText: clipped,
      cardPages: document.querySelectorAll('[aria-label="Card pages"] button').length,
      hasAnimatedStage: !!document.querySelector('#website-preview, [class*="aspect-"]'),
      websiteSections: document.querySelectorAll('nav[aria-label="Sample website sections"] button').length,
      placeholders: [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /preview only/i.test(e.textContent ?? '')).length,
    }
  })()`

  for (const vp of VIEWPORTS) {
    await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 500 }, sessionId)
    for (const slug of SLUGS) {
      const url = `${BASE}/templates/${slug}`
      await nav(url)
      const m = await evalJs(METRICS)
      const name = `${slug}-${vp.name}`
      await shot(name)
      results.push({ slug, viewport: vp.name, ...m })
      console.log(`${vp.name} ${slug}: overflow=${m.hOverflow} offenders=${m.offenderCount} clipped=${m.clippedText} cardPages=${m.cardPages} siteSections=${m.websiteSections}`)
    }
  }
  writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 2))
  console.log(`DONE — ${results.length} captures in ${OUT}`)
} finally {
  chrome.kill()
}
