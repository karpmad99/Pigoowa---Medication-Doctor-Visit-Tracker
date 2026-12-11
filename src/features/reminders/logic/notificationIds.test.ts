import { describe, expect, it } from 'vitest';
import { assignNotificationIds } from './notificationIds';

describe('assignNotificationIds', () => {
  it('gives the same number to the same key every time', () => {
    const first = assignNotificationIds(['dose:2026-10-15T08:00#0', 'stock:2026-10-16']);
    const second = assignNotificationIds(['stock:2026-10-16', 'dose:2026-10-15T08:00#0']);
    expect(first.get('dose:2026-10-15T08:00#0')).toBe(second.get('dose:2026-10-15T08:00#0'));
    expect(first.get('stock:2026-10-16')).toBe(second.get('stock:2026-10-16'));
  });

  it('gives positive 31-bit numbers, all different within one plan', () => {
    const keys = Array.from(
      { length: 5000 },
      (_, index) => `dose:2026-10-15T08:00#${String(index)}`,
    );
    const ids = assignNotificationIds(keys);
    const values = [...ids.values()];
    expect(new Set(values).size).toBe(keys.length);
    for (const id of values) {
      expect(Number.isInteger(id)).toBe(true);
      expect(id).toBeGreaterThan(0);
      expect(id).toBeLessThanOrEqual(0x7fffffff);
    }
  });

  it('is empty for no keys', () => {
    expect(assignNotificationIds([]).size).toBe(0);
  });
});
