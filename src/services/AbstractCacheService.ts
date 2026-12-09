import { createHash } from 'crypto';
import { CacheServiceInterface } from '../types/CacheServiceInterface.js';

export abstract class AbstractCacheService implements CacheServiceInterface {
  protected getKey(fnName: string, params: any): string {
    const hash = createHash('sha256');
    hash.update(`${fnName}_${JSON.stringify(params)}`);
    return hash.digest('hex');
  }

  public abstract cachedPromise<F extends (args: A) => Promise<any>, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>>;

  public abstract clear(): void;
}
