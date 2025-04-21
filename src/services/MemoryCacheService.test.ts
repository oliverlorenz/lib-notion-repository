import { MemoryCacheService } from './MemoryCacheService';

describe('MemoryCacheService', () => {
  let memoryCacheService: MemoryCacheService;

  beforeEach(() => {
    memoryCacheService = new MemoryCacheService();
  });

  it('should call the function and cache the result if not already cached', async () => {
    const mockFn = jest.fn(async (arg: number) => arg * 2);
    const arg = 5;

    const result = await memoryCacheService.cachedPromise(mockFn, arg);
    expect(mockFn).toHaveBeenCalledTimes(1);
    expect(mockFn).toHaveBeenCalledWith(arg);
    expect(result).toBe(10);

    // Call again to ensure the cached value is returned
    const cachedResult = await memoryCacheService.cachedPromise(mockFn, arg);

    expect(mockFn).toHaveBeenCalledTimes(1); // Function should not be called again
    expect(cachedResult).toBe(10);
  });

  it('should return the cached value if it exists', async () => {
    const mockFn = jest.fn(async (arg: string) => `Hello, ${arg}`);
    const arg = 'World';

    // First call to cache the result
    await memoryCacheService.cachedPromise(mockFn, arg);

    // Second call to retrieve the cached result
    const cachedResult = await memoryCacheService.cachedPromise(mockFn, arg);

    expect(mockFn).toHaveBeenCalledTimes(1); // Function should not be called again
    expect(cachedResult).toBe('Hello, World');
  });
});
