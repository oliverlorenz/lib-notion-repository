import { Document, DocumentCreate, DocumentUpdate } from "./RepositoryTypes";

export abstract class AbstractMapper<T, Source> {
    public abstract toDocument(entity: Source): Promise<Document<T>>;
    public abstract fromDocument(entity: Document<T>): Promise<Source>;

    public async fromDocumentList(entities: Document<T>[]): Promise<Source[]> {
        return Promise.all(entities.map(entity => this.fromDocument(entity)));
    }

    public async toDocumentList(entities: Source[]): Promise<Document<T>[]> {
        return Promise.all(entities.map(entity => this.toDocument(entity)));
    }

    public abstract toWriteRequest(entity: DocumentCreate<T> | DocumentUpdate<T>): Promise<any>;
}