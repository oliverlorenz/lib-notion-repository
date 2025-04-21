export interface CacheServiceInterface {
  cachedPromise<F extends (args: A) => any, A = any>(fn: F, args: A): Promise<any>;
}
