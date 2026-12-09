import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import type { NotionClient } from '@oliverlorenz/lib-notion';
import { AbstractNotionRepository } from './abstract-notion.repository.js';
import { NotionRepositorySelectStrategyEnum } from './repository.types.js';
import type { CacheServiceInterface } from '../cache/index.js';

class TestRepository extends AbstractNotionRepository {}

const page = (id: string): { id: string; object: 'page' } => ({ id, object: 'page' });

const queryResult = (
  ids: string[],
  hasMore = false,
  nextCursor: string | null = null,
): {
  results: { id: string; object: 'page' }[];
  has_more: boolean;
  next_cursor: string | null;
} => ({
  results: ids.map(page),
  has_more: hasMore,
  next_cursor: nextCursor,
});

const createClient = (): {
  client: NotionClient;
  query: Mock;
  retrieve: Mock;
  create: Mock;
  update: Mock;
} => {
  const query = vi.fn(async () => queryResult([]));
  const retrieve = vi.fn(async ({ page_id }: { page_id: string }) => page(page_id));
  const create = vi.fn(async () => page('created'));
  const update = vi.fn(async ({ page_id }: { page_id: string }) => page(page_id));
  const client = {
    databases: { query },
    pages: { retrieve, create, update },
  } as unknown as NotionClient;
  return { client, query, retrieve, create, update };
};

const createCacheService = (): CacheServiceInterface & { clear: Mock } => ({
  cachedPromise: vi.fn((fn, args) => fn(args)),
  clear: vi.fn(),
});

