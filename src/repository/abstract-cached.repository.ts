import type { NotionClient } from '@oliverlorenz/lib-notion';
import type {
  NotionCreateResponse,
  NotionRepositoryCreateProperties,
  NotionRepositoryFilter,
  NotionRepositoryResponse,
  NotionRepositoryUpdateProperties,
  NotionRepositoryUpdateResponse,
} from './repository.types.js';
import { AbstractNotionRepository } from './abstract-notion.repository.js';
import { BetterNodeCache } from '../cache/index.js';

export abstract class AbstractCachedRepository extends AbstractNotionRepository {
  private cache: BetterNodeCache;

  constructor(notionClient: NotionClient, databaseId: string, titleKey: string) {
    super(notionClient, databaseId, titleKey);
    this.cache = new BetterNodeCache();
  }

  public async list(
    filter?: NotionRepositoryFilter,
    start_cursor?: string,
    forceFresh = false,
  ): Promise<NotionRepositoryResponse[]> {
    const cacheKey = JSON.stringify({ filter, start_cursor });
    if (forceFresh || !this.cache.has(cacheKey)) {
      this.cache.set(cacheKey, await super.list(filter, start_cursor));
    }
    return this.cache.getOrFail<NotionRepositoryResponse[]>(cacheKey);
  }

  public create(properties?: NotionRepositoryCreateProperties): Promise<NotionCreateResponse> {
    this.cache.flushAll();
    return super.create(properties);
  }

  public update(
    pageId: string,
    properties: NotionRepositoryUpdateProperties,
  ): Promise<NotionRepositoryUpdateResponse> {
    this.cache.flushAll();
    return super.update(pageId, properties);
  }
}
