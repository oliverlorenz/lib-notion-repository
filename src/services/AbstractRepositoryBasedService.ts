import type {
  NotionRepositoryInterface,
  NotionRepositoryMapperInterface,
  NotionRepositoryUpdateProperties,
  NotionRepositoryUpdateResponse,
} from '../types';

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

  public async getById(id: string): Promise<WorkingEntity | null> {
    return this.mapper.read(await this.repository.getById(id));
  }

  public async getByIdOrFail(id: string): Promise<WorkingEntity> {
    return this.mapper.readOrFail(await this.repository.getByIdOrFail(id));
  }

  public async getIdListToTitleList(idList: string[]): Promise<string[]> {
    const fullList = await this.repository.listByIdList(idList);
    const mappedList = await Promise.all(fullList.map((entry) => this.mapper.readOrFail(entry)));
    return mappedList.map((entry) => entry[this.titleKey] as string);
  }

  public async getByTitle(title: string): Promise<WorkingEntity | null> {
    const entry = await this.repository.getByTitle(title);
    return this.mapper.read(entry);
  }

  public async getByTitleOrFail(title: string): Promise<WorkingEntity> {
    const entry = await this.repository.getByTitleOrFail(title);
    return this.mapper.readOrFail(entry);
  }

  public async update(
    id: string,
    properties: Partial<WorkingEntity>,
  ): Promise<NotionRepositoryUpdateResponse> {
    const updateData = await this.mapper.write(properties);
    return this.repository.update(id, updateData);
  }
}
