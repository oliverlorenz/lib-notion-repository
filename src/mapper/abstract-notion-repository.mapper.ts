import type { NotionRepositoryMapperInterface } from './mapper.types.js';
import type { NotionRepositoryUpdateProperties } from '../repository/index.js';
import type { NotionRawEntity } from '@oliverlorenz/lib-notion';

export abstract class AbstractNotionRepositoryMapper<
  WorkingEntity,
> implements NotionRepositoryMapperInterface<WorkingEntity> {
  public abstract read(rawEntry: NotionRawEntity): Promise<WorkingEntity | undefined>;

  public async readOrFail(rawEntry: NotionRawEntity): Promise<WorkingEntity> {
    const result = await this.read(rawEntry);
    if (result === undefined) {
      throw new Error('could not be mapped');
    }
    return result;
  }

  public abstract write(
    properties: Partial<WorkingEntity>,
  ): Promise<NotionRepositoryUpdateProperties>;
}
