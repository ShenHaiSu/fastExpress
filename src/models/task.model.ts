import { dbManager } from '@/database/index';

// #region 任务数据模型

export interface TaskCreateInput {
  task_no: string;
  task_type: string;
  worker_file_name: string;
  payload_path: string;
}

/**
 * 任务模型层，封装 SQL 操作
 */
export class TaskModel {
  /**
   * 创建新任务
   * @param data 任务数据
   */
  public static async create(data: TaskCreateInput): Promise<number> {
    const db = await dbManager.getSqlite();
    const sql = `
      INSERT INTO sys_task (task_no, task_type, worker_file_name, payload_path, task_status, created_at)
      VALUES (?, ?, ?, ?, 'PENDING', ?)
    `;
    const result = await db.run(sql, [
      data.task_no,
      data.task_type,
      data.worker_file_name,
      data.payload_path,
      new Date(),
    ]);
    
    return result.lastID!;
  }

  /**
   * 根据 ID 获取任务
   * @param id 任务 ID
   */
  public static async getById(id: number): Promise<any> {
    const db = await dbManager.getSqlite();
    const row = await db.get("SELECT * FROM sys_task WHERE id = ?", [id]);
    return row;
  }
}

// #endregion
