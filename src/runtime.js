// Quantize before stepping. A live action and its replay therefore have exactly
// the same IEEE-754 value, including an explicit zero (distinct from absence).
const SCALE = 32767;
const CHANNELS = 32;
const MAX_TICKS = 216000;

function integer(value, low, high, label) {
  if (!Number.isSafeInteger(value) || value < low || value > high)
    throw new RangeError(
      label + " must be an integer in [" + low + ", " + high + "]",
    );
  return value;
}
function record(value, label) {
  if (
    !value ||
    typeof value !== "object" ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
    throw new TypeError(label + " must be an object");
  return value;
}
function checkName(name) {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 64 ||
    name in Object.prototype ||
    name === "prototype"
  )
    throw new TypeError("Invalid action name");
  return name;
}
function clamp(n) {
  if (!Number.isFinite(n)) throw new TypeError("Expected finite action value");
  return Math.max(-1, Math.min(1, n));
}
function sample(actions) {
  const values = {};
  const keys = Object.keys(record(actions, "Actions"));
  integer(keys.length, 0, CHANNELS, "Action count");
  for (const key of keys) {
    const n = clamp(actions[checkName(key)]);
    values[key] = (Math.sign(n) * Math.round(Math.abs(n) * SCALE) || 0) / SCALE;
  }
  return Object.freeze(values);
}

// Sparse tick layout: count, then count (channel index, signed value) pairs.
// Validate before playback, copying into owned storage with no coercion.
function decode(replay, hz) {
  const { version, ticks, names, data } = record(replay, "Replay");
  if (version !== 1 || replay.hz !== hz)
    throw new TypeError("Incompatible replay version or tick rate");
  integer(ticks, 0, MAX_TICKS, "Replay ticks");
  if (!Array.isArray(names) || !Array.isArray(data))
    throw new TypeError("Invalid replay arrays");
  integer(names.length, 0, CHANNELS, "Replay channels");
  const channels = [];
  for (const key of names) {
    if (channels.includes(checkName(key)))
      throw new TypeError("Duplicate replay channel");
    channels.push(key);
  }
  integer(
    data.length,
    ticks,
    ticks * (1 + 2 * channels.length),
    "Replay data length",
  );
  const tape = new Int16Array(data.length);
  let cursor = 0;
  function read(low, high) {
    const value = integer(data[cursor], low, high, "Replay word " + cursor);
    tape[cursor++] = value;
    return value;
  }
  for (let tick = 0; tick < ticks; tick++) {
    const size = read(0, channels.length);
    let seen = 0;
    for (let i = 0; i < size; i++) {
      const bit = 1 << read(0, channels.length - 1);
      if (seen & bit) throw new TypeError("Repeated action in replay tick");
      seen |= bit;
      read(-SCALE, SCALE);
    }
  }
  if (cursor !== data.length) throw new TypeError("Trailing replay data");
  return { tape, channels, ticks };
}

export class Runtime {
  #step;
  #render;
  #hz;
  #maxSteps;
  #tick = 0;
  #alpha = 0;
  #dropped = 0;
  #capacity;
  #tape;
  #channels = [];
  #cursor = 0;
  #recorded = 0;
  #end = null;
  #frames;
  #handle = null;
  #epoch = 0;
  #provider;
  #last = null;
  #running = false;
  #paused = false;
  #busy = false;
  #disposed = false;

