import { FileCacheService } from './FileCacheService';

describe('FileCacheService', () => {
  let fileCacheService: FileCacheService;

  beforeEach(() => {
    fileCacheService = new FileCacheService('testCache');
  });

  afterEach(() => {
    fileCacheService.clear();
  });

  it('should cache the result of a promise and return the cached value on subsequent calls', async () => {
    const mockFn = jest.fn(async (x: number) => x * 2);

    const result1 = await fileCacheService.cachedPromise(mockFn, 5);
    const result2 = await fileCacheService.cachedPromise(mockFn, 5);

    expect(result1).toBe(10);
    expect(result2).toBe(10);
    expect(mockFn).toHaveBeenCalledTimes(1); // Ensure the function is only called once
  });

  it('should call the function again if the arguments are different', async () => {
    const mockFn = jest.fn(async (x: number) => x * 2);

    const result1 = await fileCacheService.cachedPromise(mockFn, 5);
    const result2 = await fileCacheService.cachedPromise(mockFn, 10);

    expect(result1).toBe(10);
    expect(result2).toBe(20);
    expect(mockFn).toHaveBeenCalledTimes(2); // Ensure the function is called twice with different arguments
  });

  it('should handle asynchronous functions correctly', async () => {
    const mockFn = jest.fn(async (x: number) => {
      return new Promise((resolve) => setTimeout(() => resolve(x * 2), 100));
    });

    const result1 = await fileCacheService.cachedPromise(mockFn, 5);
    const result2 = await fileCacheService.cachedPromise(mockFn, 5);

    expect(result1).toBe(10);
    expect(result2).toBe(10);
    expect(mockFn).toHaveBeenCalledTimes(1); // Ensure the function is only called once
  });

  it('should return undefined if the function returns undefined', async () => {
    const mockFn = jest.fn(async () => undefined);

    const result = await fileCacheService.cachedPromise(mockFn, null);

    expect(result).toBeUndefined();
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});
