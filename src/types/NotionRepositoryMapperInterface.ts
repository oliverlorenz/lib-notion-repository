import type { NotionRawEntity, NotionRawEntityOrNull } from '@oliverlorenz/lib-notion';
import type { NotionRepositoryUpdateProperties } from './NotionRepositoryNotionTypes';

export interface NotionRepositoryMapperInterface<WorkingEntity> {
  read(rawEntry: NotionRawEntityOrNull): Promise<WorkingEntity | null>;
  readOrFail(rawEntry: NotionRawEntity): Promise<WorkingEntity>;
  write(properties: Partial<WorkingEntity>): Promise<NotionRepositoryUpdateProperties>;
}
