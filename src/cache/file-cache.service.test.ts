import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { FileCacheService } from './file-cache.service.js';

describe('FileCacheService', () => {
  let fileCacheService: FileCacheService;

  beforeEach(() => {
    fileCacheService = new FileCacheService('testCache');
  });

  afterEach(() => {
    fileCacheService.clear();
  });

  it('should cache the result of a promise and return the cached value on subsequent calls', async () => {
    const mockFn = vi.fn(async (x: number) => x * 2);

    const result1 = await fileCacheService.cachedPromise(mockFn, 5);
    const result2 = await fileCacheService.cachedPromise(mockFn, 5);

    expect(result1).toBe(10);
    expect(result2).toBe(10);
    expect(mockFn).toHaveBeenCalledTimes(1); // Ensure the function is only called once
  });

  it('should call the function again if the arguments are different', async () => {
    const mockFn = vi.fn(async (x: number) => x * 2);

    const result1 = await fileCacheService.cachedPromise(mockFn, 5);
    const result2 = await fileCacheService.cachedPromise(mockFn, 10);

    expect(result1).toBe(10);
    expect(result2).toBe(20);
    expect(mockFn).toHaveBeenCalledTimes(2); // Ensure the function is called twice with different arguments
  });

  it('should handle asynchronous functions correctly', async () => {
    const mockFn = vi.fn(async (x: number) => {
      return new Promise((resolve) => setTimeout(() => resolve(x * 2), 100));
    });

    const result1 = await fileCacheService.cachedPromise(mockFn, 5);
    const result2 = await fileCacheService.cachedPromise(mockFn, 5);

    expect(result1).toBe(10);
    expect(result2).toBe(10);
    expect(mockFn).toHaveBeenCalledTimes(1); // Ensure the function is only called once
  });

  it('should return undefined if the function returns undefined', async () => {
    const mockFn = vi.fn(async () => undefined);

    const result = await fileCacheService.cachedPromise(mockFn, null);

    expect(result).toBeUndefined();
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});

describe('FileCacheService storage', () => {
  const cacheFilePath = join(tmpdir(), `lib-notion-repository-file-cache-test_${process.pid}`);

  afterEach(() => {
    rmSync(cacheFilePath, { force: true });
  });

  it('should work when the cache file does not exist yet', async () => {
    rmSync(cacheFilePath, { force: true });
    const service = new FileCacheService('storage', cacheFilePath);
    const mockFn = vi.fn(async (x: number) => x + 1);

    expect(await service.cachedPromise(mockFn, 1)).toBe(2);
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('should persist entries across instances using the same file', async () => {
    const mockFn = vi.fn(async (x: number) => x + 1);

    await new FileCacheService('storage', cacheFilePath).cachedPromise(mockFn, 1);
    const result = await new FileCacheService('storage', cacheFilePath).cachedPromise(mockFn, 1);

    expect(result).toBe(2);
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('should call the function again once an entry has expired', async () => {
    const service = new FileCacheService('storage', cacheFilePath, 0);
    const mockFn = vi.fn(async (x: number) => x + 1);

    await service.cachedPromise(mockFn, 1);
    await service.cachedPromise(mockFn, 1);

    expect(mockFn).toHaveBeenCalledTimes(2);
  });

  it('should treat an unreadable cache file as empty', async () => {
    writeFileSync(cacheFilePath, 'not json');
    const service = new FileCacheService('storage', cacheFilePath);
    const mockFn = vi.fn(async (x: number) => x + 1);

    expect(await service.cachedPromise(mockFn, 1)).toBe(2);
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});
