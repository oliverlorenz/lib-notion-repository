export interface CacheServiceInterface {
  cachedPromise<F extends (args: A) => Promise<any>, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>>;

  clear(): void;
}