describe('AbstractNotionRepository', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getById', () => {
    it('should retrieve the page through the cache service', async () => {
      const { client, retrieve } = createClient();
      const cacheService = createCacheService();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      const result = await repository.getById('p1');

      expect(result).toEqual(page('p1'));
      expect(retrieve).toHaveBeenCalledWith({ page_id: 'p1' });
      expect(cacheService.cachedPromise).toHaveBeenCalledTimes(1);
    });

    it('should use no cache by default', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getById('p1')).toEqual(page('p1'));
    });
  });

  describe('getByIdOrFail', () => {
    it('should return the page', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getByIdOrFail('p1')).toEqual(page('p1'));
    });

    it('should throw when nothing is returned', async () => {
      const { client, retrieve } = createClient();
      retrieve.mockResolvedValueOnce(undefined);
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.getByIdOrFail('p1')).rejects.toThrow('could not be found');
    });
  });

  describe('getByTitle', () => {
    it('should query the database by the configured title property', async () => {
      const { client, query } = createClient();
      query.mockResolvedValueOnce(queryResult(['a', 'b']));
      const repository = new TestRepository(client, 'db', 'Title');

      const result = await repository.getByTitle('foo');

      expect(result).toEqual(page('a'));
      expect(query).toHaveBeenCalledWith({
        database_id: 'db',
        filter: { and: [{ property: 'Title', title: { equals: 'foo' } }] },
      });
    });

    it('should return null when nothing matches', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getByTitle('foo')).toBeNull();
    });
  });

  describe('getByTitleOrFail', () => {
    it('should return the match', async () => {
      const { client, query } = createClient();
      query.mockResolvedValueOnce(queryResult(['a']));
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getByTitleOrFail('foo')).toEqual(page('a'));
    });

    it('should throw when nothing matches', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.getByTitleOrFail('foo')).rejects.toThrow(
        'nothing found with name "foo"',
      );
    });
  });

  describe('create', () => {
    it('should create a page in the database', async () => {
      const { client, create } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      const result = await repository.create({ Done: { checkbox: true } });

      expect(result).toEqual(page('created'));
      expect(create).toHaveBeenCalledWith({
        parent: { type: 'database_id', database_id: 'db' },
        properties: { Done: { checkbox: true } },
      });
    });

    it('should default to empty properties', async () => {
      const { client, create } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await repository.create();

      expect(create).toHaveBeenCalledWith({
        parent: { type: 'database_id', database_id: 'db' },
        properties: {},
      });
    });
  });

  describe('createByName', () => {
    it('should write the name into the configured title property and clear the cache', async () => {
      const { client, create } = createClient();
      const cacheService = createCacheService();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      await repository.createByName('foo', { Done: { checkbox: true } });

      expect(create).toHaveBeenCalledWith({
        parent: { type: 'database_id', database_id: 'db' },
        properties: {
          Done: { checkbox: true },
          Title: { type: 'title', title: [{ text: { content: 'foo' } }] },
        },
      });
      expect(cacheService.clear).toHaveBeenCalledTimes(1);
    });

    it('should default to no additional properties', async () => {
      const { client, create } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await repository.createByName('foo');

      expect(create).toHaveBeenCalledWith({
        parent: { type: 'database_id', database_id: 'db' },
        properties: { Title: { type: 'title', title: [{ text: { content: 'foo' } }] } },
      });
    });
  });

  describe('getByNameOrCreate', () => {
    it('should update an existing entry', async () => {
      const { client, query, update, create } = createClient();
      query.mockResolvedValueOnce(queryResult(['a']));
      const repository = new TestRepository(client, 'db', 'Title');

      const result = await repository.getByNameOrCreate('foo', { Done: { checkbox: true } });

      expect(result).toEqual(page('a'));
      expect(update).toHaveBeenCalledWith({
        page_id: 'a',
        properties: { Done: { checkbox: true } },
      });
      expect(create).not.toHaveBeenCalled();
    });

    it('should create a new entry when none exists', async () => {
      const { client, create, update } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      const result = await repository.getByNameOrCreate('foo');

      expect(result).toEqual(page('created'));
      expect(create).toHaveBeenCalledTimes(1);
      expect(update).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update the page and clear the cache', async () => {
      const { client, update } = createClient();
      const cacheService = createCacheService();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      const result = await repository.update('p1', { Done: { checkbox: true } });

      expect(result).toEqual(page('p1'));
      expect(update).toHaveBeenCalledWith({
        page_id: 'p1',
        properties: { Done: { checkbox: true } },
      });
      expect(cacheService.clear).toHaveBeenCalledTimes(1);
    });
  });

  describe('list and count', () => {
    it('should follow pagination cursors', async () => {
      const { client, query } = createClient();
      query
        .mockResolvedValueOnce(queryResult(['a', 'b'], true, 'cursor-1'))
        .mockResolvedValueOnce(queryResult(['c'], true, null))
        .mockResolvedValueOnce(queryResult(['d']));
      const repository = new TestRepository(client, 'db', 'Title');
      const filter = { property: 'Done', checkbox: { equals: true } };

      const result = await repository.list(filter);

      expect(result).toEqual([page('a'), page('b'), page('c'), page('d')]);
      expect(query).toHaveBeenNthCalledWith(1, {
        database_id: 'db',
        start_cursor: undefined,
        filter,
      });
      expect(query).toHaveBeenNthCalledWith(2, {
        database_id: 'db',
        start_cursor: 'cursor-1',
        filter,
      });
      expect(query).toHaveBeenNthCalledWith(3, {
        database_id: 'db',
        start_cursor: undefined,
        filter,
      });
    });

    it('should count all entries', async () => {
      const { client, query } = createClient();
      query.mockResolvedValueOnce(queryResult(['a', 'b', 'c']));
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.count()).toBe(3);
    });
  });

  describe('first', () => {
    it('should return the first entry', async () => {
      const { client, query } = createClient();
      query.mockResolvedValue(queryResult(['a', 'b']));
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.first()).toEqual(page('a'));
      expect(await repository.firstOrFail()).toEqual(page('a'));
    });

    it('should return null or throw for an empty list', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.first()).toBeNull();
      await expect(repository.firstOrFail()).rejects.toThrow(
        'could not select first element because result was empty',
      );
    });
  });

  describe('random', () => {
    it('should be able to return the last element', async () => {
      const { client, query } = createClient();
      query.mockResolvedValue(queryResult(['a', 'b', 'c']));
      vi.spyOn(Math, 'random').mockReturnValue(0.9999);
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.random()).toEqual(page('c'));
      expect(await repository.randomOrFail()).toEqual(page('c'));
    });

    it('should return null or throw for an empty list', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.random()).toBeNull();
      await expect(repository.randomOrFail()).rejects.toThrow(
        'could not select random element because result was empty',
      );
    });
  });

  describe('findOne', () => {
    it('should return the first entry by default', async () => {
      const { client, query } = createClient();
      query.mockResolvedValue(queryResult(['a', 'b']));
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.findOne()).toEqual(page('a'));
      expect(await repository.findOneOrFail()).toEqual(page('a'));
    });

    it('should return a random entry with the random strategy', async () => {
      const { client, query } = createClient();
      query.mockResolvedValue(queryResult(['a', 'b']));
      vi.spyOn(Math, 'random').mockReturnValue(0.9999);
      const repository = new TestRepository(client, 'db', 'Title');

      expect(
        await repository.findOne(undefined, NotionRepositorySelectStrategyEnum.RANDOM),
      ).toEqual(page('b'));
    });

    it('should throw for an unknown strategy', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(
        repository.findOne(undefined, 'unknown' as NotionRepositorySelectStrategyEnum),
      ).rejects.toThrow('unknown select strategy "unknown"');
    });

    it('should throw in findOneOrFail for an empty list', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.findOneOrFail()).rejects.toThrow(
        'could not select element because result was empty',
      );
    });
  });

  describe('deleteById', () => {
    it('should archive the page and clear the cache', async () => {
      const { client, update } = createClient();
      const cacheService = createCacheService();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      await repository.deleteById('p1');

      expect(update).toHaveBeenCalledWith({ page_id: 'p1', archived: true });
      expect(cacheService.clear).toHaveBeenCalledTimes(1);
    });
  });

  describe('listByIdList', () => {
    it('should return only the entries with the given ids', async () => {
      const { client, query } = createClient();
      query.mockResolvedValueOnce(queryResult(['a', 'b', 'c']));
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.listByIdList(['a', 'c'])).toEqual([page('a'), page('c')]);
    });
  });
});
