import { afterEach, describe, expect, it, vi } from 'vitest';

import type { NotionClient } from '@oliverlorenz/lib-notion';
import { AbstractNotionRepository } from './abstract-notion.repository.js';
import { NotionRepositorySelectStrategyEnum } from './repository.types.js';
import { APIErrorCode, APIResponseError } from '@notionhq/client';
import {
  createCacheServiceMock,
  createMockPage as page,
  createMockQueryResult as queryResult,
  createNotionClientMock as createClient,
  MOCK_DATA_SOURCE_ID,
} from './repository.mocks.js';

class TestRepository extends AbstractNotionRepository {}

describe('AbstractNotionRepository', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getById', () => {
    it('should retrieve the page through the cache service', async () => {
      const { client, retrieve } = createClient();
      const cacheService = createCacheServiceMock();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      const result = await repository.getById('p1');

      expect(result).toEqual(page('p1'));
      expect(retrieve).toHaveBeenCalledWith({ page_id: 'p1' });
      expect(cacheService.cachedPromise).toHaveBeenCalledTimes(1);
    });

    it('should return undefined when Notion reports object_not_found', async () => {
      const { client, retrieve } = createClient();
      retrieve.mockRejectedValueOnce(
        new APIResponseError({
          code: APIErrorCode.ObjectNotFound,
          status: 404,
          message: 'not found',
          headers: {},
          rawBodyText: '',
          additional_data: undefined,
          request_id: undefined,
        }),
      );
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getById('p1')).toBeUndefined();
    });

    it('should return undefined for object_not_found errors from another copy of the Notion client', async () => {
      const { client, retrieve } = createClient();
      retrieve.mockRejectedValueOnce(
        Object.assign(new Error('not found'), { code: APIErrorCode.ObjectNotFound }),
      );
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getById('p1')).toBeUndefined();
    });

    it('should rethrow Notion errors with other codes', async () => {
      const { client, retrieve } = createClient();
      retrieve.mockRejectedValueOnce(
        Object.assign(new Error('rate limited'), { code: APIErrorCode.RateLimited }),
      );
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.getById('p1')).rejects.toThrow('rate limited');
    });

    it('should rethrow non-object errors', async () => {
      const { client, retrieve } = createClient();
      retrieve.mockRejectedValueOnce('boom');
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.getById('p1')).rejects.toBe('boom');
    });

    it('should rethrow all other errors', async () => {
      const { client, retrieve } = createClient();
      retrieve.mockRejectedValueOnce(new Error('network down'));
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.getById('p1')).rejects.toThrow('network down');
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

      await expect(repository.getByIdOrFail('p1')).rejects.toThrow(
        'could not find entry with id "p1"',
      );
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
        data_source_id: MOCK_DATA_SOURCE_ID,
        filter: { and: [{ property: 'Title', title: { equals: 'foo' } }] },
      });
    });

    it('should return undefined when nothing matches', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.getByTitle('foo')).toBeUndefined();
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
        parent: { type: 'data_source_id', data_source_id: MOCK_DATA_SOURCE_ID },
        properties: { Done: { checkbox: true } },
      });
    });

    it('should default to empty properties', async () => {
      const { client, create } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await repository.create();

      expect(create).toHaveBeenCalledWith({
        parent: { type: 'data_source_id', data_source_id: MOCK_DATA_SOURCE_ID },
        properties: {},
      });
    });
  });

  describe('createByName', () => {
    it('should write the name into the configured title property and clear the cache', async () => {
      const { client, create } = createClient();
      const cacheService = createCacheServiceMock();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      await repository.createByName('foo', { Done: { checkbox: true } });

      expect(create).toHaveBeenCalledWith({
        parent: { type: 'data_source_id', data_source_id: MOCK_DATA_SOURCE_ID },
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
        parent: { type: 'data_source_id', data_source_id: MOCK_DATA_SOURCE_ID },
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
      const cacheService = createCacheServiceMock();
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
        data_source_id: MOCK_DATA_SOURCE_ID,
        start_cursor: undefined,
        filter,
      });
      expect(query).toHaveBeenNthCalledWith(2, {
        data_source_id: MOCK_DATA_SOURCE_ID,
        start_cursor: 'cursor-1',
        filter,
      });
      expect(query).toHaveBeenNthCalledWith(3, {
        data_source_id: MOCK_DATA_SOURCE_ID,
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

    it('should return undefined or throw for an empty list', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.first()).toBeUndefined();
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

    it('should return undefined or throw for an empty list', async () => {
      const { client } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      expect(await repository.random()).toBeUndefined();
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
      const cacheService = createCacheServiceMock();
      const repository = new TestRepository(client, 'db', 'Title', cacheService);

      await repository.deleteById('p1');

      expect(update).toHaveBeenCalledWith({ page_id: 'p1', in_trash: true });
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

  describe('data source resolution', () => {
    it('should resolve the data source of the database only once', async () => {
      const { client, retrieveDatabase } = createClient();
      const repository = new TestRepository(client, 'db', 'Title');

      await repository.list();
      await repository.first();

      expect(retrieveDatabase).toHaveBeenCalledTimes(1);
      expect(retrieveDatabase).toHaveBeenCalledWith({ database_id: 'db' });
    });

    it('should throw when the database has no data source', async () => {
      const { client, retrieveDatabase } = createClient();
      retrieveDatabase.mockResolvedValueOnce({ object: 'database', data_sources: [] });
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.list()).rejects.toThrow('database "db" has no data source');
    });

    it('should throw when the database has more than one data source', async () => {
      const { client, retrieveDatabase } = createClient();
      retrieveDatabase.mockResolvedValueOnce({
        object: 'database',
        data_sources: [
          { id: 'a', name: 'a' },
          { id: 'b', name: 'b' },
        ],
      });
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.list()).rejects.toThrow(
        'database "db" has 2 data sources; only databases with a single data source are supported',
      );
    });

    it('should throw when the database response contains no data sources', async () => {
      const { client, retrieveDatabase } = createClient();
      retrieveDatabase.mockResolvedValueOnce({ object: 'database', id: 'db' });
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.list()).rejects.toThrow(
        'could not read the data sources of database "db"',
      );
    });

    it('should retry resolving the data source after a failure', async () => {
      const { client, retrieveDatabase } = createClient();
      retrieveDatabase.mockRejectedValueOnce(new Error('network down'));
      const repository = new TestRepository(client, 'db', 'Title');

      await expect(repository.list()).rejects.toThrow('network down');
      expect(await repository.list()).toEqual([]);
      expect(retrieveDatabase).toHaveBeenCalledTimes(2);
    });
  });
});
