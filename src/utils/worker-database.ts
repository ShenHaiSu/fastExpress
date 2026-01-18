import { AppConfig } from '@/interfaces/config';
import { DatabaseProvider, DbDriver } from '@/database/index';

// #region 子进程数据库连接池

/**
 * 子进程专用数据库连接管理
 */
export class WorkerDatabase {
  private static driver: DbDriver;

  /**
   * 初始化子进程数据库连接
   * @param config 应用配置
   */
  public static init(config: AppConfig): void {
    // 子进程通常限制较小的连接数
    this.driver = DatabaseProvider.init(config);
  }

  /**
   * 获取数据库驱动实例
   */
  public static get db(): DbDriver {
    if (!this.driver) {
      throw new Error('Worker database not initialized. Call WorkerDatabase.init(config) first.');
    }
    return this.driver;
  }
}

// 导出便捷访问
export const workerDb = WorkerDatabase;

// #endregion
