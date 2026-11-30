/** Parse and validate a saved snapshot without changing the storage value. */
export function inspectSnapshot(raw, validate) {
  if (raw === null) return { status: 'empty', data: null, error: '' };
  try {
    return { status: 'valid', data: validate(JSON.parse(raw)), error: '' };
  } catch (error) {
    return { status: 'invalid', data: null, error: error?.message || 'Saved classroom data could not be read.' };
  }
}

/** Keep a known-good in-memory classroom exportable if storage is cleared or corrupted. */
export function retainClassroomExportAvailability(previouslyAvailable, snapshotStatus) {
  return snapshotStatus === 'valid' || previouslyAvailable;
}

/** localStorage.clear() emits key === null, so treat it as removing this classroom too. */
export function isClassroomStorageChange(event, storage, key) {
  return event?.storageArea === storage && (event.key === key || event.key === null);
}

/** Guard a write against the exact snapshot this tab last loaded or reconciled. */
export function writeSnapshotIfUnchanged(storage, key, expectedRaw, nextRaw) {
  const actualRaw = storage.getItem(key);
  if (actualRaw !== expectedRaw) return { status: 'conflict', actualRaw };
  storage.setItem(key, nextRaw);
  return { status: 'written', raw: nextRaw };
}
