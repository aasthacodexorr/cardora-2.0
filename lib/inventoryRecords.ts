export type InventoryRecordIdentity = {
  inventory_id?: unknown;
  stock_no?: unknown;
  vin?: unknown;
  objectID?: unknown;
  id?: unknown;
};

const EMPTY_RECORD_KEYS = new Set(["", "n/a", "na", "none", "null", "undefined"]);

export function getInventoryRecordKey(
  record: InventoryRecordIdentity
): string | null {
  const candidates = [
    record.stock_no,
    record.inventory_id,
    record.vin,
    record.objectID,
    record.id,
  ];

  for (const rawKey of candidates) {
    if (rawKey == null) continue;
    const key = String(rawKey).trim().toLowerCase();
    if (!EMPTY_RECORD_KEYS.has(key)) {
      return key;
    }
  }

  return null;
}

export function dedupeInventoryRecords<T extends InventoryRecordIdentity>(
  records: T[]
): T[] {
  const seen = new Set<string>();

  return records.filter((record) => {
    const key = getInventoryRecordKey(record);
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
