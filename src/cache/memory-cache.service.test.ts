import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MemoryCacheService } from './memory-cache.service.js';

describe('MemoryCacheService', () => {
  let memoryCacheService: MemoryCacheService;

  beforeEach(() => {
    memoryCacheService = new MemoryCacheService();
  });

  it('should call the function and cache the result if not already cached', async () => {
    const mockFn = vi.fn(async (arg: number) => arg * 2);
    const result = await memoryCacheService.cachedPromise(mockFn, 5);

    expect(mockFn).toHaveBeenCalledTimes(1);
    expect(result).toBe(10);

    // Call again with the same arguments to check if it uses the cache
    const cachedResult = await memoryCacheService.cachedPromise(mockFn, 5);
    expect(mockFn).toHaveBeenCalledTimes(1); // Should not call the function again
    expect(cachedResult).toBe(10);
  });

  it('should call the function again if the arguments are different', async () => {
    const mockFn = vi.fn(async (arg: number) => arg * 2);
    const result1 = await memoryCacheService.cachedPromise(mockFn, 5);
    const result2 = await memoryCacheService.cachedPromise(mockFn, 10);

    expect(mockFn).toHaveBeenCalledTimes(2);
    expect(result1).toBe(10);
    expect(result2).toBe(20);
  });

  it('should clear the cache when clear is called', async () => {
    const mockFn = vi.fn(async (arg: number) => arg * 2);

    // Cache a value
    await memoryCacheService.cachedPromise(mockFn, 5);
    expect(mockFn).toHaveBeenCalledTimes(1);

    // Clear the cache
    memoryCacheService.clear();

    // Call again with the same arguments to check if the cache was cleared
    const result = await memoryCacheService.cachedPromise(mockFn, 5);
    expect(mockFn).toHaveBeenCalledTimes(2); // Should call the function again
    expect(result).toBe(10);
  });
});
