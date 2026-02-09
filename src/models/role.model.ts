import { dbManager } from "@/database/index";

export interface RoleEntity {
  id: number;
  name: string;
  code: string;
  description?: string;
  created_at: Date;
}

export class RoleModel {
  public static async getAll(): Promise<RoleEntity[]> {
    const db = await dbManager.getSqlite();
    return await db.all("SELECT * FROM sys_roles");
  }

  public static async findById(id: number): Promise<RoleEntity | null> {
    const db = await dbManager.getSqlite();
    const row = await db.get("SELECT * FROM sys_roles WHERE id = ?", [id]);
    return row || null;
  }

  public static async create(data: Partial<RoleEntity>): Promise<number> {
    const db = await dbManager.getSqlite();
    const result = await db.run("INSERT INTO sys_roles (name, code, description, created_at) VALUES (?, ?, ?, ?)", [
      data.name,
      data.code,
      data.description,
      new Date(),
    ]);
    return result.lastID!;
  }

  public static async delete(id: number): Promise<void> {
    const db = await dbManager.getSqlite();
    await db.run("DELETE FROM sys_roles WHERE id = ?", [id]);
  }

  public static async assignPermission(roleId: number, permissionId: number): Promise<void> {
    const db = await dbManager.getSqlite();
    await db.run("INSERT OR IGNORE INTO sys_role_permissions (role_id, permission_id) VALUES (?, ?)", [roleId, permissionId]);
  }

  public static async getPermissions(roleId: number): Promise<any[]> {
    const db = await dbManager.getSqlite();
    return await db.all(
      `SELECT p.* FROM sys_permissions p 
       JOIN sys_role_permissions rp ON p.id = rp.permission_id 
       WHERE rp.role_id = ?`,
      [roleId],
    );
  }
}
