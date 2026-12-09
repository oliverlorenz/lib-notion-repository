export type Document<T> = {
  id: string;
} & Omit<T, 'id'>;

export type DocumentCreate<T> = Document<T>;

export type DocumentUpdate<T> = Omit<Document<T>, 'id'>;

export type RepositoryCreateProperties<T> = DocumentCreate<T>;

export type RepositoryUpdateProperties<T> = DocumentUpdate<T>;

export type RepositoryResponse = {};

export type RepositoryResponseOrNull = RepositoryResponse | null;

export type RepositoryUpdateResponse<T> = DocumentUpdate<T>;

export type Filter<T> = PropertyFilter<T> & {
  or?: Array<PropertyFilter<T>>;
  and?: Array<PropertyFilter<T>>;
};

export type Write<T> = Record<string, {
        title: Array<RichTextItemRequest>;
        type?: "title";
    } | {
        rich_text: Array<RichTextItemRequest>;
        type?: "rich_text";
    } | {
        number: number | null;
        type?: "number";
    } | {
        url: TextRequest | null;
        type?: "url";
    } | {
        select: {
            id: StringRequest;
            name?: StringRequest;
            color?: SelectColor;
            description?: StringRequest | null;
        } | null | {
            name: StringRequest;
            id?: StringRequest;
            color?: SelectColor;
            description?: StringRequest | null;
        } | null;
        type?: "select";
    } | {
        multi_select: Array<{
            id: StringRequest;
            name?: StringRequest;
            color?: SelectColor;
            description?: StringRequest | null;
        } | {
            name: StringRequest;
            id?: StringRequest;
            color?: SelectColor;
            description?: StringRequest | null;
        }>;
        type?: "multi_select";
    } | {
        people: Array<{
            id: IdRequest;
        } | {
            person: {
                email?: string;
            };
            id: IdRequest;
            type?: "person";
            name?: string | null;
            avatar_url?: string | null;
            object?: "user";
        } | {
            bot: EmptyObject | {
                owner: {
                    type: "user";
                    user: {
                        type: "person";
                        person: {
                            email: string;
                        };
                        name: string | null;
                        avatar_url: string | null;
                        id: IdRequest;
                        object: "user";
                    } | PartialUserObjectResponse;
                } | {
                    type: "workspace";
                    workspace: true;
                };
                workspace_name: string | null;
            };
            id: IdRequest;
            type?: "bot";
            name?: string | null;
            avatar_url?: string | null;
            object?: "user";
        }>;
        type?: "people";
    } | {
        email: StringRequest | null;
        type?: "email";
    } | {
        phone_number: StringRequest | null;
        type?: "phone_number";
    } | {
        date: DateRequest | null;
        type?: "date";
    } | {
        checkbox: boolean;
        type?: "checkbox";
    } | {
        relation: Array<{
            id: IdRequest;
        }>;
        type?: "relation";
    } | {
        files: Array<{
            file: {
                url: string;
                expiry_time?: string;
            };
            name: StringRequest;
            type?: "file";
        } | {
            external: {
                url: TextRequest;
            };
            name: StringRequest;
            type?: "external";
        }>;
        type?: "files";
    } | {
        status: {
            id: StringRequest;
            name?: StringRequest;
            color?: SelectColor;
            description?: StringRequest | null;
        } | null | {
            name: StringRequest;
            id?: StringRequest;
            color?: SelectColor;
            description?: StringRequest | null;
        } | null;
        type?: "status";
    }> | Record<string, Array<RichTextItemRequest> | Array<RichTextItemRequest> | number | null | TextRequest | null | {
        id: StringRequest;
        name?: StringRequest;
        color?: SelectColor;
        description?: StringRequest | null;
    } | null | {
        name: StringRequest;
        id?: StringRequest;
        color?: SelectColor;
        description?: StringRequest | null;
    } | null | Array<{
        id: StringRequest;
        name?: StringRequest;
        color?: SelectColor;
        description?: StringRequest | null;
    } | {
        name: StringRequest;
        id?: StringRequest;
        color?: SelectColor;
        description?: StringRequest | null;
    }> | Array<{
        id: IdRequest;
    } | {
        person: {
            email?: string;
        };
        id: IdRequest;
        type?: "person";
        name?: string | null;
        avatar_url?: string | null;
        object?: "user";
    } | {
        bot: EmptyObject | {
            owner: {
                type: "user";
                user: {
                    type: "person";
                    person: {
                        email: string;
                    };
                    name: string | null;
                    avatar_url: string | null;
                    id: IdRequest;
                    object: "user";
                } | PartialUserObjectResponse;
            } | {
                type: "workspace";
                workspace: true;
            };
            workspace_name: string | null;
        };
        id: IdRequest;
        type?: "bot";
        name?: string | null;
        avatar_url?: string | null;
        object?: "user";
    }> | StringRequest | null | StringRequest | null | DateRequest | null | boolean | Array<{
        id: IdRequest;
    }> | Array<{
        file: {
            url: string;
            expiry_time?: string;
        };
        name: StringRequest;
        type?: "file";
    } | {
        external: {
            url: TextRequest;
        };
        name: StringRequest;
        type?: "external";
    }> | {
        id: StringRequest;
        name?: StringRequest;
        color?: SelectColor;
        description?: StringRequest | null;
    } | null | {
        name: StringRequest;
        id?: StringRequest;
        color?: SelectColor;
        description?: StringRequest | null;
    } | null>;

export type ExistencePropertyFilter =
  | {
      is_empty: true;
    }
  | {
      is_not_empty: true;
    };

export type TextPropertyFilter<T> = {
  type: 'text';
  property: keyof T;
  text:
    | {
        equals: string;
      }
    | {
        does_not_equal: string;
      }
    | {
        contains: string;
      }
    | {
        does_not_contain: string;
      }
    | {
        starts_with: string;
      }
    | {
        ends_with: string;
      }
    | ExistencePropertyFilter;
};

export type NumberPropertyFilter<T> = {
  type: 'number';
  property: keyof T;
  number:
    | {
        equals: number;
      }
    | {
        does_not_equal: number;
      }
    | {
        greater_than: number;
      }
    | {
        less_than: number;
      }
    | {
        greater_than_or_equal_to: number;
      }
    | {
        less_than_or_equal_to: number;
      }
    | ExistencePropertyFilter;
};

export type BooleanPropertyFilter<T> = {
  type: 'boolean';
  property: keyof T;
  boolean:
    | {
        equals: boolean;
      }
    | {
        does_not_equal: boolean;
      };
};

export type PropertyFilter<T> =
  | TextPropertyFilter<T>
  | NumberPropertyFilter<T>
  | BooleanPropertyFilter<T>;

const test: Filter<any> = {
  or: [
    {
      type: 'text',
      property: 'Name',
      text: {
        contains: 'Hello',
      },
    },
  ],
};
