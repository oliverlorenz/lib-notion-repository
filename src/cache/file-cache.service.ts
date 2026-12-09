import { existsSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { AbstractCacheService } from './abstract-cache.service.js';

interface FileCacheRecord {
  val: unknown;
  expiresAt: number;
}

type FileCacheStore = Record<string, FileCacheRecord>;

const DEFAULT_LIFE_IN_SECONDS = 3600;

export class FileCacheService extends AbstractCacheService {
  constructor(
    cacheName: string,
    private readonly cacheFilePath: string = `${tmpdir()}/lib-notion-repository-file-cache_${cacheName}`,
    private readonly lifeInSeconds: number = DEFAULT_LIFE_IN_SECONDS,
  ) {
    super();
  }

  public async cachedPromise<F extends (args: A) => Promise<any>, A = any>(
    fn: F,
    args: A,
  ): Promise<ReturnType<F>> {
    const cacheKey = this.getKey(fn.name, args);
    const store = this.read();
    const record = store[cacheKey];
    if (record !== undefined && record.expiresAt > Date.now()) {
      return record.val as ReturnType<F>;
    }

    const result = await fn(args);
    store[cacheKey] = { val: result, expiresAt: Date.now() + this.lifeInSeconds * 1000 };
    this.write(store);
    return result;
  }

  public clear(): void {
    this.write({});
  }

  private read(): FileCacheStore {
    if (!existsSync(this.cacheFilePath)) {
      return {};
    }
    try {
      return JSON.parse(readFileSync(this.cacheFilePath, 'utf8')) as FileCacheStore;
    } catch {
      return {};
    }
  }

  private write(store: FileCacheStore): void {
    writeFileSync(this.cacheFilePath, JSON.stringify(store));
  }
}
