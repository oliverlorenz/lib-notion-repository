import type { NotionRawEntity, NotionRawEntityOrNull } from '@oliverlorenz/lib-notion';

export interface NotionRepositoryMapperInterface<WorkingEntity> {
  read(rawEntry: NotionRawEntityOrNull): Promise<WorkingEntity | null>;
  readOrFail(rawEntry: NotionRawEntity): Promise<WorkingEntity>;
}
