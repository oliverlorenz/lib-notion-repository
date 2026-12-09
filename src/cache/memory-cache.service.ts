import { BetterNodeCache } from './better-node-cache.js';
import { AbstractCacheService } from './abstract-cache.service.js';

export class MemoryCacheService extends AbstractCacheService {
  private readonly cache = new BetterNodeCache();

  public async cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R> {
    const cacheKey = this.getKey(fn.name, args);
    if (!this.cache.has(cacheKey)) {
      const result = await fn(args);
      this.cache.set(cacheKey, result);
      return result;
    }
    return this.cache.getOrFail<R>(cacheKey);
  }

  public clear(): void {
    this.cache.flushAll();
  }
}
