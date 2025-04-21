import { NotionClient } from '@oliverlorenz/lib-notion';
import { BetterNodeCache } from '../helper';
import { AbstractCacheService } from './AbstractCacheService';

export class MemoryCacheService extends AbstractCacheService {
  private cache: BetterNodeCache;

  constructor() {
    super();
    this.cache = new BetterNodeCache();
  }

  public async cachedPromise<F extends (args: A) => any, A = any>(fn: F, args: A) {
    const cacheKey = this.getKey(fn.name, args);
    if (!this.cache.has(cacheKey)) {
      const result = await fn(args);
      this.cache.set(cacheKey, result);
      return result;
    }
    return this.cache.getOrFail(cacheKey);
  }
}
