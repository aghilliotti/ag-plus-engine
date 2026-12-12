export class ResourceCache<K = string, T = unknown> {
  constructor(budget: number);
  readonly size: number;
  readonly bytes: number;
  readonly budget: number;
  has(key: K): boolean;
  get(key: K): T | undefined;
  add(key: K, resource: T, bytes: number, dispose: (resource: T) => void): T;
  delete(key: K): boolean;
  clear(): void;
}
