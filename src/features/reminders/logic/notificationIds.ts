/**
 * The phone identifies a scheduled notification by a 31-bit number, but the application identifies a reminder
 * by a text key. The number comes from the key (FNV-1a), so the same reminder gets the same number on every
 * plan and scheduling it again replaces it instead of duplicating it. If two keys of one plan land on the same
 * number, the later one moves up to the next free one.
 */
export function assignNotificationIds(keys: readonly string[]): Map<string, number> {
  const ids = new Map<string, number>();
  const used = new Set<number>();
  for (const key of keys) {
    let id = hashKey(key);
    while (used.has(id)) id = id === 0x7fffffff ? 1 : id + 1;
    used.add(id);
    ids.set(key, id);
  }
  return ids;
}

function hashKey(key: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  const id = (hash >>> 0) & 0x7fffffff;
  return id === 0 ? 1 : id;
}
