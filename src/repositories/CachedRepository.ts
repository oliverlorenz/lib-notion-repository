import { BetterNodeCache } from "../../../lib/helper";
import { NotionClient } from "../../Notion/types";
import {
  NotionCreateResponse,
  NotionRepositoryCreateProperties,
  NotionRepositoryFilter,
  NotionRepositoryResponse,
  NotionRepositoryUpdateProperties,
  NotionRepositoryUpdateResponse,
} from "../types";
import { AbstractNotionRepository } from "./AbstractNotionRepository";

export abstract class AbstractCachedRepository extends AbstractNotionRepository {
  private cache: BetterNodeCache;

  constructor(
    protected notionClient: NotionClient,
    databaseId: string,
  ) {
    super(notionClient, databaseId);
    this.cache = new BetterNodeCache();
  }

  public async list(
    filter?: NotionRepositoryFilter,
    start_cursor?: string,
    forceFresh: boolean = false,
  ): Promise<NotionRepositoryResponse[]> {
    const cacheKey = JSON.stringify({ filter, start_cursor });
    if (forceFresh || !this.cache.has(cacheKey)) {
      this.cache.set(cacheKey, await super.list(filter, start_cursor));
    }
    return this.cache.getOrFail<NotionRepositoryResponse[]>(cacheKey);
  }

  public create(
    properties?: NotionRepositoryCreateProperties,
  ): Promise<NotionCreateResponse> {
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
