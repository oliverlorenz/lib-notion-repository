import type { NotionRawEntity } from '@oliverlorenz/lib-notion';
import type { NotionRepositoryUpdateProperties } from '../repository/index.js';

export interface NotionRepositoryMapperInterface<WorkingEntity> {
  read(rawEntry: NotionRawEntity): Promise<WorkingEntity>;
  readOrFail(rawEntry: NotionRawEntity): Promise<WorkingEntity>;
  write(properties: Partial<WorkingEntity>): Promise<NotionRepositoryUpdateProperties>;
}
