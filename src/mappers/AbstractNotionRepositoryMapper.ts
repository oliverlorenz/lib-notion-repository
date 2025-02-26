import { NotionRepositoryMapperInterface } from "..";
import { NotionRawEntity, NotionRawEntityOrNull } from "@oliverlorenz/lib-notion";

export abstract class AbstractNotionRepositoryMapper<WorkingEntity>
  implements NotionRepositoryMapperInterface<WorkingEntity>
{
  abstract read(rawEntry: NotionRawEntityOrNull): Promise<WorkingEntity | null>;

  async readOrFail(rawEntry: NotionRawEntity): Promise<WorkingEntity> {
    const result = await this.read(rawEntry);
    if (result) {
      return result;
    }
    throw new Error("could not be mapped");
  }
}
