import Dexie, { type EntityTable } from "dexie";

export interface DrawOption {
  id: number;
  name: string;
  order: number;
}

export interface DrawConfig {
  id: number;
  name: string;
  options: DrawOption[];
  createdAt: number;
  updatedAt: number;
}

const db = new Dexie("RandomPieDB") as Dexie & {
  options: EntityTable<DrawOption, "id">;
  configurations: EntityTable<DrawConfig, "id">;
};

db.version(1).stores({
  options: "++id, name, order",
});

db.version(2).stores({
  options: "++id, name, order",
  configurations: "++id, name, createdAt, updatedAt",
});

export async function migrateIfNeeded(): Promise<void> {
  const configCount = await db.configurations.count();
  if (configCount > 0) return;

  const existingOptions = await db.options.orderBy("order").toArray();
  if (existingOptions.length > 0) {
    await db.configurations.add({
      name: "Default",
      options: existingOptions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  } else {
    const defaultOptions: DrawOption[] = [
      { id: 1, name: "Option 1", order: 1 },
      { id: 2, name: "Option 2", order: 2 },
    ];
    await db.configurations.add({
      name: "Default",
      options: defaultOptions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }
}

export async function getAllConfigs(): Promise<DrawConfig[]> {
  return db.configurations.orderBy("createdAt").toArray();
}

export async function saveConfig(
  name: string,
  options: DrawOption[]
): Promise<number> {
  return db.configurations.add({
    name,
    options,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
}

export async function updateConfigOptions(
  id: number,
  options: DrawOption[]
): Promise<void> {
  await db.configurations.update(id, {
    options,
    updatedAt: Date.now(),
  });
}

export async function renameConfig(id: number, name: string): Promise<void> {
  await db.configurations.update(id, { name, updatedAt: Date.now() });
}

export async function deleteConfig(id: number): Promise<void> {
  await db.configurations.delete(id);
}

export { db };
