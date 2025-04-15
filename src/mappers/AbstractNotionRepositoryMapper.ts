import type { NotionRepositoryMapperInterface, NotionRepositoryUpdateProperties } from '..';
import type { NotionRawEntity, NotionRawEntityOrNull } from '@oliverlorenz/lib-notion';

export abstract class AbstractNotionRepositoryMapper<WorkingEntity>
  implements NotionRepositoryMapperInterface<WorkingEntity>
{
  public abstract read(rawEntry: NotionRawEntityOrNull): Promise<WorkingEntity | null>;

  public async readOrFail(rawEntry: NotionRawEntity): Promise<WorkingEntity> {
    const result = await this.read(rawEntry);
    if (result) {
      return result;
    }
    throw new Error('could not be mapped');
  }

  public abstract write(
    properties: Partial<WorkingEntity>,
  ): Promise<NotionRepositoryUpdateProperties>;
}
