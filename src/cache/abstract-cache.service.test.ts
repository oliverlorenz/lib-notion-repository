import { beforeEach, describe, expect, it, test, vi } from 'vitest';

import { AbstractCacheService } from './abstract-cache.service.js';

export class AbstractCacheServiceTest extends AbstractCacheService {
  constructor() {
    super();
  }

  public async cachedPromise<F extends (args: A) => any, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>> {
    return fn(args);
  }

  public clear(): void {
    // No-op for test
  }
}

describe('AbstractCacheService', () => {
  let service: AbstractCacheServiceTest;

  beforeEach(() => {
    service = new AbstractCacheServiceTest();
  });

  it('should generate a consistent key for the same function name and parameters', () => {
    const key1 = service['getKey']('testFunction', { param1: 'value1' });
    const key2 = service['getKey']('testFunction', { param1: 'value1' });
    expect(key1).toBe(key2);
  });

  it('should generate different keys for different function names or parameters', () => {
    const key1 = service['getKey']('testFunction', { param1: 'value1' });
    const key2 = service['getKey']('anotherFunction', { param1: 'value1' });
    expect(key1).not.toBe(key2);
  });

  it('should execute the provided function with the given arguments in cachedPromise', async () => {
    const mockFn = vi.fn((args) => args * 2);
    const result = await service.cachedPromise(mockFn, 5);
    expect(result).toBe(10);
    expect(mockFn).toHaveBeenCalledWith(5);
  });

  it('should handle async functions in cachedPromise', async () => {
    const asyncFn = async (args: number): Promise<number> => args + 3;
    const result = await service.cachedPromise(asyncFn, 7);
    expect(result).toBe(10);
  });

  it('should handle edge cases for getKey with empty parameters', () => {
    const key = service['getKey']('testFunction', {});
    expect(typeof key).toBe('string');
    expect(key).toHaveLength(64); // SHA-256 hash length
  });
});
