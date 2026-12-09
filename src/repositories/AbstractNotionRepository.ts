import type { NotionClient } from '@oliverlorenz/lib-notion';
import {
  type NotionRepositoryCreateProperties,
  type NotionRepositoryFilter,
  type NotionRepositoryInterface,
  type NotionRepositoryResponse,
  type NotionRepositoryUpdateProperties,
  type NotionRepositoryUpdateResponse,
  type NotionRepositoryResponseOrNull,
  NotionRepositorySelectStrategyEnum,
  CacheServiceInterface,
} from '../types';
import type {
  CreatePageResponse,
  GetPageResponse,
  UpdatePageResponse,
} from '@notionhq/client/build/src/api-endpoints';
import { NoCacheService } from '../services/NoCacheService';
import { NotionConverter } from 'notion-to-md';

export abstract class AbstractNotionRepository implements NotionRepositoryInterface {
  constructor(
    protected readonly notionClient: NotionClient,
    protected databaseId: string,
    protected titleKey: string,
    protected readonly cacheService: CacheServiceInterface = new NoCacheService(),
  ) {}

  public async getById(id: string): Promise<GetPageResponse> {
    return this.cacheService.cachedPromise(this.notionClient.pages.retrieve, {
      page_id: id,
    });
  }

  public async getByIdOrFail(id: string): Promise<GetPageResponse> {
    const result = await this.getById(id);
    if (!result) {
      throw new Error('could not be found');
    }
    return result;
  }

  public async getByTitle(searchName: string): Promise<NotionRepositoryResponseOrNull> {
    const queryResponse = await this.cacheService.cachedPromise(this.notionClient.databases.query, {
      database_id: this.databaseId,
      filter: {
        and: [
          {
            property: this.titleKey,
            title: {
              equals: searchName,
            },
          },
        ],
      },
    });
    if (queryResponse.results.length === 0) {
      return null;
    }
    return queryResponse.results[0];
  }

  public async getByTitleOrFail(name: string): Promise<NotionRepositoryResponse> {
    const queryResponse = await this.getByTitle(name);
    if (!queryResponse) {
      throw new Error(`nothing found with name "${name}"`);
    }
    return queryResponse;
  }

  public async create(
    properties: NotionRepositoryCreateProperties = {},
  ): Promise<CreatePageResponse> {
    return this.notionClient.pages.create({
      parent: {
        type: 'database_id',
        database_id: this.databaseId,
      },
      // @ts-ignore
      properties,
    });
  }

  public async createByName(
    name: string,
    properties: NotionRepositoryCreateProperties = {},
  ): Promise<CreatePageResponse> {
    const response = await this.create({
      ...properties,
      Name: {
        type: 'title',
        title: [
          {
            text: {
              content: name,
            },
          },
        ],
      },
    });
    this.cacheService.clear();
    return response;
  }

  public async getByNameOrCreate(
    searchName: string,
    properties: NotionRepositoryCreateProperties = {},
  ): Promise<CreatePageResponse | UpdatePageResponse> {
    const potentialExisting = await this.getByTitle(searchName);
    if (potentialExisting !== null) {
      return this.update(potentialExisting.id, properties);
    }

    return this.createByName(searchName, properties);
  }

  public async update(
    pageId: string,
    properties: NotionRepositoryUpdateProperties,
  ): Promise<UpdatePageResponse> {
    // @ts-ignore
    const response = await this.notionClient.pages.update({ page_id: pageId, properties });
    this.cacheService.clear();
    return response;
  }

  public async count(filter?: NotionRepositoryFilter): Promise<number> {
    const list = await this.list(filter);
    return list.length;
  }

  public async list(
    filter?: NotionRepositoryFilter,
    start_cursor?: string,
  ): Promise<NotionRepositoryResponse[]> {
    let data: NotionRepositoryResponse[] = [];
    const query = {
      database_id: this.databaseId,
      start_cursor,
      filter,
    };
    const { results, has_more, next_cursor } = await this.cacheService.cachedPromise(
      this.notionClient.databases.query,
      query,
    );
    data = data.concat(results);

    if (has_more) {
      data = data.concat(await this.list(filter, next_cursor || undefined));
    }
    return data;
  }

  public async first(filter?: NotionRepositoryFilter): Promise<NotionRepositoryResponse | null> {
    const list = await this.list(filter);
    const result = list[0];
    if (!result) {
      return null;
    }
    return result;
  }

  public async firstOrFail(filter?: NotionRepositoryFilter): Promise<NotionRepositoryResponse> {
    const result = await this.first(filter);
    if (!result) {
      throw new Error('could not select first element because result was empty');
    }
    return result;
  }

  public async findOne(
    filter?: NotionRepositoryFilter,
    strategy: NotionRepositorySelectStrategyEnum = NotionRepositorySelectStrategyEnum.FIRST,
  ): Promise<NotionRepositoryResponse | null> {
    switch (strategy) {
      case NotionRepositorySelectStrategyEnum.FIRST:
        return this.first(filter);
      case NotionRepositorySelectStrategyEnum.RANDOM:
        return this.random(filter);
      default:
        throw new Error(`unknown select strategy "${strategy}"`);
    }
  }

  public async findOneOrFail(
    filter?: NotionRepositoryFilter,
    strategy: NotionRepositorySelectStrategyEnum = NotionRepositorySelectStrategyEnum.FIRST,
  ): Promise<NotionRepositoryResponse> {
    const result = await this.findOne(filter, strategy);
    if (!result) {
      throw new Error('could not select element because result was empty');
    }
    return result;
  }

  public async random(filter?: NotionRepositoryFilter): Promise<NotionRepositoryResponse | null> {
    const list = await this.list(filter);
    let result = list[this.randomBetween(0, list.length)];
    if (!result) {
      return null;
    }
    return result;
  }

  public async randomOrFail(filter?: NotionRepositoryFilter): Promise<NotionRepositoryResponse> {
    const result = await this.random(filter);
    if (!result) {
      throw new Error('could not select random element because result was empty');
    }
    return result;
  }

  private randomBetween(min: number, max: number): number {
    // min and max included
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  public async deleteById(id: string): Promise<NotionRepositoryUpdateResponse> {
    const response = await this.notionClient.pages.update({
      page_id: id,
      archived: true,
    });
    this.cacheService.clear();
    return response;
  }

  public async listByIdList(idList: string[]): Promise<NotionRepositoryResponse[]> {
    const list = await this.list();
    return list.filter((item) => idList.includes(item.id));
  }

  async renderPage(id: string): Promise<string> {
    const n2m = new NotionConverter(this.notionClient);
    const result = await n2m.convert(id);
    return result.content;
  }

  async renderDatabase(): Promise<string> {
    const n2m = new NotionConverter(this.notionClient);
    const result = await n2m.convert(this.databaseId);
    return result.content;
  }
}
