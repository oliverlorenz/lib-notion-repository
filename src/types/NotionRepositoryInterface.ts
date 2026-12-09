import type {
  NotionCreateResponse,
  NotionRepositoryCreateProperties,
  NotionRepositoryFilter,
  NotionRepositoryResponse,
  NotionRepositoryResponseOrNull,
  NotionRepositoryUpdateProperties,
  NotionRepositoryUpdateResponse,
} from './NotionRepositoryNotionTypes.js';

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
