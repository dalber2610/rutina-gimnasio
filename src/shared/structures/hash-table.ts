interface Entry<V> {
  key: string;
  value: V;
}

const MAX_LOAD_FACTOR = 0.75;

export class HashTable<V> {
  #buckets: Array<Entry<V>[]>;
  #size = 0;

  constructor(initialCapacity = 16) {
    this.#buckets = Array.from({ length: initialCapacity }, () => []);
  }

  get size(): number {
    return this.#size;
  }

  get capacity(): number {
    return this.#buckets.length;
  }

  #hash(key: string): number {
   let hash = 0;
   for (let i = 0; i < key.length; i += 1) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
  return hash % this.#buckets.length;
  }

  #rehash(): void {
    const oldBuckets = this.#buckets;
    this.#buckets = Array.from({ length: oldBuckets.length * 2 }, () => []);
    this.#size = 0;

    for (const bucket of oldBuckets) {
      for (const entry of bucket) {
        this.set(entry.key, entry.value);
      }
    }
  }

  set(key: string, value: V): void {
    const bucket = this.#buckets[this.#hash(key)];
    if (!bucket) return;

    const existing = bucket.find((entry) => entry.key === key);
    if (existing) {
      existing.value = value;
      return;
    }

    bucket.push({ key, value });
    this.#size += 1;

    if (this.#size / this.#buckets.length > MAX_LOAD_FACTOR) {
      this.#rehash();
    }
  }


  get(key: string): V | undefined {
  const bucket = this.#buckets[this.#hash(key)];
  return bucket?.find((entry) => entry.key === key)?.value;
  }

  has(key: string): boolean {
  const bucket = this.#buckets[this.#hash(key)];
  return bucket?.some((entry) => entry.key === key) ?? false;
  }

  delete(key: string): boolean {
    const bucket = this.#buckets[this.#hash(key)];
    if (!bucket) return false;

    const index = bucket.findIndex((entry) => entry.key === key);
    if (index === -1) return false;

    bucket.splice(index, 1);
    this.#size -= 1;
    return true;
  }

  }