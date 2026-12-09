import { describe, expect, it } from 'vitest';
import type { NotionRawEntity } from '@oliverlorenz/lib-notion';
import { AbstractNotionRepositoryMapper } from './abstract-notion-repository.mapper.js';
import type { NotionRepositoryUpdateProperties } from '../repository/index.js';

type Entity = { name: string };

class TestMapper extends AbstractNotionRepositoryMapper<Entity | undefined> {
  public constructor(private readonly result: Entity | undefined) {
    super();
  }

  public async read(_rawEntry: NotionRawEntity): Promise<Entity | undefined> {
    return this.result;
  }

  public async write(_properties: Partial<Entity>): Promise<NotionRepositoryUpdateProperties> {
    return {};
  }
}

const rawEntry = { id: 'a', object: 'page' } as NotionRawEntity;

describe('AbstractNotionRepositoryMapper', () => {
  it('should return the mapped entity in readOrFail', async () => {
    const mapper = new TestMapper({ name: 'foo' });

    expect(await mapper.readOrFail(rawEntry)).toEqual({ name: 'foo' });
  });

  it('should throw in readOrFail when nothing could be mapped', async () => {
    const mapper = new TestMapper(undefined);

    await expect(mapper.readOrFail(rawEntry)).rejects.toThrow('could not be mapped');
  });

  it('should map entities back to Notion properties', async () => {
    const mapper = new TestMapper(undefined);

    expect(await mapper.write({ name: 'foo' })).toEqual({});
  });
});
