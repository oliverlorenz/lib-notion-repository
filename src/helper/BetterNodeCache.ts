import NodeCache from 'node-cache';

export class BetterNodeCache extends NodeCache {
  public getOrFail<T>(key: NodeCache.Key): T {
    const result = this.get<T>(key);
    if (result === undefined) {
      throw new Error(`cachekey "${key}" is empty`);
    }
    return result;
  }
}
