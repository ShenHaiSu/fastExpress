import { Knex } from "knex";

/**
 * 数据库原子任务接口
 */
export interface SyncTask {
  name: string;
  execute: () => Promise<void>;
}

/**
 * 架构同步基类 - 提供工业级的自动剥离外键与触发器功能
 */
export abstract class SchemaSyncBase {
  protected tasks: SyncTask[] = [];

  constructor(protected knex: Knex) {}

  /**
   * 获取当前类定义的所有同步任务
   */
  public getTasks(): SyncTask[] {
    return this.tasks;
  }

  /**
   * 增强型创建表方法
   * 自动识别并剥离外键定义，将其放入第二阶段执行
   *
   * @param tableName 表名
   * @param callback 建表回调
   */
  protected createTableSmart(tableName: string, callback: (table: Knex.CreateTableBuilder) => void): void {
    const foreignKeyActions: Array<(table: Knex.TableBuilder) => void> = [];

    // 1. 定义结构初始化任务
    this.tasks.push({
      name: `create_table:${tableName}`,
      execute: async () => {
        const exists = await this.knex.schema.hasTable(tableName);
        if (!exists) {
          await this.knex.schema.createTable(tableName, (table) => {
            // 创建一个代理对象来拦截外键定义
            const proxy = new Proxy(table, {
              get(target, prop, receiver) {
                const original = (target as any)[prop];
                if (prop === "foreign") {
                  // 拦截外键定义，保存到延迟执行数组中
                  return (...args: any[]) => {
                    foreignKeyActions.push((t) =>
                      t
                        .foreign(args[0])
                        .references(args[1] || args[0])
                        .inTable(args[2] || ""),
                    );
                    // 返回 target 以便链式调用，但实际上我们剥离了它
                    return target;
                  };
                }
                return typeof original === "function" ? original.bind(target) : original;
              },
            });
            callback(proxy as any);
          });
        }
      },
    });

    // 2. 定义外键/约束任务 (自动剥离)
    // 注意：这里我们通过 alter table 的方式在第二轮尝试中添加外键
    this.tasks.push({
      name: `add_foreign_keys:${tableName}`,
      execute: async () => {
        if (foreignKeyActions.length > 0) {
          await this.knex.schema.alterTable(tableName, (table) => {
            for (const action of foreignKeyActions) {
              action(table);
            }
          });
        }
      },
    });
  }

  /**
   * 注册自定义触发器任务
   */
  protected addTriggerTask(name: string, sql: string): void {
    this.tasks.push({
      name: `create_trigger:${name}`,
      execute: async () => {
        await this.knex.raw(sql);
      },
    });
  }

  /**
   * 兼容旧版的 sync 方法，默认执行所有任务
   */
  public async sync(): Promise<void> {
    for (const task of this.tasks) {
      await task.execute();
    }
  }
}
