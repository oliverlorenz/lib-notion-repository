import { tmpdir } from 'os';
import { AbstractCacheService } from './AbstractCacheService';
import { create, Cache } from 'node-file-cache';

export class FileCacheService extends AbstractCacheService {
  private cache: Cache;

  constructor(
    cacheName: string,
    cacheFilePath: string = `${tmpdir()}/lib-notion-repository-file-cache_${cacheName}`,
  ) {
    super();
    this.cache = create({
      file: cacheFilePath,
    });
  }

  public async cachedPromise<F extends (args: A) => Promise<any>, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>> {
    const cacheKey = this.getKey(fn.name, args);
    if (!this.cache.get(cacheKey)) {
      const result = await fn(args);
      this.cache.set(cacheKey, result);
    }
    return this.cache.get(cacheKey);
  }

  public clear(): void {
    this.cache.clear();
  }
}
