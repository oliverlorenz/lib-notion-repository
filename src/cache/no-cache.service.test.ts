import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NoCacheService } from './no-cache.service.js';

describe('NoCacheService', () => {
  let noCacheService: NoCacheService;

  beforeEach(() => {
    noCacheService = new NoCacheService();
  });

  describe('cachedPromise', () => {
    it('should call the provided function with the given arguments and return its result', async () => {
      const mockFn = vi.fn(async (x: number) => x * 2);
      const args = 5;

      const result = await noCacheService.cachedPromise(mockFn, args);

      expect(mockFn).toHaveBeenCalledWith(args);
      expect(result).toBe(10);
    });

    it('should work with asynchronous functions', async () => {
      const mockAsyncFn = vi.fn(async (x: number) => x + 3);
      const args = 7;

      const result = await noCacheService.cachedPromise(mockAsyncFn, args);

      expect(mockAsyncFn).toHaveBeenCalledWith(args);
      expect(result).toBe(10);
    });

    it('should handle functions with no arguments', async () => {
      const mockFn = vi.fn(async () => 'no args');

      const result = await noCacheService.cachedPromise(mockFn, undefined);

      expect(mockFn).toHaveBeenCalled();
      expect(result).toBe('no args');
    });

    describe('clear', () => {
      it('should not throw an error when called', () => {
        expect(() => noCacheService.clear()).not.toThrow();
      });

      it('should perform no operation', () => {
        const result = noCacheService.clear();
        expect(result).toBeUndefined();
      });
    });
  });
});
