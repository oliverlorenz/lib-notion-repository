import { NotionClient } from '@oliverlorenz/lib-notion';
import { AbstractCacheService } from './AbstractCacheService';

export class NoCacheService extends AbstractCacheService {
  public async cachedPromise<F extends (args: A) => any, A = any>(fn: F, args: A) {
    return fn(args);
  }
}
