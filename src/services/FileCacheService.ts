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

  public async cachedPromise<F extends (args: A) => Promise<any>, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>> {
    const cacheKey = this.getKey(fn.name, args);
    if (!this.cache.get(cacheKey)) {
      return fn(args).then((res) => {
        this.cache.set(cacheKey, res);
        return res;
      });
    }
    return Promise.resolve(this.cache.get(cacheKey));
  }
}
