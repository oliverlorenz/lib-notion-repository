import { AbstractCacheService } from './abstract-cache.service.js';

export class NoCacheService extends AbstractCacheService {
  public cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R> {
    return fn(args);
  }

  public clear(): void {
    return;
  }
}
