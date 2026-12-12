// Byte-bounded residency. A single active resource larger than the budget
// remains usable until the next insertion. Disposal is synchronous.
export class ResourceCache {
  #items = new Map();
  #bytes = 0;
  #budget;
  #lastKey = Symbol();
  constructor(budget) {
    if (!Number.isSafeInteger(budget) || budget < 1)
      throw RangeError("Expected a positive byte budget");
    this.#budget = budget;
  }
  get bytes() {
    return this.#bytes;
  }
  get size() {
    return this.#items.size;
  }
  get budget() {
    return this.#budget;
  }
  has(key) {
    return this.#items.has(key);
  }
  get(key) {
    const entry = this.#items.get(key);
    if (!entry) return;
    // A read of the current frame's mesh should not churn the Map.
    if (this.#lastKey !== key) {
      this.#items.delete(key);
      this.#items.set(key, entry);
      this.#lastKey = key;
    }
    return entry.resource;
  }
  add(key, resource, bytes, dispose) {
    if (this.#items.has(key)) throw Error("Resource already resident");
    if (resource == null || typeof dispose !== "function")
      throw TypeError("Expected a resource and a disposal callback");
    if (!Number.isSafeInteger(bytes) || bytes < 1)
      throw RangeError("Expected a positive resource size");
    while (this.size && this.#bytes > this.#budget - bytes)
      this.delete(this.#items.keys().next().value);
    this.#items.set(key, { resource, bytes, dispose });
    this.#lastKey = key;
    this.#bytes += bytes;
    return resource;
  }
  delete(key) {
    const entry = this.#items.get(key);
    if (!entry) return false;
    this.#items.delete(key);
    if (Object.is(this.#lastKey, key) || this.#lastKey === key)
      this.#lastKey = Symbol();
    this.#bytes -= entry.bytes;
    entry.dispose(entry.resource);
    return true;
  }
  clear() {
    const errors = [];
    for (const key of [...this.#items.keys()]) {
      try {
        this.delete(key);
      } catch (error) {
        errors.push(error);
      }
    }
    if (errors.length)
      throw new AggregateError(errors, "Resource disposal failed");
  }
}
