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
