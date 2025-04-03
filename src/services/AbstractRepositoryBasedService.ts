import type { NotionRepositoryInterface, NotionRepositoryMapperInterface } from '../types';

export abstract class AbstractRepositoryBasedService<
  WorkingEntity,
  Repository extends NotionRepositoryInterface,
  Mapper extends NotionRepositoryMapperInterface<WorkingEntity>,
> {
  constructor(
    protected repository: Repository,
    protected mapper: Mapper,
  ) {}

  public async getById(id: string): Promise<WorkingEntity | null> {
    return this.mapper.read(await this.repository.getById(id));
  }

  public async getByIdOrFail(id: string): Promise<WorkingEntity> {
    return this.mapper.readOrFail(await this.repository.getByIdOrFail(id));
  }
}
