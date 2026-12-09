import type {
  CreatePageParameters,
  CreatePageResponse,
  DataSourceObjectResponse,
  PageObjectResponse,
  PartialDataSourceObjectResponse,
  PartialPageObjectResponse,
  QueryDataSourceParameters,
  UpdatePageParameters,
  UpdatePageResponse,
} from '@notionhq/client';

export type NotionRepositoryCreateProperties = CreatePageParameters['properties'];

export type NotionRepositoryUpdateProperties = UpdatePageParameters['properties'];

export type NotionRepositoryFilter = QueryDataSourceParameters['filter'];

export type NotionRepositoryResponse =
  | PageObjectResponse
  | PartialPageObjectResponse
  | PartialDataSourceObjectResponse
  | DataSourceObjectResponse;

export type NotionRepositoryUpdateResponse = UpdatePageResponse;

export type NotionCreateResponse = CreatePageResponse;

export type NotionRawEntity =
  | PageObjectResponse
  | PartialPageObjectResponse
  | PartialDataSourceObjectResponse
  | DataSourceObjectResponse;

export interface NotionRepositoryInterface {
  getById(id: string): Promise<NotionRepositoryResponse | undefined>;

  getByIdOrFail(id: string): Promise<NotionRepositoryResponse>;

  getByTitle(searchName: string): Promise<NotionRepositoryResponse | undefined>;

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

  list(filter?: NotionRepositoryFilter, startCursor?: string): Promise<NotionRepositoryResponse[]>;

  deleteById(id: string): Promise<NotionRepositoryUpdateResponse>;

  random(): Promise<NotionRepositoryResponse | undefined>;
  randomOrFail(): Promise<NotionRepositoryResponse>;
  first(): Promise<NotionRepositoryResponse | undefined>;
  firstOrFail(): Promise<NotionRepositoryResponse>;

  listByIdList(idList: string[]): Promise<NotionRepositoryResponse[]>;
}

export enum NotionRepositorySelectStrategyEnum {
  RANDOM = 'random',
  FIRST = 'first',
}