  constructor({
    step,
    render,
    hz,
    maxSteps = 8,
    capacity = 3600,
    playback,
    frames = globalThis,
  } = {}) {
    if (
      typeof step !== "function" ||
      (render !== undefined && typeof render !== "function")
    )
      throw new TypeError("Expected step and optional render functions");
    this.#step = step;
    this.#render = render;
    this.#hz = integer(
      hz === undefined ? (playback?.hz ?? 60) : hz,
      1,
      1000,
      "hz",
    );
    this.#maxSteps = integer(maxSteps, 1, 10000, "maxSteps");
    this.#capacity = integer(capacity, 0, MAX_TICKS, "capacity");
    this.#frames = frames;
    if (playback !== undefined) {
      const { tape, channels, ticks } = decode(playback, this.#hz);
      this.#tape = tape;
      this.#channels = channels;
      this.#end = ticks;
    } else
      this.#tape = new Int16Array(
        Math.min(1024, capacity * (1 + 2 * CHANNELS)),
      );
  }
  get tick() {
    return this.#tick;
  }
  get hz() {
    return this.#hz;
  }
  get alpha() {
    return this.#alpha;
  }
  get dropped() {
    return this.#dropped;
  }
  get running() {
    return this.#running;
  }
  get paused() {
    return this.#paused;
  }
  get disposed() {
    return this.#disposed;
  }
  get done() {
    return this.#end === this.#tick;
  }
  get truncated() {
    return this.#recorded < this.#tick;
  }

  #check() {
    if (this.#disposed) throw new Error("Runtime disposed");
  }
  #append(actions) {
    if (this.#tick >= this.#capacity || this.truncated) return;
    const keys = Object.keys(actions);
    const needed = this.#cursor + 1 + 2 * keys.length;
    if (needed > this.#tape.length) {
      const next = new Int16Array(
        Math.min(
          this.#capacity * (1 + 2 * CHANNELS),
          Math.max(needed, 2 * this.#tape.length),
        ),
      );
      next.set(this.#tape);
      this.#tape = next;
    }
    let cursor = this.#cursor;
    this.#tape[cursor++] = keys.length;
    for (const key of keys) {
      let index = this.#channels.indexOf(key);
      if (index < 0) {
        if (this.#channels.length === CHANNELS) return;
        index = this.#channels.push(key) - 1;
      }
      this.#tape[cursor++] = index;
      this.#tape[cursor++] = Math.round(actions[key] * SCALE);
    }
    this.#cursor = cursor;
    this.#recorded++;
  }
  #read() {
    const values = {};
    let cursor = this.#cursor;
    const count = this.#tape[cursor++];
    for (let i = 0; i < count; i++)
      values[this.#channels[this.#tape[cursor++]]] =
        this.#tape[cursor++] / SCALE;
    return Object.freeze(values);
  }
  recording() {
    this.#check();
    return {
      version: 1,
      hz: this.#hz,
      ticks: this.#recorded,
      names: this.#channels.slice(),
      data: Array.from(this.#tape.subarray(0, this.#cursor)),
    };
  }
  advance(seconds, actions = {}) {
    this.#check();
    if (this.#busy) throw new Error("Runtime cannot advance recursively");
    if (
      !Number.isFinite(seconds) ||
      seconds < 0 ||
      seconds > Number.MAX_SAFE_INTEGER / this.#hz
    )
      throw new RangeError("Invalid elapsed seconds");
    if (this.#paused || this.done) return 0;
    this.#busy = true;
    const start = this.#tick;
    const epoch = this.#epoch;
    try {
      const provider = typeof actions === "function";
      const constant = this.#end === null && !provider ? sample(actions) : null;
      const total = this.#alpha + seconds * this.#hz;
      // Fractional ticks survive catch-up limits. Snap only tiny rounding errors.
      const whole = Math.floor(total + 1e-9);
      this.#alpha = Math.max(0, total - whole);
      const count = Math.min(whole, this.#maxSteps);
      this.#dropped += (whole - count) / this.#hz;
      for (let i = 0; i < count && !this.done && epoch === this.#epoch; i++) {
        const values =
          this.#end !== null
            ? this.#read()
            : (constant ?? sample(actions(this.#tick)));
        if (epoch !== this.#epoch) break;
        this.#step(1 / this.#hz, values, this.#tick);
        if (!this.#disposed) {
          if (this.#end === null) this.#append(values);
          else {
            this.#cursor += 1 + 2 * this.#tape[this.#cursor];
            this.#recorded++;
          }
        }
        this.#tick++;
      }
      if (this.done) this.#alpha = 0;
      if (epoch === this.#epoch) this.#render?.(this.#alpha);
      if (this.done) this.stop();
      return this.#tick - start;
    } finally {
      this.#busy = false;
    }
  }
  #cancel() {
    this.#epoch++;
    this.#last = null;
    if (this.#handle !== null) this.#frames.cancelAnimationFrame(this.#handle);
    this.#handle = null;
  }
  #schedule() {
    if (!this.#running || this.#paused || this.#handle !== null) return;
    const epoch = this.#epoch;
    try {
      this.#handle = this.#frames.requestAnimationFrame((now) => {
        if (epoch !== this.#epoch) return;
        this.#handle = null;
        try {
          if (!Number.isFinite(now))
            throw new RangeError("Invalid frame timestamp");
          const dt =
            this.#last === null ? 0 : Math.max(0, now - this.#last) * 0.001;
          this.#last = now;
          this.advance(dt, this.#provider);
        } catch (error) {
          this.stop();
          throw error;
        }
        this.#schedule();
      });
    } catch (error) {
      this.stop();
      throw error;
    }
  }
  start(provider) {
    this.#check();
    if (this.#running || this.done) return;
    if (provider !== undefined && typeof provider !== "function")
      throw new TypeError("Expected an action provider");
    if (
      typeof this.#frames?.requestAnimationFrame !== "function" ||
      typeof this.#frames.cancelAnimationFrame !== "function"
    )
      throw new Error(
        "Animation frames unavailable. Use advance() or supply frames.",
      );
    this.#provider = provider;
    this.#running = true;
    this.#schedule();
  }
  stop() {
    this.#running = false;
    this.#provider = undefined;
    this.#cancel();
  }
  pause() {
    this.#check();
    this.#paused = true;
    this.#cancel();
  }
  resume() {
    this.#check();
    this.#paused = false;
    this.#schedule();
  }
  dispose() {
    if (this.#disposed) return;
    this.stop();
    this.#disposed = true;
    this.#paused = false;
    this.#step = this.#render = this.#frames = this.#tape = null;
    this.#channels = [];
  }
}

// Each source contributes a signed weight. Add first, clamp once, so opposing
// keys cancel and releasing one pointer never cancels another device's input.
export function bindActions({
  keys = {},
  buttons = {},
  axes = {},
  touch = {},
  target = globalThis.window,
  gamepad = 0,
  deadzone = 0.15,
  preventDefault = true,
} = {}) {
  if (!Number.isFinite(deadzone) || deadzone < 0 || deadzone >= 1)
    throw new RangeError("deadzone must be in [0, 1)");
  integer(gamepad, 0, 255, "Gamepad index");
  if (typeof preventDefault !== "boolean")
    throw new TypeError("Expected boolean preventDefault");
  const activeKeys = new Set(),
    pointers = new Map(),
    neutral = {},
    listeners = [];
  const doc = target?.document;
  let disposed = false,
    focused = true;
  function binding(spec) {
    const map =
      typeof spec === "string" ? { [spec]: 1 } : record(spec, "Binding");
    const pairs = Object.entries(map);
    if (!pairs.length) throw new TypeError("Empty action binding");
    for (const [name, value] of pairs) {
      neutral[checkName(name)] = 0;
      if (clamp(value) !== value)
        throw new RangeError("Action weight outside [-1, 1]");
    }
    return pairs;
  }
  function bindings(group, pad = false) {
    const out = new Map();
    for (const [code, spec] of Object.entries(record(group, "Bindings"))) {
      if (!code.trim() || code.length > 64)
        throw new TypeError("Invalid input code");
      if (
        pad &&
        String(integer(Number(code), 0, 255, "Control index")) !== code
      )
        throw new TypeError("Invalid control index");
      out.set(code, binding(spec));
    }
    return out;
  }
  const keyboard = bindings(keys),
    digital = bindings(buttons, true),
    analog = bindings(axes, true);
  const touchEntries = Array.isArray(touch)
    ? touch.map(({ element, action }) => [element, binding(action)])
    : Object.entries(record(touch, "Touch targets")).map(([key, element]) => [
        element,
        binding(key),
      ]);
  const targets = new Map();
  for (const [element, pairs] of touchEntries) {
    if (!targets.has(element)) targets.set(element, []);
    for (const pair of pairs) targets.get(element).push(pair);
  }
  integer(Object.keys(neutral).length, 0, CHANNELS, "Action count");
  function clear() {
    activeKeys.clear();
    for (const [id, { element }] of pointers) {
      try {
        if (element.hasPointerCapture?.(id)) element.releasePointerCapture(id);
      } catch {
        /* The browser may already have ended the pointer. */
      }
    }
    pointers.clear();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    clear();
    for (const [source, type, handler] of listeners)
      source.removeEventListener(type, handler);
    listeners.length = 0;
  }
  function on(source, type, handler) {
    if (
      typeof source?.addEventListener !== "function" ||
      typeof source.removeEventListener !== "function"
    )
      throw new TypeError("Expected event target for " + type);
    source.addEventListener(type, handler);
    listeners.push([source, type, handler]);
  }
  const enabled = () => !disposed && focused && !doc?.hidden;
  const release = (e) => pointers.delete(e.pointerId);
  try {
    on(target, "blur", () => {
      focused = false;
      clear();
    });
    on(target, "focus", () => {
      focused = true;
    });
    if (doc) on(doc, "visibilitychange", clear);
    on(target, "keydown", (e) => {
      if (
        !enabled() ||
        !keyboard.has(e.code) ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target?.isContentEditable ||
        e.target?.closest?.("input,select,textarea,button")
      )
        return;
      if (preventDefault) e.preventDefault();
      if (!e.repeat) activeKeys.add(e.code);
    });
    on(target, "keyup", (e) => activeKeys.delete(e.code));
    on(target, "pointerup", release);
    on(target, "pointercancel", release);
    for (const [element, pairs] of targets) {
      on(element, "pointerdown", (e) => {
        if (!enabled() || e.button !== 0 || pointers.size >= 32) return;
        if (preventDefault) e.preventDefault();
        pointers.set(e.pointerId, { element, pairs });
        try {
          element.setPointerCapture?.(e.pointerId);
        } catch {
          /* Window release remains active. */
        }
      });
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
        on(element, type, release);
    }
  } catch (error) {
    dispose();
    throw error;
  }
  function poll() {
    const values = { ...neutral };
    if (!enabled()) return values;
    function add(pairs, strength) {
      for (const [name, weight] of pairs) values[name] += strength * weight;
    }
    for (const code of activeKeys) add(keyboard.get(code), 1);
    for (const { pairs } of pointers.values()) add(pairs, 1);
    if (digital.size || analog.size) {
      let pad;
      try {
        pad = target.navigator?.getGamepads?.()?.[gamepad];
      } catch {
        /* Permissions policy may block access. */
      }
      if (pad && pad.connected !== false) {
        for (const [index, pairs] of digital) {
          const button = pad.buttons?.[index];
          const value = button?.value ?? (button?.pressed ? 1 : 0);
          if (Number.isFinite(value)) add(pairs, Math.max(0, clamp(value)));
        }
        for (const [index, pairs] of analog) {
          const v = pad.axes?.[index];
          if (Number.isFinite(v) && Math.abs(v) > deadzone)
            add(
              pairs,
              (Math.sign(v) * (Math.min(1, Math.abs(v)) - deadzone)) /
                (1 - deadzone),
            );
        }
      }
    }
    for (const name of Object.keys(values)) values[name] = clamp(values[name]);
    return values;
  }
  return Object.assign(poll, { dispose });
}
