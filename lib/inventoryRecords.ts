export type InventoryRecordIdentity = {
  inventory_id?: unknown;
  stock_no?: unknown;
  objectID?: unknown;
  id?: unknown;
};

const EMPTY_RECORD_KEYS = new Set(["", "n/a", "na", "none", "null", "undefined"]);

export function getInventoryRecordKey(
  record: InventoryRecordIdentity
): string | null {
  const rawKey =
    record.stock_no ?? record.inventory_id ?? record.objectID ?? record.id;
  if (rawKey == null) return null;

  const key = String(rawKey).trim().toLowerCase();
  return EMPTY_RECORD_KEYS.has(key) ? null : key;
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
