import {
  NotionRepositoryInterface,
  NotionRepositoryMapperInterface,
} from "../types";

export abstract class AbstractRepositoryBasedService<
  WorkingEntity,
  Repository extends NotionRepositoryInterface,
  Mapper extends NotionRepositoryMapperInterface<WorkingEntity>,
> {
  constructor(
    protected repository: Repository,
    protected mapper: Mapper,
  ) {}

  async getById(id: string): Promise<WorkingEntity | null> {
    return this.mapper.read(await this.repository.getById(id));
  }

  async getByIdOrFail(id: string): Promise<WorkingEntity> {
    return this.mapper.readOrFail(await this.repository.getByIdOrFail(id));
  }
}
