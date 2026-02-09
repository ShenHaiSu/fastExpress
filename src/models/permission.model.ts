import { dbManager } from "@/database/index";

export interface PermissionEntity {
  id: number;
  name: string;
  code: string;
  description?: string;
  created_at: Date;
}

export class PermissionModel {
  public static async getAll(): Promise<PermissionEntity[]> {
    const db = await dbManager.getSqlite();
    return await db.all("SELECT * FROM sys_permissions");
  }

  public static async create(data: Partial<PermissionEntity>): Promise<number> {
    const db = await dbManager.getSqlite();
    const result = await db.run("INSERT INTO sys_permissions (name, code, description, created_at) VALUES (?, ?, ?, ?)", [
      data.name,
      data.code,
      data.description,
      new Date(),
    ]);
    return result.lastID!;
  }

  public static async delete(id: number): Promise<void> {
    const db = await dbManager.getSqlite();
    await db.run("DELETE FROM sys_permissions WHERE id = ?", [id]);
  }
}
