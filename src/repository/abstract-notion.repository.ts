import type { NotionClient } from '@oliverlorenz/lib-notion';
import { APIErrorCode } from '@notionhq/client';
import {
  type NotionRepositoryCreateProperties,
  type NotionRepositoryFilter,
  type NotionRepositoryInterface,
  type NotionRepositoryResponse,
  type NotionRepositoryUpdateProperties,
  type NotionRepositoryUpdateResponse,
  NotionRepositorySelectStrategyEnum,
} from './repository.types.js';
import type {
  CreatePageResponse,
  GetPageResponse,
  UpdatePageResponse,
} from '@notionhq/client/build/src/api-endpoints.js';
import { type CacheServiceInterface, NoCacheService } from '../cache/index.js';

const isObjectNotFoundError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === APIErrorCode.ObjectNotFound;

export abstract class AbstractNotionRepository implements NotionRepositoryInterface {
  constructor(
    protected readonly notionClient: NotionClient,
    protected databaseId: string,
    protected titleKey: string,
    protected readonly cacheService: CacheServiceInterface = new NoCacheService(),
  ) {}

  public async getById(id: string): Promise<GetPageResponse | undefined> {
    try {
      return await this.cacheService.cachedPromise(this.notionClient.pages.retrieve, {
        page_id: id,
      });
    } catch (error) {
      if (isObjectNotFoundError(error)) {
        return undefined;
      }
      throw error;
    }
  }

  public async getByIdOrFail(id: string): Promise<GetPageResponse> {
    const result = await this.getById(id);
    if (result === undefined) {
      throw new Error(`could not find entry with id "${id}"`);
    }
    return result;
  }

  public async getByTitle(searchName: string): Promise<NotionRepositoryResponse | undefined> {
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
    return queryResponse.results.at(0);
  }

  public async getByTitleOrFail(name: string): Promise<NotionRepositoryResponse> {
    const result = await this.getByTitle(name);
    if (result === undefined) {
      throw new Error(`nothing found with name "${name}"`);
    }
    return result;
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
    const titleProperty: NotionRepositoryCreateProperties = {
      [this.titleKey]: {
        type: 'title',
        title: [{ text: { content: name } }],
      },
    };
    const response = await this.create({
      ...properties,
      ...titleProperty,
    } as NotionRepositoryCreateProperties);
    this.cacheService.clear();
    return response;
  }

  public async getByNameOrCreate(
    searchName: string,
    properties: NotionRepositoryCreateProperties = {},
  ): Promise<CreatePageResponse | UpdatePageResponse> {
    const potentialExisting = await this.getByTitle(searchName);
    if (potentialExisting !== undefined) {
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
    startCursor?: string,
  ): Promise<NotionRepositoryResponse[]> {
    const query = {
      database_id: this.databaseId,
      start_cursor: startCursor,
      filter,
    };
    const {
      results,
      has_more: hasMore,
      next_cursor: nextCursor,
    } = await this.cacheService.cachedPromise(this.notionClient.databases.query, query);

    if (hasMore) {
      return [...results, ...(await this.list(filter, nextCursor ?? undefined))];
    }
    return results;
  }

  public async first(
    filter?: NotionRepositoryFilter,
  ): Promise<NotionRepositoryResponse | undefined> {
    const list = await this.list(filter);
    return list.at(0);
  }

  public async firstOrFail(filter?: NotionRepositoryFilter): Promise<NotionRepositoryResponse> {
    const result = await this.first(filter);
    if (result === undefined) {
      throw new Error('could not select first element because result was empty');
    }
    return result;
  }

  public async findOne(
    filter?: NotionRepositoryFilter,
    strategy: NotionRepositorySelectStrategyEnum = NotionRepositorySelectStrategyEnum.FIRST,
  ): Promise<NotionRepositoryResponse | undefined> {
    switch (strategy) {
      case NotionRepositorySelectStrategyEnum.FIRST:
        return this.first(filter);
      case NotionRepositorySelectStrategyEnum.RANDOM:
        return this.random(filter);
      default:
        throw new Error(`unknown select strategy "${String(strategy)}"`);
    }
  }

  public async findOneOrFail(
    filter?: NotionRepositoryFilter,
    strategy: NotionRepositorySelectStrategyEnum = NotionRepositorySelectStrategyEnum.FIRST,
  ): Promise<NotionRepositoryResponse> {
    const result = await this.findOne(filter, strategy);
    if (result === undefined) {
      throw new Error('could not select element because result was empty');
    }
    return result;
  }

  public async random(
    filter?: NotionRepositoryFilter,
  ): Promise<NotionRepositoryResponse | undefined> {
    const list = await this.list(filter);
    return list.at(Math.floor(Math.random() * list.length));
  }

  public async randomOrFail(filter?: NotionRepositoryFilter): Promise<NotionRepositoryResponse> {
    const result = await this.random(filter);
    if (result === undefined) {
      throw new Error('could not select random element because result was empty');
    }
    return result;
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
}
