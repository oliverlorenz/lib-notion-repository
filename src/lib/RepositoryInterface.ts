import type {
  Document,
  DocumentCreate,
  DocumentUpdate,
  Filter,
} from './RepositoryTypes';

export interface RepositoryInterface<T> {
  getById(id: string): Promise<Document<T> | null>;

  getByIdOrFail(id: string): Promise<Document<T>>;

  create(properties: Document<DocumentCreate<T>>): Promise<Document<T>>;

  update(
    id: string,
    properties: DocumentUpdate<T>,
  ): Promise<Document<T>>;

  list(filter?: Filter<T>, start_cursor?: string): Promise<Document<T>[]>;

  count(filter?: Filter<T>): Promise<number>;

  first(filter?: Filter<T>): Promise<Document<T> | null>;

  firstOrFail(filter?: Filter<T>): Promise<Document<T>>;

  findOne(filter?: Filter<T>): Promise<Document<T> | null>;

  findOneOrFail(filter?: Filter<T>): Promise<Document<T>>;

  deleteById(id: string): Promise<boolean>;

  listByIdList(idList: string[]): Promise<Document<T>[]>;
}
