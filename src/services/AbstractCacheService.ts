import { NotionClient } from '@oliverlorenz/lib-notion';
import { createHash } from 'crypto';
import { CacheServiceInterface } from '../types/CacheServiceInterface';

export abstract class AbstractCacheService implements CacheServiceInterface {
  protected getKey(fnName: string, params: any): string {
    const hash = createHash('sha256');
    hash.update(`${fnName}_${JSON.stringify(params)}`);
    return hash.digest('hex');
  }

  abstract cachedPromise<F extends (args: A) => any, A = any>(fn: F, args: A): Promise<any>;
}
