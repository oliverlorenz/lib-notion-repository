import { AbstractCacheService } from './AbstractCacheService';
import { create, Cache } from 'node-file-cache';

export class FileCacheService extends AbstractCacheService {
  private cache: Cache;

  constructor(cacheFile: string | undefined) {
    super();
    this.cache = create({
      file: cacheFile,
    });
  }

  public async cachedPromise<F extends (args: A) => any, A = any>(fn: F, args: A) {
    const cacheKey = this.getKey(fn.name, args);
    if (!this.cache.get(cacheKey)) {
      const result = await fn(args);
      this.cache.set(cacheKey, result);
      return result;
    }
    return this.cache.get(cacheKey);
  }
}
