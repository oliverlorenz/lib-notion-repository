import { NoCacheService } from './NoCacheService';
import { NotionClient } from '@oliverlorenz/lib-notion';

describe('NoCacheService', () => {
  let noCacheService: NoCacheService;

  beforeEach(() => {
    noCacheService = new NoCacheService();
  });

  describe('cachedPromise', () => {
    it('should call the provided function with the given arguments and return the result', async () => {
      const mockFn = jest.fn((args: number) => args * 2);
      const args = 5;

      const result = await noCacheService.cachedPromise(mockFn, args);

      expect(mockFn).toHaveBeenCalledWith(args);
      expect(result).toBe(10);
    });

    it('should handle async functions correctly', async () => {
      const mockFn = jest.fn(async (args: string) => `Hello, ${args}`);
      const args = 'World';

      const result = await noCacheService.cachedPromise(mockFn, args);

      expect(mockFn).toHaveBeenCalledWith(args);
      expect(result).toBe('Hello, World');
    });

    it('should propagate errors thrown by the provided function', async () => {
      const mockFn = jest.fn(() => {
        throw new Error('Test error');
      });

      await expect(noCacheService.cachedPromise(mockFn, null)).rejects.toThrow('Test error');
    });
  });
});
