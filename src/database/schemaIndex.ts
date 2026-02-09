import { Knex } from "knex";
import { ExampleSchemaSync } from "@/database/schema/example";
import { TaskSchemaSync } from "@/database/schema/task";
import { UserSchemaSync } from "@/database/schema/user";
import { getMysqlKnex, getPgKnex, getSqliteKnex } from "@/database/knex";
import { AppConfig } from "@/interfaces/config";
import { log } from "@/utils/logger";

// #region 架构同步定义

/**
 * 数据库同步任务接口
 */
export interface SyncTask {
  name: string;
  group: string;
  execute: () => Promise<void>;
}

/**
 * 架构同步服务，负责初始化所有定义的表结构
 */
export class SchemaSyncService {
  private knexMap: Map<string, Knex> = new Map();
  private taskQueue: SyncTask[] = [];
  private failedTasks: Array<{ task: SyncTask; error: any; index: number }> = [];

  constructor(private config: AppConfig) {
    this.initKnexInstances();
  }

  private initKnexInstances() {
    if (this.config.MYSQL.OPEN_USE) {
      this.knexMap.set("mysql", getMysqlKnex(this.config));
    }
    if (this.config.PGSQL.OPEN_USE) {
      this.knexMap.set("pgsql", getPgKnex(this.config));
    }
    if (this.config.SQLITE.OPEN_USE) {
      this.knexMap.set("sqlite", getSqliteKnex(this.config));
    }
  }

  /**
   * 执行所有表结构的同步
   */
  public async syncAll(): Promise<void> {
    log.info("[SchemaSync] 正在开始数据库架构同步 (工业级双循环模式)...");

    const schemaClasses = [ExampleSchemaSync, TaskSchemaSync, UserSchemaSync];
    
    // 1. 收集所有任务
    this.collectTasks(schemaClasses);

    try {
      // 2. 第一轮尝试：运行全部初始化和对比更新行为
      log.info(`[SchemaSync] 第一轮尝试：开始执行 ${this.taskQueue.length} 个同步任务...`);
      for (let i = 0; i < this.taskQueue.length; i++) {
        const task = this.taskQueue[i];
        try {
          await task.execute();
          log.debug(`[SchemaSync] [PASS 1] 成功: ${task.group} -> ${task.name}`);
        } catch (error: any) {
          log.warn(`[SchemaSync] [PASS 1] 失败 (已记录，待二次重试): ${task.group} -> ${task.name}. 错误: ${error.message}`);
          this.failedTasks.push({ task, error, index: i });
        }
      }

      // 3. 第二轮尝试：将错误列表按照索引从小到大进行二次尝试
      if (this.failedTasks.length > 0) {
        log.info(`[SchemaSync] 第二轮尝试：重新执行 ${this.failedTasks.length} 个失败的任务...`);
        for (const item of this.failedTasks) {
          try {
            await item.task.execute();
            log.info(`[SchemaSync] [PASS 2] 修复成功: ${item.task.group} -> ${item.task.name}`);
          } catch (retryError: any) {
            log.error(`[SchemaSync] [PASS 2] 致命错误: 任务 "${item.task.name}" 在第二次尝试后仍失败。`);
            log.error(`[SchemaSync] 原始错误: ${item.error.message}`);
            log.error(`[SchemaSync] 重试错误: ${retryError.message}`);
            throw new Error(`数据库架构同步失败: ${item.task.group} -> ${item.task.name}`);
          }
        }
      }

      log.info("[SchemaSync] 数据库架构同步成功完成。");
    } catch (error) {
      log.error("[SchemaSync] 架构同步流程被终止:", error);
      throw error;
    } finally {
      await this.cleanup();
    }
  }

  /**
   * 收集所有 Schema 类中的任务
   */
  private collectTasks(schemaClasses: any[]) {
    for (const SchemaClass of schemaClasses) {
      const targetDb = SchemaClass.targetDb;
      const knex = this.knexMap.get(targetDb);

      if (!knex) {
        log.warn(`[SchemaSync] 跳过 ${SchemaClass.name}，因为数据库 '${targetDb}' 未启用。`);
        continue;
      }

      const instance = new SchemaClass(knex);
      
      // 如果类实现了 getTasks 方法，则调用它获取原子任务
      if (typeof instance.getTasks === 'function') {
        const tasks = instance.getTasks();
        this.taskQueue.push(...tasks.map((t: any) => ({
          ...t,
          group: SchemaClass.name
        })));
      } else {
        // 兼容模式：如果没实现 getTasks，则将整个 sync 视为一个任务
        this.taskQueue.push({
          name: "full_sync",
          group: SchemaClass.name,
          execute: () => instance.sync()
        });
      }
    }
  }

  private async cleanup() {
    for (const knex of this.knexMap.values()) {
      await knex.destroy();
    }
    this.knexMap.clear();
    this.taskQueue = [];
    this.failedTasks = [];
  }
}

// #endregion
