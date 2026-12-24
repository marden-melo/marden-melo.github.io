const tabs = [...document.querySelectorAll('[role=tab]')]
const panels = [...document.querySelectorAll('[role=tabpanel]')]
const labels = new Map([...document.querySelectorAll('.stage [data-room]')].map((b) => [b.dataset.room, b]))
const card = document.querySelector('.card')
const stage = document.querySelector('.stage')
let scene

function select(id) {
  for (const tab of tabs) {
    const on = tab.dataset.tool === id
    tab.setAttribute('aria-selected', on)
    tab.tabIndex = on ? 0 : -1
  }
  for (const panel of panels) panel.hidden = panel.id !== id
  for (const [room, label] of labels) label.setAttribute('aria-pressed', room === id)
  const tab = tabs.find((t) => t.dataset.tool === id)
  card.querySelector('.card-name').textContent = id
  card.querySelector('.card-question').textContent = tab.dataset.question
  card.querySelector('a').href = `#${id}`
  scene?.select(id)
}

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    select(tab.dataset.tool)
    if (matchMedia('(max-width: 900px)').matches) document.getElementById(tab.dataset.tool).scrollIntoView({ block: 'start' })
  })
}
document.querySelector('[role=tablist]').addEventListener('keydown', (event) => {
  const now = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')
  const next = { ArrowDown: now + 1, ArrowRight: now + 1, ArrowUp: now - 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[event.key]
  if (next === undefined) return
  event.preventDefault()
  const tab = tabs[(next + tabs.length) % tabs.length]
  select(tab.dataset.tool)
  tab.focus()
})
for (const [room, label] of labels) label.addEventListener('click', () => select(room))
for (const button of card.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => {
    const now = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')
    select(tabs[(now + Number(button.dataset.step) + tabs.length) % tabs.length].dataset.tool)
  })
}
const fromAddress = () => tabs.some((t) => t.dataset.tool === location.hash.slice(1)) && select(location.hash.slice(1))
addEventListener('hashchange', () => {
  if (fromAddress()) return
  document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
select(tabs[0].dataset.tool)
fromAddress()
document.documentElement.classList.add('ready')

for (const button of document.querySelectorAll('.command button')) {
  if (!navigator.clipboard) break
  button.hidden = false
  const text = button.textContent
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(button.previousElementSibling.textContent)
    button.textContent = button.dataset.done
    setTimeout(() => (button.textContent = text), 1600)
  })
}

const themes = [...document.querySelectorAll('[data-light]')]
for (const button of themes) {
  button.addEventListener('click', () => {
    for (const other of themes) other.setAttribute('aria-pressed', other === button)
    stage.dataset.scene = button.dataset.light
    scene?.theme(button.dataset.light)
  })
}

const menu = document.querySelector('.menu')
for (const link of menu.querySelectorAll('a')) link.addEventListener('click', () => (menu.open = false))

// The scene replaces the picture when the page is idle and the browser can draw it.
async function start() {
  try {
    await Promise.all(['500 40px Unbounded', '600 40px Onest', '700 40px "JetBrains Mono"'].map((font) => document.fonts.load(font)))
    const { createScene } = await import('./scene.js')
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    stage.querySelector('.view').append(canvas)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    scene = await createScene(canvas, { still, onSelect: select })
    scene.label(labels)
    scene.theme(stage.dataset.scene)
    scene.select(tabs.find((t) => t.getAttribute('aria-selected') === 'true').dataset.tool)
    await scene.prepare()
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('live')))
    let seen = true
    const update = () => scene.play(seen && !document.hidden)
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      update()
    }).observe(stage)
    document.addEventListener('visibilitychange', update)
  } catch {
    stage.classList.add('still')
    stage.querySelector('canvas')?.remove()
    scene = undefined
  }
}
if (document.readyState === 'complete') start()
else addEventListener('load', start, { once: true })
