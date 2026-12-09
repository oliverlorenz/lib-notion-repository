import { existsSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { AbstractCacheService } from './abstract-cache.service.js';

interface FileCacheRecord {
  val: unknown;
  expiresAt: number;
}

type FileCacheStore = Partial<Record<string, FileCacheRecord>>;

const DEFAULT_LIFE_IN_SECONDS = 3600;

export class FileCacheService extends AbstractCacheService {
  constructor(
    cacheName: string,
    private readonly cacheFilePath: string = `${tmpdir()}/lib-notion-repository-file-cache_${cacheName}`,
    private readonly lifeInSeconds: number = DEFAULT_LIFE_IN_SECONDS,
  ) {
    super();
  }

  public async cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R> {
    const cacheKey = this.getKey(fn.name, args);
    const store = this.read();
    const record = store[cacheKey];
    if (record !== undefined && record.expiresAt > Date.now()) {
      return record.val as R;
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
