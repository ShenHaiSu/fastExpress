import { AppConfig } from '@/interfaces/config';
import { dbManager, DatabaseManager } from '@/database/index';

// #region 子进程数据库连接池

/**
 * 子进程专用数据库连接管理
 */
export class WorkerDatabase {
  
  /**
   * 初始化子进程数据库连接
   * @param config 应用配置
   */
  public static async init(config: AppConfig): Promise<void> {
    // 子进程通常限制较小的连接数
    await dbManager.init(config);
  }

  /**
   * 获取数据库管理器实例
   */
  public static get manager(): DatabaseManager {
    return dbManager;
  }

  /**
   * 获取 MySQL 连接池
   */
  public static get mysql() {
    return dbManager.getMysql();
  }

  /**
   * 获取 Postgres 连接池
   */
  public static get pgsql() {
    return dbManager.getPgsql();
  }

  /**
   * 获取 SQLite 连接对象
   * @param filename 可选的文件名
   */
  public static async sqlite(filename?: string) {
    return await dbManager.getSqlite(filename);
  }
}

// 导出便捷访问
export const workerDb = WorkerDatabase;

// #endregion
