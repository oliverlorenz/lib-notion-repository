import type { NotionClient } from '@oliverlorenz/lib-notion';
import {
  type NotionRepositoryFilter,
  type NotionRepositoryResponse,
  type NotionRepositoryUpdateProperties,
  type NotionRepositoryUpdateResponse,
} from '../types';

import type { UpdatePageResponse } from '@notionhq/client/build/src/api-endpoints';
import { RepositoryInterface } from './RepositoryInterface';
import { Document, DocumentCreate, DocumentUpdate, Filter } from './RepositoryTypes';
import { AbstractMapper } from './AbstractMapper';
import { AbstractFilterBuilder } from './AbstractFilterBuilder';

export abstract class AbstractNotionRepository2<T, Source> implements RepositoryInterface<T> {
  constructor(
    protected readonly mapper: AbstractMapper<T, Source>,
    protected readonly filterBuilder: AbstractFilterBuilder<T>,
    protected readonly notionClient: NotionClient,
    protected readonly databaseId: string,
  ) {}

  public async getById(id: string): Promise<Document<T> | null> {
    const response = await this.notionClient.pages.retrieve({
      page_id: id,
    });
    if (!response) {
      return null;
    }
    return this.mapper.toDocument(response as Source);
  }

  public async getByIdOrFail(id: string): Promise<Document<T>> {
    const result = await this.getById(id);
    if (!result) {
      throw new Error('could not be found');
    }
    return result;
  }

  public async getFirst(filter: Filter<T>): Promise<Document<T> | null> {
    const queryResponse = await this.notionClient.databases.query({
      database_id: this.databaseId,
      filter: this.filterBuilder.build(filter),
      page_size: 1,
    });
    if (!queryResponse) {
      return null;
    }
    return this.mapper.toDocument(queryResponse as Source);
  }

  public async getOneOrFail(filter: Filter<T>): Promise<Document<T>> {
    const result = await this.getFirst(filter);
    if (!result) {
      throw new Error('could not be found');
    }
    return result;
  }

  public async create(document: DocumentCreate<T>): Promise<Document<T>> {
    const response = await this.notionClient.pages.create({
      parent: {
        type: 'database_id',
        database_id: this.databaseId,
      },
      properties: await this.mapper.toWriteRequest(document),
    });
    return this.mapper.toDocument(response as Source);
  }

  public async upsert(filter: Filter<T>, properties: DocumentCreate<T>): Promise<Document<T>> {
    const existing = await this.getFirst(filter);
    if (existing) {
      return this.update(existing.id, {
        ...properties
      });
    }
    return this.create(properties);
  }

  public async update(
    id: string,
    properties: DocumentUpdate<T>,
  ): Promise<Document<T>> {
    // @ts-ignore
    const response = await this.notionClient.pages.update({ page_id: id, properties: await this.mapper.toWriteRequest(properties), });
    return this.mapper.toDocument(response as Source);
  }

  public async count(filter?: Filter<T>): Promise<number> {
    const list = await this.list(filter);
    return list.length;
  }

  public async list(
    filter?: Filter<T>,
    start_cursor?: string,
  ): Promise<Document<T>[]> {
    let data: Document<T>[] = [];
    const query = {
      database_id: this.databaseId,
      start_cursor,
      filter: filter ? this.filterBuilder.build(filter) : undefined,
    };
    const { results, has_more, next_cursor } = await this.notionClient.databases.query(
      query,
    );
    data = data.concat(await this.mapper.toDocumentList(results));

    if (has_more) {
      data = data.concat(await this.list(filter, next_cursor || undefined));
    }
    return data;
  }

  public async deleteById(id: string): Promise<boolean> {
    const response = await this.notionClient.pages.update({
      page_id: id,
      archived: true,
    });
    return true;
  }
}
