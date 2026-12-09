import type {
  CreatePageParameters,
  CreatePageResponse,
  DatabaseObjectResponse,
  PageObjectResponse,
  PartialDatabaseObjectResponse,
  PartialPageObjectResponse,
  QueryDatabaseParameters,
  UpdatePageParameters,
  UpdatePageResponse,
} from '@notionhq/client/build/src/api-endpoints.js';

export type NotionRepositoryCreateProperties = CreatePageParameters['properties'];

export type NotionRepositoryUpdateProperties = UpdatePageParameters['properties'];

export type NotionRepositoryFilter = QueryDatabaseParameters['filter'];

export type NotionRepositoryResponse =
  | PageObjectResponse
  | PartialPageObjectResponse
  | PartialDatabaseObjectResponse
  | DatabaseObjectResponse;

export type NotionRepositoryResponseOrNull = NotionRepositoryResponse | null;

export type NotionRepositoryUpdateResponse = UpdatePageResponse;

export type NotionCreateResponse = CreatePageResponse;

export type NotionRawEntity =
  | PageObjectResponse
  | PartialPageObjectResponse
  | PartialDatabaseObjectResponse
  | DatabaseObjectResponse;

export type NotionRawEntityOrNull =
  | PageObjectResponse
  | PartialPageObjectResponse
  | PartialDatabaseObjectResponse
  | DatabaseObjectResponse
  | null;

export interface NotionRepositoryInterface {
  getById(id: string): Promise<NotionRepositoryResponseOrNull>;

  getByIdOrFail(id: string): Promise<NotionRepositoryResponse>;

  getByTitle(searchName: string): Promise<NotionRepositoryResponseOrNull>;

  getByTitleOrFail(name: string): Promise<NotionRepositoryResponse>;

  create(properties: NotionRepositoryCreateProperties): Promise<NotionRepositoryResponse>;

  createByName(
    name: string,
    properties: NotionRepositoryCreateProperties,
  ): Promise<NotionRepositoryResponse>;

  getByNameOrCreate(
    searchName: string,
    properties: NotionRepositoryCreateProperties,
  ): Promise<NotionCreateResponse>;

  update(
    pageId: string,
    properties: NotionRepositoryUpdateProperties,
  ): Promise<NotionRepositoryUpdateResponse>;

  list(filter?: NotionRepositoryFilter, start_cursor?: string): Promise<NotionRepositoryResponse[]>;

  deleteById(id: string): Promise<NotionRepositoryUpdateResponse>;

  random(): Promise<NotionRepositoryResponse | null>;
  randomOrFail(): Promise<NotionRepositoryResponse>;
  first(): Promise<NotionRepositoryResponse | null>;
  firstOrFail(): Promise<NotionRepositoryResponse>;

  listByIdList(idList: string[]): Promise<NotionRepositoryResponse[]>;
}

export enum NotionRepositorySelectStrategyEnum {
  RANDOM = 'random',
  FIRST = 'first',
}
