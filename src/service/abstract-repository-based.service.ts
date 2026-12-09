import type {
  NotionRepositoryInterface,
  NotionRepositoryResponse,
  NotionRepositoryUpdateResponse,
} from '../repository/index.js';
import type { NotionRepositoryMapperInterface } from '../mapper/index.js';

export abstract class AbstractRepositoryBasedService<
  WorkingEntity,
  Repository extends NotionRepositoryInterface,
  Mapper extends NotionRepositoryMapperInterface<WorkingEntity>,
> {
  constructor(
    protected repository: Repository,
    protected mapper: Mapper,
    protected titleKey: keyof WorkingEntity,
  ) {}

  public async getById(id: string): Promise<WorkingEntity | undefined> {
    const entry = await this.repository.getById(id);
    if (entry === undefined) {
      return undefined;
    }
    return this.mapper.read(entry);
  }

  public async getByIdOrFail(id: string): Promise<WorkingEntity> {
    return this.mapper.readOrFail(await this.repository.getByIdOrFail(id));
  }

  public async getIdListToTitleList(idList: string[]): Promise<string[]> {
    const fullList = await this.repository.listByIdList(idList);
    const mappedList = await Promise.all(fullList.map((entry) => this.mapper.readOrFail(entry)));
    return mappedList.map((entry) => entry[this.titleKey] as string);
  }

  public async getByTitle(title: string): Promise<WorkingEntity | undefined> {
    const entry = await this.repository.getByTitle(title);
    if (entry === undefined) {
      return undefined;
    }
    return this.mapper.read(entry);
  }

  public async getByTitleOrFail(title: string): Promise<WorkingEntity> {
    const entry = await this.repository.getByTitleOrFail(title);
    return this.mapper.readOrFail(entry);
  }

  public async create(properties: Partial<WorkingEntity>): Promise<NotionRepositoryResponse> {
    const updateData = await this.mapper.write(properties);
    if (updateData === undefined) {
      throw new Error('Update data is undefined');
    }
    return this.repository.create(updateData);
  }

  public async update(
    id: string,
    properties: Partial<WorkingEntity>,
  ): Promise<NotionRepositoryUpdateResponse> {
    const updateData = await this.mapper.write(properties);
    return this.repository.update(id, updateData);
  }

  public async delete(id: string): Promise<void> {
    await this.repository.deleteById(id);
  }
}
