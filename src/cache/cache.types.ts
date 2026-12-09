export interface CacheServiceInterface {
  cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R>;

  clear(): void;
}
