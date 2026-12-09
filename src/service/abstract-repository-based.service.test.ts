import { beforeEach, describe, expect, it } from 'vitest';
import { mock, type MockProxy } from 'vitest-mock-extended';
import { AbstractRepositoryBasedService } from './abstract-repository-based.service.js';
import type {
  NotionRepositoryInterface,
  NotionRepositoryResponse,
  NotionRepositoryUpdateResponse,
} from '../repository/index.js';
import type { NotionRepositoryMapperInterface } from '../mapper/index.js';

type Entity = { name: string };

class TestService extends AbstractRepositoryBasedService<
  Entity,
  NotionRepositoryInterface,
  NotionRepositoryMapperInterface<Entity>
> {}

const page = (id: string): NotionRepositoryResponse =>
  ({ id, object: 'page' }) as NotionRepositoryResponse;

describe('AbstractRepositoryBasedService', () => {
  let repository: MockProxy<NotionRepositoryInterface>;
  let mapper: MockProxy<NotionRepositoryMapperInterface<Entity>>;
  let service: TestService;

  beforeEach(() => {
    repository = mock<NotionRepositoryInterface>();
    mapper = mock<NotionRepositoryMapperInterface<Entity>>();
    service = new TestService(repository, mapper, 'name');
  });

  it('should map the entry found by id', async () => {
    repository.getById.mockResolvedValue(page('a'));
    mapper.read.mockResolvedValue({ name: 'foo' });

    expect(await service.getById('a')).toEqual({ name: 'foo' });
  });

  it('should return undefined when no entry is found by id', async () => {
    repository.getById.mockResolvedValue(undefined);

    expect(await service.getById('a')).toBeUndefined();
  });

  it('should map the entry found by id in getByIdOrFail', async () => {
    repository.getByIdOrFail.mockResolvedValue(page('a'));
    mapper.readOrFail.mockResolvedValue({ name: 'foo' });

    expect(await service.getByIdOrFail('a')).toEqual({ name: 'foo' });
  });

  it('should map the entry found by title', async () => {
    repository.getByTitle.mockResolvedValue(page('a'));
    mapper.read.mockResolvedValue({ name: 'foo' });

    expect(await service.getByTitle('foo')).toEqual({ name: 'foo' });
  });

  it('should return undefined when no entry is found by title', async () => {
    repository.getByTitle.mockResolvedValue(undefined);

    expect(await service.getByTitle('foo')).toBeUndefined();
  });

  it('should map the entry found by title in getByTitleOrFail', async () => {
    repository.getByTitleOrFail.mockResolvedValue(page('a'));
    mapper.readOrFail.mockResolvedValue({ name: 'foo' });

    expect(await service.getByTitleOrFail('foo')).toEqual({ name: 'foo' });
  });

  it('should resolve a list of ids to their titles', async () => {
    repository.listByIdList.mockResolvedValue([page('a'), page('b')]);
    mapper.readOrFail.mockResolvedValueOnce({ name: 'foo' }).mockResolvedValueOnce({ name: 'bar' });

    expect(await service.getIdListToTitleList(['a', 'b'])).toEqual(['foo', 'bar']);
  });

  it('should create an entry from the mapped properties', async () => {
    mapper.write.mockResolvedValue({ Name: { title: [] } });
    repository.create.mockResolvedValue(page('created'));

    expect(await service.create({ name: 'foo' })).toEqual(page('created'));
    expect(repository.create).toHaveBeenCalledWith({ Name: { title: [] } });
  });

  it('should throw on create when the mapper returns nothing', async () => {
    mapper.write.mockResolvedValue(undefined);

    await expect(service.create({ name: 'foo' })).rejects.toThrow('Update data is undefined');
  });

  it('should update an entry with the mapped properties', async () => {
    mapper.write.mockResolvedValue({ Name: { title: [] } });
    repository.update.mockResolvedValue(page('a') as NotionRepositoryUpdateResponse);

    await service.update('a', { name: 'foo' });

    expect(repository.update).toHaveBeenCalledWith('a', { Name: { title: [] } });
  });

  it('should delete an entry by id', async () => {
    await service.delete('a');

    expect(repository.deleteById).toHaveBeenCalledWith('a');
  });
});
