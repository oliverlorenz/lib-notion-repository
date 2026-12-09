import { createHash } from 'crypto';
import type { CacheServiceInterface } from './cache.types.js';

export abstract class AbstractCacheService implements CacheServiceInterface {
  protected getKey(fnName: string, params: unknown): string {
    const hash = createHash('sha256');
    hash.update(`${fnName}_${JSON.stringify(params)}`);
    return hash.digest('hex');
  }

  public abstract cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R>;

  public abstract clear(): void;
}
