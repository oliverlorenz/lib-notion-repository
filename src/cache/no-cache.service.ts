import { AbstractCacheService } from './abstract-cache.service.js';

export class NoCacheService extends AbstractCacheService {
  public cachedPromise<F extends (args: A) => any, A = any>(fn: F, args: A): ReturnType<F> {
    return fn(args);
  }

  public clear(): void {
    return;
  }
}
