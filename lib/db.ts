import Dexie, { type EntityTable } from "dexie";

export interface DrawOption {
  id: number;
  name: string;
  order: number;
}

const db = new Dexie("RandomPieDB") as Dexie & {
  options: EntityTable<DrawOption, "id">;
};

db.version(1).stores({
  options: "++id, name, order",
});

export async function getAllOptions(): Promise<DrawOption[]> {
  return db.options.orderBy("order").toArray();
}

export async function addOption(name: string): Promise<number> {
  const count = await db.options.count();
  if (count >= 30) throw new Error("Maximum 30 options allowed");
  return db.options.add({ name, order: count + 1 });
}

export async function updateOption(
  id: number,
  changes: Partial<Pick<DrawOption, "name" | "order">>
): Promise<number> {
  return db.options.update(id, changes);
}

export async function deleteOption(id: number): Promise<void> {
  const option = await db.options.get(id);
  if (!option) return;
  await db.options.delete(id);
  const remaining = await db.options.orderBy("order").toArray();
  for (let i = 0; i < remaining.length; i++) {
    if (remaining[i].order !== i + 1) {
      await db.options.update(remaining[i].id, { order: i + 1 });
    }
  }
}

export async function clearOptions(): Promise<void> {
  await db.options.clear();
}

export async function seedDefaults(): Promise<void> {
  const count = await db.options.count();
  if (count === 0) {
    await db.options.bulkAdd([
      { name: "Option 1", order: 1 },
      { name: "Option 2", order: 2 },
    ]);
  }
}

export { db };
