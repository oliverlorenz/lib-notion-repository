import { QueryDatabaseParameters } from "@notionhq/client/build/src/api-endpoints";
import { Filter } from "./RepositoryTypes";

export abstract class AbstractFilterBuilder<T> {
    public abstract build(filter: Filter<T>): QueryDatabaseParameters['filter'];
}