# lib-notion-repository

Repository base classes for Notion databases, with optional caching.

## Installation

The package is published to GitHub Packages. Point the `@oliverlorenz` scope at the GitHub registry in your `.npmrc`:

```ini
@oliverlorenz:registry=https://npm.pkg.github.com
```

Then install it with npm:

```bash
npm install @oliverlorenz/lib-notion-repository @notionhq/client@^5
```

`@notionhq/client` is a peer dependency: you create the Notion client and pass it in, and the library uses your installed copy (npm ≥ 7 installs it automatically if it's missing).

## Usage

This package is ESM-only. Use `import`, not `require`. TypeScript consumers need `moduleResolution` set to `node16`, `nodenext` or `bundler`.

### Repository

Extend `AbstractNotionRepository` for a Notion database. The constructor takes a Notion client, the database ID, the name of the title property and, optionally, a cache service.

The library uses the Notion API version `2025-09-03` (`@notionhq/client` v5), where a database contains data sources. The repository resolves the database's data source on first use (`databases.retrieve`) and queries and creates pages through it. Databases with no data source or with more than one are not supported and throw a descriptive error.

```typescript
import type { NotionClient } from '@oliverlorenz/lib-notion';
import { AbstractNotionRepository, MemoryCacheService } from '@oliverlorenz/lib-notion-repository';

class TaskRepository extends AbstractNotionRepository {
  constructor(notionClient: NotionClient) {
    super(notionClient, '<database-id>', 'Name', new MemoryCacheService());
  }
}

const tasks = new TaskRepository(notionClient);

const task = await tasks.getByTitle('Write README'); // entry or undefined
const sameTask = await tasks.getByTitleOrFail('Write README'); // entry or throws
const all = await tasks.list({ property: 'Done', checkbox: { equals: false } });
```

Every lookup comes in two variants. The base method resolves to `undefined` when nothing is found; the `…OrFail` variant throws a descriptive `Error` instead.

| Method | Base result | `…OrFail` |
| --- | --- | --- |
| `getById(id)` | page, or `undefined` if Notion reports `object_not_found` | `getByIdOrFail` |
| `getByTitle(title)` | first entry whose title property equals `title` | `getByTitleOrFail` |
| `first(filter?)` | first entry | `firstOrFail` |
| `random(filter?)` | random entry | `randomOrFail` |
| `findOne(filter?, strategy?)` | first or random entry (`NotionRepositorySelectStrategyEnum`) | `findOneOrFail` |

Writing and other helpers:

- `create(properties)`, `createByName(name, properties)`: the name is written into the configured title property
- `getByNameOrCreate(name, properties)`: updates the entry with that title or creates it
- `update(pageId, properties)`, `deleteById(id)` (moves the page to the trash)
- `list(filter?)` follows pagination; `count(filter?)`, `listByIdList(ids)`

`AbstractCachedRepository` additionally keeps `list()` results in memory and invalidates them on `create` and `update`.

### Caching

Pass a cache service as the fourth constructor argument. Read requests (`getById`, `getByTitle`, `list`) go through it; writes clear it.

| Cache service | Behaviour |
| --- | --- |
| `NoCacheService` | Default, no caching |
| `MemoryCacheService` | In-process cache |
| `FileCacheService(cacheName, cacheFilePath?, lifeInSeconds = 3600)` | JSON file cache in the OS temp directory, shared across processes |

Custom caches implement `CacheServiceInterface`:

```typescript
interface CacheServiceInterface {
  cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R>;
  clear(): void;
}
```

### Mapper and service

Use `AbstractNotionRepositoryMapper<Entity>` to map raw Notion pages to your own entities (`read`, which may return `undefined`) and back (`write`). `AbstractRepositoryBasedService` combines a repository and a mapper and returns mapped entities (`getById`, `getByTitle`, their `…OrFail` variants, `create`, `update`, `delete`, `getIdListToTitleList`).

## Migrating from 4.x to 5.0

- **`@notionhq/client` v5:** the peer dependency is now `^5.0.0`, and `@oliverlorenz/lib-notion` is `^2.0.0`. Create your client with `@notionhq/client` v5.
- **Data sources:** keep passing the database ID. The repository resolves the database's single data source itself. Databases with several data sources are not supported.
- **Types:** `NotionRepositoryFilter` is now `QueryDataSourceParameters['filter']`; `NotionRepositoryResponse` and `NotionRawEntity` contain data source objects instead of database objects.
- **`deleteById`** sets `in_trash` instead of the deprecated `archived`.

## Migrating from 3.x to 4.0

- **ESM-only:** replace `require('@oliverlorenz/lib-notion-repository')` with `import`. Deep imports into `dist/` are no longer possible; import everything from the package root.
- **`undefined` instead of `null`:** `getByTitle`, `first`, `random`, `findOne` and the service's `getById`/`getByTitle` resolve to `undefined` when nothing is found. Replace `=== null` checks with `=== undefined`.
- **`getById` no longer throws for missing pages:** it resolves to `undefined`. Use `getByIdOrFail` to keep throwing.
- **Removed types:** `NotionRepositoryResponseOrNull` and `NotionRawEntityOrNull`; use `NotionRepositoryResponse | undefined`.
- **Cache API:** `cachedPromise` is now `cachedPromise<A, R>(fn: (args: A) => Promise<R>, args: A): Promise<R>`. Update custom cache services and drop explicit type arguments.
- **Mappers:** `read()` may return `undefined`; `readOrFail()` throws in that case.
