/**
 * A tiny plug-and-play registry. Calculation systems (numerology tables today, panchangam
 * traditions and ayanamsas tomorrow) register themselves here, so the UI can list them,
 * switch between them and accept new ones without touching existing code.
 */
export interface Registrable {
  readonly id: string;
}

export interface Registry<T extends Registrable> {
  readonly ids: readonly T['id'][];
  readonly all: readonly T[];
  get(id: T['id']): T;
  find(id: string): T | undefined;
  has(id: string): id is T['id'];
  readonly defaultItem: T;
}

export function createRegistry<T extends Registrable>(
  items: readonly T[],
  defaultId: T['id'] = items[0]!.id,
): Registry<T> {
  const map = new Map<string, T>();
  for (const item of items) {
    if (map.has(item.id)) throw new Error(`Duplicate registry id "${item.id}"`);
    map.set(item.id, item);
  }
  const defaultItem = map.get(defaultId);
  if (!defaultItem) throw new Error(`Unknown default id "${defaultId}"`);

  return {
    ids: items.map((i) => i.id),
    all: items,
    defaultItem,
    get(id) {
      const item = map.get(id);
      if (!item) throw new Error(`Unknown registry id "${id}"`);
      return item;
    },
    find: (id) => map.get(id),
    has: (id): id is T['id'] => map.has(id),
  };
}
