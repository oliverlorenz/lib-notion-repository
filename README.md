# lib-notion-repository

Repository base classes for Notion databases, with optional caching.

## Installation

The package is published to GitHub Packages. Point the `@oliverlorenz` scope at the GitHub registry in your `.npmrc`:

```ini
@oliverlorenz:registry=https://npm.pkg.github.com
```

Then install it with npm:

```bash
npm install @oliverlorenz/lib-notion-repository
```

## Usage

This package is ESM-only. Use `import`, not `require`.

Extend `AbstractNotionRepository` for a Notion database. The constructor takes a Notion client, the database ID, the name of the title property and, optionally, a cache service (`NoCacheService` by default; `MemoryCacheService` and `FileCacheService` are also available).

```typescript
import type { NotionClient } from '@oliverlorenz/lib-notion';
import { AbstractNotionRepository, MemoryCacheService } from '@oliverlorenz/lib-notion-repository';

class TaskRepository extends AbstractNotionRepository {
  constructor(notionClient: NotionClient) {
    super(notionClient, '<database-id>', 'Name', new MemoryCacheService());
  }
}

const tasks = new TaskRepository(notionClient);
const task = await tasks.getByTitleOrFail('Write README');
const all = await tasks.list();
```

Use `AbstractNotionRepositoryMapper` to map raw Notion pages to your own entities and back.
