import { beforeEach, describe, expect, test } from 'vitest';

import { BetterNodeCache } from './better-node-cache.js';

describe('BetterNodeCache', () => {
  let cache: BetterNodeCache;

  beforeEach(() => {
    cache = new BetterNodeCache();
  });

  test('should return value if key exists', () => {
    const key = 'testKey';
    const value = 'testValue';
    cache.set(key, value);

    const result = cache.getOrFail<string>(key);
    expect(result).toBe(value);
  });

  test('should throw error if key does not exist', () => {
    const key = 'nonExistentKey';

    expect(() => cache.getOrFail<string>(key)).toThrowError(`cachekey "${key}" is empty`);
  });
});
