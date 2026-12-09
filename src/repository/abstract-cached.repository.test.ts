import { describe, expect, it, type Mock } from 'vitest';
import { AbstractCachedRepository } from './abstract-cached.repository.js';
import {
  createMockPage as page,
  createMockQueryResult,
  createNotionClientMock,
} from './repository.mocks.js';

class TestRepository extends AbstractCachedRepository {}

const createRepository = (): { repository: TestRepository; query: Mock } => {
  const { client, query } = createNotionClientMock();
  query.mockResolvedValue(createMockQueryResult(['a']));
  return { repository: new TestRepository(client, 'db', 'Name'), query };
};

describe('AbstractCachedRepository', () => {
  it('should query Notion only once for the same list call', async () => {
    const { repository, query } = createRepository();

    const first = await repository.list();
    const second = await repository.list();

    expect(first).toEqual([page('a')]);
    expect(second).toEqual([page('a')]);
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('should query Notion again when forceFresh is set', async () => {
    const { repository, query } = createRepository();

    await repository.list();
    await repository.list(undefined, undefined, true);

    expect(query).toHaveBeenCalledTimes(2);
  });

  it('should flush the list cache after create', async () => {
    const { repository, query } = createRepository();

    await repository.list();
    expect(await repository.create({})).toEqual(page('created'));
    await repository.list();

    expect(query).toHaveBeenCalledTimes(2);
  });

  it('should flush the list cache after update', async () => {
    const { repository, query } = createRepository();

    await repository.list();
    expect(await repository.update('p1', {})).toEqual(page('p1'));
    await repository.list();

    expect(query).toHaveBeenCalledTimes(2);
  });
});
