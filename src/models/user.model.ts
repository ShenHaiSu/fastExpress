import { dbManager } from "@/database/index";
import { AppError } from "@/middlewares/error-handler";

export interface UserEntity {
  id: number;
  username: string;
  password?: string;
  nickname?: string;
  email?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export class UserModel {
  public static async findByUsername(username: string): Promise<UserEntity | null> {
    const db = await dbManager.getSqlite();
    const row = await db.get("SELECT * FROM sys_users WHERE username = ?", [username]);
    return row || null;
  }

  public static async findById(id: number): Promise<UserEntity | null> {
    const db = await dbManager.getSqlite();
    const row = await db.get("SELECT * FROM sys_users WHERE id = ?", [id]);
    return row || null;
  }

  public static async create(data: Partial<UserEntity>): Promise<number> {
    const db = await dbManager.getSqlite();
    const result = await db.run(
      `INSERT INTO sys_users (username, password, nickname, email, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.username, data.password, data.nickname, data.email, new Date(), new Date()],
    );
    return result.lastID!;
  }

  public static async getUserPermissions(userId: number): Promise<string[]> {
    const db = await dbManager.getSqlite();
    const rows = await db.all(
      `SELECT DISTINCT p.code 
       FROM sys_permissions p
       JOIN sys_role_permissions rp ON p.id = rp.permission_id
       JOIN sys_user_roles ur ON rp.role_id = ur.role_id
       WHERE ur.user_id = ?`,
      [userId],
    );
    return rows.map((row) => row.code);
  }

  public static async assignRole(userId: number, roleId: number): Promise<void> {
    const db = await dbManager.getSqlite();
    await db.run("INSERT OR IGNORE INTO sys_user_roles (user_id, role_id) VALUES (?, ?)", [userId, roleId]);
  }

  public static async getAllUsers(): Promise<UserEntity[]> {
    const db = await dbManager.getSqlite();
    return await db.all("SELECT id, username, nickname, email, is_active, created_at, updated_at FROM sys_users");
  }

  public static async update(id: number, data: Partial<UserEntity>): Promise<void> {
    const db = await dbManager.getSqlite();
    const sets: string[] = [];
    const params: any[] = [];

    if (data.nickname !== undefined) {
      sets.push("nickname = ?");
      params.push(data.nickname);
    }
    if (data.email !== undefined) {
      sets.push("email = ?");
      params.push(data.email);
    }
    if (data.is_active !== undefined) {
      sets.push("is_active = ?");
      params.push(data.is_active ? 1 : 0);
    }

    if (sets.length === 0) return;

    sets.push("updated_at = ?");
    params.push(new Date());
    params.push(id);

    await db.run(`UPDATE sys_users SET ${sets.join(", ")} WHERE id = ?`, params);
  }

  public static async delete(id: number): Promise<void> {
    const db = await dbManager.getSqlite();
    await db.run("DELETE FROM sys_users WHERE id = ?", [id]);
  }
}
