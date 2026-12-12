import { validateAdventure, createAdventure } from '../src/adventure.js'
import { createView } from './render.js'
import { mountPlayer } from './player.js'
import { downloadGame } from './export.js'
import { editorCSS } from './editor-css.js'

const paths = {
  spawn:
    'M12 21V9M12 11Q4 1 2 5Q2 15 10 14Q3 18 6 21Q10 21 12 14Q14 21 18 21Q21 18 14 14Q22 15 22 5Q20 1 12 11',
  light: 'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',
  sentry: 'M12 2L22 12L12 22L2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  wall: 'M2 5H22V19H2ZM2 12H22M12 5V12M7 12V19M17 12V19',
  exit: 'M4 21V11A8 8 0 1 1 20 11V21ZM8 21V11A4 4 0 1 1 16 11V21',
  select: 'M5 3L20 13L13 14L9 21Z',
  undo: 'M9 5L3 11L9 17M3 11H15Q21 11 21 18',
  redo: 'M15 5L21 11L15 17M21 11H9Q3 11 3 18',
  open: 'M3 19V5H10L12 8H20V11M3 19L6 11H22L19 19Z',
  save: 'M4 3H16L21 8V21H4ZM8 3V9H15V3M8 21V14H17V21',
  export: 'M12 16V3M6 9L12 3L18 9M4 15V21H20V15',
  play: 'M6 3L21 12L6 21Z',
  blank: 'M12 4V20M4 12H20',
}
const icon = (k) =>
  `<svg class="${k} ${k}-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const names = {
  spawn: 'Spawn',
  light: 'Light',
  wall: 'Wall',
  sentry: 'Sentry',
  exit: 'Exit',
  select: 'Select',
}
const tips = {
  spawn: 'The player starts here. Drag to move the starting point.',
  exit: 'The portal opens once the player collects every light.',
  light: 'Collecting a light sets a new checkpoint.',
  sentry: 'Patrols both ways from its center. Speed is in radians per second.',
  wall: 'A solid barrier. Leave space around lights, spawn and exit.',
}
const action = (id, label) =>
  `<button data-id="${id}" title="${label}" aria-label="${label}" class="${id === 'play' ? 'accent' : ''}">${icon(id)}<span class="${id === 'play' ? '' : 'compact'}">${label}</span></button>`
const blank = () => ({
  format: 'ag-play-1',
  title: 'Untitled',
  model: null,
  objects: [
    { kind: 'spawn', id: 'spawn', x: -8, z: 0 },
    { kind: 'light', id: 'light1', x: 0, z: 0 },
    { kind: 'exit', id: 'exit', x: 8, z: 0 },
  ],
})
function save(doc) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' }),
  )
  link.download =
    (doc.title.replace(/[^a-z0-9_-]+/gi, '-') || 'level') + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
function encode(bytes) {
  let result = ''
  for (let i = 0; i < bytes.length; i += 24576)
    result += btoa(String.fromCharCode(...bytes.subarray(i, i + 24576)))
  return result
}

export async function mountEditor(container, initial) {
  let doc = validateAdventure(initial),
    selected = doc.objects.find((o) => o.kind === 'spawn').id
  let view,
    state,
    frame,
    player,
    busy = false,
    disposed = false,
    tool = 'select',
    drag
  const past = [],
    future = []
  const root = document.createElement('div'),
    preview = document.createElement('div')
  root.className = 'ag-edit'
  root.innerHTML = `<style>${editorCSS}</style>
    <header><div class="brand"><b>AG+</b><span>Studio Play</span></div>
      ${action('blank', 'New')}${action('open', 'Open JSON')}${action('save', 'Save JSON')}
      <div class="fill"></div>${action('undo', 'Undo')}${action('redo', 'Redo')}
      <div class="fill"></div>${action('play', 'Play')}${action('export', 'Export game')}
      <input hidden type=file id=projectFile accept=".json,application/json">
      <input hidden type=file id=modelFile accept=".glb">
    </header>
    <main><aside><section><h2>Scene <span id=count></span></h2>
      <input id=levelTitle aria-label="Project title" maxlength=80></section><div class=scene></div></aside>
      <div class=stage><div class=bar role=toolbar aria-label="Scene tools">
      ${['select', 'light', 'wall', 'sentry'].map((k) => action(k, k === 'select' ? 'Select' : '+ ' + names[k])).join('')}
      </div><div class=viewport><span class=ghost hidden></span>
      <div class=unavailable hidden><h3>3D view unavailable</h3>
      <p>Check that WebGL 2 is enabled. You can still save the project or export the game.</p>
      <button id=retry>Retry view</button></div></div>
      <footer role=status></footer></div>
      <aside><section><h2>Inspector</h2><div class=line><div id=kind></div><h3></h3></div>
      <form class=fields></form><p id=tip></p><button id=remove class=danger>Remove</button></section>
      <section><h2>Player model</h2><p id=asset></p>
      <div class=model><button id=import>Import GLB</button><button id=reset>Reset</button></div></section></aside>
    </main>`
  preview.style.cssText = 'position:fixed;inset:0'
  preview.hidden = true
  container.replaceChildren(root, preview)
  const $ = (s) => root.querySelector(s),
    button = (k) => $('[data-id="' + k + '"]')
  const viewport = $('.viewport'),
    ghost = $('.ghost'),
    scene = $('.scene'),
    status = $('footer')
  const current = () => doc.objects.find((o) => o.id === selected)
  function say(message, error = false) {
    status.textContent = message
    status.classList.toggle('error', error)
  }
  function choose(k) {
    tool = k
    viewport.classList.toggle('placing', k !== 'select')
    for (const el of root.querySelectorAll('.bar button'))
      el.setAttribute('aria-pressed', el.dataset.id === k)
    say(
      k === 'select'
        ? 'Drag to move  ·  Arrow keys to nudge'
        : 'Click to place a ' + k + '  ·  Esc to cancel',
    )
  }
  function refresh() {
    $('#levelTitle').value = doc.title
    $('#count').textContent = doc.objects.length
    button('undo').disabled = !past.length
    button('redo').disabled = !future.length
    $('#asset').textContent = doc.model
      ? 'Embedded GLB · ' + Math.ceil((doc.model.length * 0.75) / 1024) + ' KB'
      : 'Garden moth · Built in'
    $('#reset').disabled = !doc.model
    scene.replaceChildren()
    for (const obj of doc.objects) {
      const el = document.createElement('button')
      el.innerHTML = icon(obj.kind) + '<span></span>'
      el.lastChild.textContent = obj.id
      el.title = names[obj.kind] + ' · ' + obj.id
      el.setAttribute('aria-pressed', obj.id === selected)
      el.onclick = () => {
        selected = obj.id
        choose('select')
        refresh()
        scene.children[doc.objects.indexOf(obj)].focus({ preventScroll: true })
      }
      scene.append(el)
    }
    const obj = current()
    $('#kind').innerHTML = icon(obj.kind)
    $('h3').textContent = obj.id
    $('#tip').textContent = tips[obj.kind]
    $('#remove').disabled =
      ['spawn', 'exit'].includes(obj.kind) ||
      (obj.kind === 'light' &&
        doc.objects.filter((o) => o.kind === 'light').length === 1)
    const fields = $('.fields')
    fields.replaceChildren()
    for (const [key, label] of Object.entries({
      x: 'X',
      z: 'Z',
      w: 'Width',
      d: 'Depth',
      axis: 'Axis',
      range: 'Range',
      speed: 'Speed',
    })) {
      if (!(key in obj)) continue
      const row = document.createElement('label')
      row.textContent = label
      const input = document.createElement(key === 'axis' ? 'select' : 'input')
      if (key === 'axis')
        input.innerHTML = '<option value=x>X</option><option value=z>Z</option>'
      else {
        input.type = 'number'
        input.step = 'any'
      }
      input.value = obj[key]
      input.name = key
      input.onchange = () =>
        change((d) => {
          d.objects.find((o) => o.id === selected)[key] =
            key === 'axis' ? input.value : input.valueAsNumber
        })
      row.append(input)
      fields.append(row)
    }
  }

  function stop() {
    cancelAnimationFrame(frame)
    drag = null
    ghost.hidden = true
    $('canvas')?.remove()
    const previous = view
    view = null
    previous?.dispose()
  }
  function unavailable(message) {
    cancelAnimationFrame(frame)
    $('.unavailable').hidden = false
    say(message, true)
  }
  async function render(candidate, id) {
    stop()
    const canvas = document.createElement('canvas')
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', 'Level viewport')
    viewport.prepend(canvas)
    state = createAdventure(candidate).state()
    const next = await createView(canvas, candidate)
    if (disposed) {
      next.dispose()
      return
    }
    view = next
    next.draw(state, performance.now() / 1000, id)
    $('.unavailable').hidden = true
    canvas.addEventListener('webglcontextlost', () => {
      if (view === next)
        unavailable('Graphics context lost. Retry to restore the view.')
    })
    bindPointer(canvas)
    function draw(t) {
      try {
        next.draw(state, t / 1000, selected)
        frame = requestAnimationFrame(draw)
      } catch (error) {
        unavailable(error.message)
      }
    }
    frame = requestAnimationFrame(draw)
  }
  async function run(fn) {
    if (busy || disposed || player) return
    busy = true
    root.inert = true
    try {
      await fn()
    } catch (error) {
      refresh()
      if (!view) unavailable(error.message)
      else say(error.message, true)
    } finally {
      busy = false
      root.inert = false
    }
  }
  // Changes are staged until the model and first frame both succeed.
  async function commit(raw, id, history) {
    const next = validateAdventure(raw)
    if (!next.objects.some((o) => o.id === id))
      id = next.objects.find((o) => o.kind === 'spawn').id
    if (
      next.model === doc.model &&
      JSON.stringify(next.objects) === JSON.stringify(doc.objects)
    ) {
      if (next.title === doc.title) {
        refresh()
        return
      }
    } else {
      say('Loading scene…')
      try {
        if ($('.unavailable').hidden && view?.reposition?.(next)) {
          state = createAdventure(next).state()
          view.draw(state, performance.now() / 1000, id)
        } else await render(next, id)
      } catch (error) {
        await render(doc, selected)
        throw error
      }
    }
    if (disposed) return
    if (history) history.pop()
    else future.length = 0
    const stack = history === past ? future : past
    stack.push({ doc, selected })
    if (stack.length > 60) stack.shift()
    // Bound retained models even after a sequence of large imports.
    const models = new Set([next.model])
    let size = next.model?.length || 0
    for (let i = stack.length - 1; i >= 0; i--) {
      const model = stack[i].doc.model
      if (model && !models.has(model)) {
        models.add(model)
        size += model.length
      }
      if (size > 48 * 1024 * 1024) {
        stack.splice(0, i + 1)
        break
      }
    }
    doc = next
    selected = id
    refresh()
    choose('select')
  }
  function change(mutate) {
    return run(() => {
      const copy = { ...doc, objects: doc.objects.map((o) => ({ ...o })) }
      mutate(copy)
      return commit(copy, selected)
    })
  }
  function historyStep(stack) {
    const entry = stack.at(-1)
    if (entry) return run(() => commit(entry.doc, entry.selected, stack))
  }
  function move(x, z) {
    return change((d) =>
      Object.assign(
        d.objects.find((o) => o.id === selected),
        { x, z },
      ),
    )
  }
  function place([x, z]) {
    let i = 1
    while (doc.objects.some((o) => o.id === tool + i)) i++
    const obj = { kind: tool, id: tool + i, x, z }
    if (tool === 'wall') Object.assign(obj, { w: 2, d: 1 })
    if (tool === 'sentry') Object.assign(obj, { axis: 'x', speed: 1, range: 2 })
    run(() => commit({ ...doc, objects: [...doc.objects, obj] }, obj.id))
  }
  function hit([x, z]) {
    let best = Infinity,
      found
    for (const obj of doc.objects) {
      const dist =
        obj.kind === 'wall'
          ? Math.abs(x - obj.x) <= obj.w / 2 && Math.abs(z - obj.z) <= obj.d / 2
            ? 0.95
            : Infinity
          : Math.hypot(x - obj.x, z - obj.z)
      if (dist <= 1 && dist < best) {
        found = obj
        best = dist
      }
    }
    return found
  }
  const snap = (n) => Math.round(n * 10) / 10
  function bindPointer(canvas) {
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || busy) return
      const p = view.pick(e.clientX, e.clientY)
      if (!p) return
      if (tool !== 'select') {
        place(p.map(snap))
        return
      }
      const obj = hit(p)
      if (!obj) return
      selected = obj.id
      refresh()
      scene
        .querySelector('[aria-pressed=true]')
        .scrollIntoView({ block: 'nearest' })
      canvas.setPointerCapture(e.pointerId)
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        dx: obj.x - p[0],
        dz: obj.z - p[1],
      }
    }
    canvas.onpointermove = (e) => {
      if (
        drag?.id !== e.pointerId ||
        Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 3
      )
        return
      const p = view.pick(e.clientX, e.clientY)
      if (!p) return
      const rect = canvas.getBoundingClientRect()
      ghost.hidden = false
      ghost.style.left = e.clientX - rect.left + 'px'
      ghost.style.top = e.clientY - rect.top + 'px'
      ghost.textContent = snap(p[0] + drag.dx) + ' , ' + snap(p[1] + drag.dz)
    }
    canvas.onlostpointercapture = () => {
      drag = null
      ghost.hidden = true
    }
    canvas.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return
      const { x, y, dx, dz } = drag
      drag = null
      ghost.hidden = true
      const p = view.pick(e.clientX, e.clientY)
      if (p && Math.hypot(e.clientX - x, e.clientY - y) >= 3)
        move(snap(p[0] + dx), snap(p[1] + dz))
    }
  }
  for (const el of root.querySelectorAll('.bar button'))
    el.onclick = () => choose(el.dataset.id)
  $('.fields').onsubmit = (e) => e.preventDefault()
  $('#levelTitle').onchange = (e) =>
    change((d) => {
      d.title = e.target.value
    })
  $('#remove').onclick = () =>
    change((d) => {
      d.objects = d.objects.filter((o) => o.id !== selected)
    })
  button('blank').onclick = () => run(() => commit(blank()))
  button('undo').onclick = () => historyStep(past)
  button('redo').onclick = () => historyStep(future)
  button('save').onclick = () => save(doc)
  button('export').onclick = () => run(() => downloadGame(doc))
  button('open').onclick = () => $('#projectFile').click()
  $('#import').onclick = () => $('#modelFile').click()
  $('#reset').onclick = () =>
    change((d) => {
      d.model = null
    })
  for (const input of [$('#projectFile'), $('#modelFile')]) {
    input.onchange = () => {
      const file = input.files[0]
      input.value = ''
      if (!file) return
      run(async () => {
        const model = input.id === 'modelFile'
        if (file.size > (model ? 8 : 16) * 1024 * 1024)
          throw Error(model ? 'GLB exceeds 8 MiB' : 'Project exceeds 16 MiB')
        if (model)
          await commit(
            { ...doc, model: encode(new Uint8Array(await file.arrayBuffer())) },
            selected,
          )
        else await commit(JSON.parse(await file.text()))
      })
    }
  }
  async function exit() {
    player?.dispose()
    player = null
    preview.replaceChildren()
    preview.hidden = true
    root.hidden = false
    await run(() => render(doc, selected))
    button('play').focus()
  }
  $('#retry').onclick = () =>
    run(async () => {
      await render(doc, selected)
      choose('select')
    })
  button('play').onclick = () =>
    run(async () => {
      stop()
      root.hidden = true
      preview.hidden = false
      try {
        player = await mountPlayer(preview, doc, { onExit: exit })
        if (disposed) player.dispose()
      } catch (error) {
        preview.replaceChildren()
        preview.hidden = true
        root.hidden = false
        await render(doc, selected)
        throw error
      }
    })
  function keydown(e) {
    if (
      player ||
      busy ||
      root.hidden ||
      e.target.matches('input,select,textarea')
    )
      return
    const key = e.key.toLowerCase()
    if (e.ctrlKey || e.metaKey) {
      if (key === 'z' || key === 'y') {
        e.preventDefault()
        historyStep(e.shiftKey || key === 'y' ? future : past)
      }
      if (key === 's') {
        e.preventDefault()
        save(doc)
      }
      return
    }
    if (key === 'escape') {
      drag = null
      ghost.hidden = true
      choose('select')
    }
    if (key === 'delete') $('#remove').click()
    const delta = {
      arrowleft: [-1, 0],
      arrowright: [1, 0],
      arrowup: [0, -1],
      arrowdown: [0, 1],
    }[key]
    if (delta) {
      e.preventDefault()
      const step = e.shiftKey ? 1 : 0.1
      move(
        snap(current().x + step * delta[0]),
        snap(current().z + step * delta[1]),
      )
    }
  }
  window.addEventListener('keydown', keydown)
  if (new URLSearchParams(location.search).has('test'))
    window.editorTest = { project: () => validateAdventure(doc) }
  refresh()
  choose('select')
  await run(() => render(doc, selected))
  return {
    dispose() {
      disposed = true
      window.removeEventListener('keydown', keydown)
      stop()
      player?.dispose()
      root.remove()
      preview.remove()
      delete window.editorTest
    },
  }
}
