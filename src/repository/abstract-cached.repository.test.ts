import { describe, expect, it, vi } from 'vitest';
import type { NotionClient } from '@oliverlorenz/lib-notion';
import { AbstractCachedRepository } from './abstract-cached.repository.js';

class TestRepository extends AbstractCachedRepository {}

const page = (id: string): { id: string; object: 'page' } => ({ id, object: 'page' });

const createRepository = (): {
  repository: TestRepository;
  query: ReturnType<typeof vi.fn>;
} => {
  const query = vi.fn(async () => ({ results: [page('a')], has_more: false, next_cursor: null }));
  const client = {
    databases: { query },
    pages: {
      create: vi.fn(async () => page('created')),
      update: vi.fn(async ({ page_id }: { page_id: string }) => page(page_id)),
    },
  } as unknown as NotionClient;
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
