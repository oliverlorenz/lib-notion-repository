import { BetterNodeCache } from '../helper/index.js';
import { AbstractCacheService } from './AbstractCacheService.js';

export class MemoryCacheService extends AbstractCacheService {
  private cache: BetterNodeCache;

  constructor() {
    super();
    this.cache = new BetterNodeCache();
  }

  public async cachedPromise<F extends (args: A) => Promise<any>, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>> {
    const cacheKey = this.getKey(fn.name, args);
    if (!this.cache.has(cacheKey)) {
      const result = await fn(args);
      this.cache.set(cacheKey, result);
      return result;
    }
    return this.cache.getOrFail(cacheKey);
  }

  public clear(): void {
    this.cache.flushAll();
  }
}
