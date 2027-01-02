import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

function luminance(hex) {
  const clean = hex.trim().replace('#', '').slice(0, 6)
  const [r, g, b] = [0, 2, 4].map(i => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(a, b) {
  const l1 = luminance(a)
  const l2 = luminance(b)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

function token(css, name) {
  const m = css.match(new RegExp(name + '\\s*:\\s*(#[0-9a-fA-F]{6})'))
  assert.ok(m, `Missing token ${name}`)
  return m[1]
}

test('shelf template and built index expose visible filter labels, shortcut opt-out, and matching catalog hashes', () => {
  const tpl = readFileSync('web/shelf.html', 'utf8')
  const index = readFileSync('index.html', 'utf8')
  for (const [name, html] of [['web/shelf.html', tpl], ['index.html', index]]) {
    for (const id of ['q', 'material', 'anchor', 'size']) {
      assert.match(html, new RegExp(`<label\\s+for="${id}">[^<]+</label>`), `${name} missing visible label for #${id}`)
    }
    assert.match(html, /<input[^>]+type="checkbox"[^>]+id="slash-shortcut"/, `${name} missing slash shortcut opt-out`)
  }
  const hashes = JSON.parse(readFileSync('site/catalog-files.json', 'utf8'))
  for (const rel of ['index.html', 'web/shelf.js', 'web/style.css']) {
    const actual = createHash('sha256').update(readFileSync(rel)).digest('hex')
    assert.equal(actual, hashes[rel], `Stale catalog hash for ${rel}`)
  }
})

test('control border tokens meet WCAG 2.2 SC 1.4.11 (>= 3.0:1) and mobile back button does not float over artwork', () => {
  const webCss = readFileSync('web/style.css', 'utf8')
  const webRule = token(webCss, '--rule')
  for (const bg of ['#101716', '#121b1a', '#141d1c', '#17201f']) {
    assert.ok(contrastRatio(webRule, bg) >= 3, `web --rule ${webRule} vs ${bg} < 3:1`)
  }
  const tryBorder = webCss.match(/\.try button\{[^}]*border-bottom:\s*1px solid\s*(#[0-9a-fA-F]{6})/)
  assert.ok(tryBorder, 'Missing .try button border-bottom color')
  assert.ok(contrastRatio(tryBorder[1], '#17201f') >= 3, '.try button border < 3:1 on --deck')
  assert.match(webCss, /#bar \.on\{[^}]*border-color:\s*var\(--ember\)/)
  assert.match(webCss, /#back\{display:block;position:sticky;/)

  const showcaseCss = readFileSync('site/src/styles/showcase.css', 'utf8')
  const siteRule = token(showcaseCss, '--rule')
  for (const bg of ['#0b171a', '#102125', '#112125', '#142328']) {
    assert.ok(contrastRatio(siteRule, bg) >= 3, `showcase --rule ${siteRule} vs ${bg} < 3:1`)
  }
  assert.match(showcaseCss, /\.choice\{[^}]*border:\s*1px solid var\(--rule\)/)
  assert.match(showcaseCss, /\.viewer\{[^}]*border:\s*1px solid var\(--rule\)/)

  const slCss = readFileSync('site/src/styles/starlight-custom.css', 'utf8')
  const [darkBlock, lightBlock] = slCss.split(":root[data-theme='light']")
  assert.ok(darkBlock && lightBlock, 'Missing Starlight dark/light theme blocks')
  for (const [label, block, bgs] of [
    ['dark', darkBlock, ['#09090b', '#18181b', '#27272a', '#111114']],
    ['light', lightBlock, ['#ffffff', '#f4f4f5', '#e4e4e7']],
  ]) {
    for (const name of ['--sl-color-hairline-light', '--sl-color-hairline', '--ec-brdCol']) {
      const value = token(block, name)
      for (const bg of bgs) {
        assert.ok(contrastRatio(value, bg) >= 3, `starlight ${label} ${name} ${value} vs ${bg} < 3:1`)
      }
    }
  }
  assert.match(slCss, /site-search button\[data-open-modal\][\s\S]*border-color:\s*var\(--sl-color-hairline\)/)
})

function createShelfEnv(records) {
  const voidTags = new Set(['img', 'input', 'br', 'hr', 'meta', 'link'])
  const storage = new Map()
  const listeners = new Map()
  const mqListeners = []
  let isMobile = false
  let documentRef

  const toCamel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())

  class Element {
    constructor(tagName, id = '') {
      this.tagName = tagName.toUpperCase()
      this.attrs = {}
      this.dataset = {}
      this.children = []
      this.parentElement = null
      this.textContent = ''
      this.value = ''
      this.checked = false
      this.disabled = false
      this.hidden = false
      this.open = false
      this.inert = false
      this.scrollTop = 0
      this.style = {}
      this.options = []
      this.isContentEditable = false
      this._id = ''
      if (id) this.id = id
      const self = this
      this.classList = {
        _list() { return (self.attrs.class || '').split(/\s+/).filter(Boolean) },
        _write(list) { self.attrs.class = [...new Set(list)].join(' ') },
        add(...names) { this._write([...this._list(), ...names]) },
        remove(...names) { this._write(this._list().filter(n => !names.includes(n))) },
        contains(name) { return this._list().includes(name) },
        toggle(name, force) {
          const has = this.contains(name)
          const next = force === undefined ? !has : Boolean(force)
          if (next) this.add(name)
          else this.remove(name)
          return next
        },
      }
    }
    get id() { return this.attrs.id || '' }
    set id(v) { this.attrs.id = String(v); this._id = String(v) }
    get className() { return this.attrs.class || '' }
    set className(v) { this.attrs.class = String(v) }
    get firstChild() { return this.children[0] || null }
    get firstElementChild() { return this.children[0] || null }
    get lastElementChild() { return this.children.at(-1) || null }
    get innerHTML() { return this._rawHtml || '' }
    set innerHTML(html) {
      this._rawHtml = String(html)
      this.children = []
      const stack = [this]
      const re = /<\/?([a-zA-Z0-9-]+)([^>]*)>/g
      let m
      while ((m = re.exec(this._rawHtml))) {
        const raw = m[0]
        const tag = m[1].toLowerCase()
        if (raw.startsWith('</')) {
          if (stack.length > 1) stack.pop()
          continue
        }
        const el = new Element(tag)
        const attrRe = /([a-zA-Z0-9:-]+)(?:="([^"]*)"|='([^']*)'|=([^\s>]+))?/g
        let am
        while ((am = attrRe.exec(m[2]))) {
          const k = am[1]
          const v = am[2] ?? am[3] ?? am[4] ?? ''
          el.setAttribute(k, v)
        }
        stack.at(-1).append(el)
        if (!voidTags.has(tag) && !raw.endsWith('/>')) stack.push(el)
      }
    }
    setAttribute(k, v) {
      const val = String(v)
      this.attrs[k] = val
      if (k === 'open') this.open = true
      if (k === 'disabled') this.disabled = true
      if (k === 'hidden') this.hidden = true
      if (k.startsWith('data-')) this.dataset[toCamel(k.slice(5))] = val
    }
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null
    }
    removeAttribute(k) {
      delete this.attrs[k]
      if (k === 'open') this.open = false
      if (k === 'disabled') this.disabled = false
      if (k === 'hidden') this.hidden = false
      if (k.startsWith('data-')) delete this.dataset[toCamel(k.slice(5))]
    }
    append(...nodes) {
      for (const n of nodes) {
        if (!n) continue
        n.parentElement = this
        this.children.push(n)
      }
    }
    replaceChildren(...nodes) {
      this.children = []
      this.append(...nodes)
    }
    add(opt) { this.options.push(opt) }
    focus() { documentRef.activeElement = this }
    matches(sel) {
      return sel.split(',').some(part => {
        const s = part.trim()
        if (!s) return false
        if (s.includes(' ')) {
          const parts = s.split(/\s+/)
          const last = parts.pop()
          if (!this.matches(last)) return false
          let p = this.parentElement
          while (p) {
            if (p.matches(parts.join(' '))) return true
            p = p.parentElement
          }
          return false
        }
        const m = s.match(/^([a-z0-9]+)?(#([a-z0-9-]+))?(\.([a-z0-9-]+))?(\[([a-z0-9-]+)(?:="([^"]*)")?\])?(:not\(\[([a-z0-9-]+)(?:="([^"]*)")?\]\))?(:not\(:disabled\))?$/i)
        if (!m) return false
        const [, tag, , id, , cls, , attr, attrVal, , notAttr, notVal, notDisabled] = m
        if (tag && this.tagName !== tag.toUpperCase()) return false
        if (id && this.id !== id) return false
        if (cls && !this.classList.contains(cls)) return false
        if (attr) {
          const has = attr.startsWith('data-')
            ? Object.prototype.hasOwnProperty.call(this.dataset, toCamel(attr.slice(5)))
            : Object.prototype.hasOwnProperty.call(this.attrs, attr)
          const actual = attr.startsWith('data-') ? this.dataset[toCamel(attr.slice(5))] : this.attrs[attr]
          if (!has) return false
          if (attrVal !== undefined && actual !== attrVal) return false
        }
        if (notAttr) {
          if (notAttr === 'open') {
            if (this.open) return false
          } else {
            const actual = this.getAttribute(notAttr)
            if (notVal === undefined ? actual !== null : actual === notVal) return false
          }
        }
        if (notDisabled && this.disabled) return false
        return true
      })
    }
    closest(sel) {
      let cur = this
      while (cur) {
        if (cur.matches(sel)) return cur
        cur = cur.parentElement
      }
      return null
    }
    querySelectorAll(sel) {
      const out = []
      const walk = node => {
        for (const child of node.children) {
          if (child.matches(sel)) out.push(child)
          walk(child)
        }
      }
      walk(this)
      return out
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null }
    contains(target) {
      let cur = target
      while (cur) {
        if (cur === this) return true
        cur = cur.parentElement
      }
      return false
    }
  }

  const body = new Element('body')
  const header = new Element('header')
  const main = new Element('main')
  const section = new Element('section')
  const notice = new Element('span', 'notice')
  const picks = new Element('button', 'picks')
  const save = new Element('button', 'save')
  const heading = new Element('h2', 'heading')
  const total = new Element('p', 'total')
  const q = new Element('input', 'q')
  const material = new Element('select', 'material')
  const anchor = new Element('select', 'anchor')
  const size = new Element('select', 'size')
  const bar = new Element('div', 'bar')
  const guide = new Element('div', 'guide')
  const grid = new Element('div', 'grid')
  const details = new Element('aside', 'details')
  const slash = new Element('input', 'slash-shortcut')
  slash.checked = true
  const data = new Element('script', 'data')
  data.textContent = JSON.stringify(records)

  header.append(notice, picks, save)
  section.append(heading, total, q, material, anchor, size, bar, guide, grid, slash)
  main.append(section, details)
  body.append(header, main, data)

  documentRef = {
    body,
    activeElement: body,
    getElementById(id) {
      const find = node => {
        if (node.id === id) return node
        for (const c of node.children) {
          const hit = find(c)
          if (hit) return hit
        }
        return null
      }
      return find(body)
    },
    createElement(tag) { return new Element(tag) },
    querySelector(sel) {
      if (sel === 'header') return header
      if (sel === 'main > section') return section
      return body.querySelector(sel)
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, [])
      listeners.get(type).push(fn)
    },
    contains(target) { return body.contains(target) },
  }

  const context = {
    document: documentRef,
    window: {},
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
    matchMedia: () => ({
      get matches() { return isMobile },
      addEventListener(type, fn) { if (type === 'change') mqListeners.push(fn) },
    }),
    getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
    Option: function Option(text, value) { this.text = text; this.value = value },
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
    Blob: class Blob {},
    setTimeout,
    console,
  }
  context.window = context
  vm.runInNewContext(readFileSync('web/intent.js', 'utf8'), context, { filename: 'web/intent.js' })
  vm.runInNewContext(readFileSync('web/shelf.js', 'utf8'), context, { filename: 'web/shelf.js' })

  const dispatchKey = init => {
    let prevented = false
    const event = {
      key: init.key,
      ctrlKey: Boolean(init.ctrlKey),
      metaKey: Boolean(init.metaKey),
      altKey: Boolean(init.altKey),
      shiftKey: Boolean(init.shiftKey),
      defaultPrevented: false,
      isComposing: false,
      preventDefault() { prevented = true; this.defaultPrevented = true },
    }
    for (const fn of listeners.get('keydown') || []) fn(event)
    return prevented
  }

  const setMobile = next => {
    isMobile = next
    for (const fn of mqListeners) fn({ matches: next })
  }

  return { document: documentRef, header, section, q, material, bar, grid, details, slash, storage, dispatchKey, setMobile }
}

const sampleRecords = [
  {
    id: 'arch-doorway', revision: 2, key: 'arch-doorway@2', title: 'Open bell arch',
    category: 'doorway', surface: 'stone', path: 'library/arch-doorway/r2', preview: null,
    materials: ['stone'], tags: ['arch'], anchors: [{ id: 'foot', kind: 'mount', at: [0, 0, 0] }],
    colliders: [{}], bounds: { size: [2, 3, 0.5], triangles: 100 }, sha256: 'a'.repeat(64),
    source: { author: 'Charter Worlds', origin: 'test', tool: 'test', terms: 'CC BY 4.0', scope: 'cc-by-4.0' },
  },
  {
    id: 'arch-doorway', revision: 1, key: 'arch-doorway@1', title: 'Open bell arch',
    category: 'doorway', surface: 'stone', path: 'library/arch-doorway/r1', preview: null,
    materials: ['stone'], tags: ['arch'], anchors: [{ id: 'foot', kind: 'mount', at: [0, 0, 0] }],
    colliders: [{}], bounds: { size: [2, 3, 0.5], triangles: 80 }, sha256: 'b'.repeat(64),
    source: { author: 'Charter Worlds', origin: 'test', tool: 'test', terms: 'CC BY 4.0', scope: 'cc-by-4.0' },
  },
  {
    id: 'slate-floor', revision: 2, key: 'slate-floor@2', title: 'Split slate paving',
    category: 'floor', surface: 'slate', path: 'library/slate-floor/r2', preview: null,
    materials: ['slate'], tags: ['floor'], anchors: [{ id: 'centre', kind: 'mount', at: [0, 0, 0] }],
    colliders: [{}], bounds: { size: [2, 0.18, 2], triangles: 60 }, sha256: 'c'.repeat(64),
    source: { author: 'Charter Worlds', origin: 'test', tool: 'test', terms: 'CC BY 4.0', scope: 'cc-by-4.0' },
  },
]

test('shelf preserves focus across category, pin, and revision rebuilds and marks active buttons pressed', () => {
  const env = createShelfEnv(sampleRecords)
  const floorBtn = env.bar.querySelectorAll('button').find(b => b.dataset.category === 'floor')
  floorBtn.focus()
  floorBtn.onclick()
  assert.equal(env.document.activeElement.dataset.category, 'floor')
  assert.equal(env.document.activeElement.getAttribute('aria-pressed'), 'true')

  const pinBtn = env.grid.querySelector('.pin')
  pinBtn.focus()
  pinBtn.onclick()
  assert.equal(env.document.activeElement.classList.contains('pin'), true)
  assert.equal(env.document.activeElement.dataset.key, 'slate-floor@2')
  assert.equal(env.document.activeElement.getAttribute('aria-pressed'), 'true')

  const allBtn = env.bar.querySelectorAll('button').find(b => b.dataset.category === '')
  allBtn.focus()
  allBtn.onclick()
  const inspectArch = env.grid.querySelectorAll('button').find(b => b.dataset.inspect === 'arch-doorway@2')
  inspectArch.focus()
  inspectArch.onclick()
  assert.equal(inspectArch.getAttribute('aria-pressed'), 'true')

  const revDetails = env.details.querySelector('[data-revisions]')
  revDetails.open = true
  const r1Btn = env.details.querySelector('[data-ref="arch-doorway@1"]')
  r1Btn.focus()
  r1Btn.onclick()
  assert.equal(env.document.activeElement.dataset.ref, 'arch-doorway@1')
  assert.equal(env.document.activeElement.getAttribute('aria-pressed'), 'true')
  assert.equal(env.document.activeElement.classList.contains('on'), true)
  assert.equal(env.details.querySelector('[data-revisions]').open, true)

  const detailPin = env.document.getElementById('pin')
  detailPin.focus()
  detailPin.onclick()
  assert.equal(env.document.activeElement.id, 'pin')
})

test('mobile details drawer acts as a trapped modal dialog and slash shortcut respects opt-out and inputs', () => {
  const env = createShelfEnv(sampleRecords)
  env.setMobile(true)
  const inspectBtn = env.grid.querySelectorAll('button').find(b => b.dataset.inspect === 'arch-doorway@2')
  inspectBtn.focus()
  inspectBtn.onclick()

  assert.equal(env.details.classList.contains('open'), true)
  assert.equal(env.details.getAttribute('role'), 'dialog')
  assert.equal(env.details.getAttribute('aria-modal'), 'true')
  assert.equal(env.details.getAttribute('aria-labelledby'), 'detail-title')
  assert.equal(env.header.inert, true)
  assert.equal(env.section.inert, true)
  assert.equal(env.document.activeElement.id, 'back')

  assert.equal(env.dispatchKey({ key: 'Tab', shiftKey: true }), true)
  assert.equal(env.document.activeElement.tagName, 'SUMMARY')
  assert.equal(env.dispatchKey({ key: 'Tab', shiftKey: false }), true)
  assert.equal(env.document.activeElement.id, 'back')
  assert.equal(env.dispatchKey({ key: '/' }), false)
  assert.equal(env.document.activeElement.id, 'back')

  assert.equal(env.dispatchKey({ key: 'Escape' }), true)
  assert.equal(env.details.classList.contains('open'), false)
  assert.equal(env.details.getAttribute('role'), null)
  assert.equal(env.header.inert, false)
  assert.equal(env.section.inert, false)
  assert.equal(env.document.activeElement, inspectBtn)

  inspectBtn.onclick()
  assert.equal(env.header.inert, true)
  env.setMobile(false)
  assert.equal(env.details.classList.contains('open'), false)
  assert.equal(env.header.inert, false)

  env.document.activeElement = env.document.body
  assert.equal(env.dispatchKey({ key: '/' }), true)
  assert.equal(env.document.activeElement, env.q)

  env.material.focus()
  assert.equal(env.dispatchKey({ key: '/' }), false)
  assert.equal(env.document.activeElement, env.material)

  env.document.activeElement = env.document.body
  assert.equal(env.dispatchKey({ key: '/', ctrlKey: true }), false)
  assert.equal(env.dispatchKey({ key: '/', metaKey: true }), false)
  assert.equal(env.dispatchKey({ key: '/', altKey: true }), false)

  env.slash.checked = false
  env.slash.onchange()
  assert.equal(env.storage.get('scene-supply-slash-v1'), 'off')
  env.document.activeElement = env.document.body
  assert.equal(env.dispatchKey({ key: '/' }), false)
  assert.equal(env.document.activeElement, env.document.body)
})
