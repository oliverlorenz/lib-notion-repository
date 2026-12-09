import { vi, type Mock } from 'vitest';
import type { NotionClient } from '@oliverlorenz/lib-notion';
import type { CacheServiceInterface } from '../cache/index.js';

export type MockPage = { id: string; object: 'page' };

export type MockQueryResult = {
  results: MockPage[];
  has_more: boolean;
  next_cursor: string | null;
};

export type NotionClientMock = {
  client: NotionClient;
  query: Mock;
  retrieveDatabase: Mock;
  retrieve: Mock;
  create: Mock;
  update: Mock;
};

export const MOCK_DATA_SOURCE_ID = 'data-source-1';

export const createMockPage = (id: string): MockPage => ({ id, object: 'page' });

export const createMockQueryResult = (
  ids: string[],
  hasMore = false,
  nextCursor: string | null = null,
): MockQueryResult => ({
  results: ids.map(createMockPage),
  has_more: hasMore,
  next_cursor: nextCursor,
});

export const createNotionClientMock = (): NotionClientMock => {
  const query = vi.fn(() => Promise.resolve(createMockQueryResult([])));
  const retrieve = vi.fn(({ page_id: pageId }: { page_id: string }) =>
    Promise.resolve(createMockPage(pageId)),
  );
  const create = vi.fn(() => Promise.resolve(createMockPage('created')));
  const update = vi.fn(({ page_id: pageId }: { page_id: string }) =>
    Promise.resolve(createMockPage(pageId)),
  );
  const retrieveDatabase = vi.fn(() =>
    Promise.resolve({
      object: 'database',
      data_sources: [{ id: MOCK_DATA_SOURCE_ID, name: 'ds' }],
    }),
  );
  const client = {
    databases: { retrieve: retrieveDatabase },
    dataSources: { query },
    pages: { retrieve, create, update },
  } as unknown as NotionClient;
  return { client, query, retrieveDatabase, retrieve, create, update };
};

export const createCacheServiceMock = (): CacheServiceInterface & { clear: Mock } => ({
  cachedPromise: vi.fn((fn, args) => fn(args)),
  clear: vi.fn(),
});
