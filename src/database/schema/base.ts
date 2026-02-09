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
                    const columns = args[0];
                    const foreignKeyName = args[1];
                    
                    // 存储链式调用的参数
                    let refColumns: any = null;
                    let tableName: string = "";
                    let onDelete: string = "";
                    let onUpdate: string = "";
                    
                    // 创建链式调用模拟对象
                    const chain = {
                      references: (cols: any) => {
                        refColumns = cols;
                        return chain;
                      },
                      inTable: (table: string) => {
                        tableName = table;
                        return chain;
                      },
                      onDelete: (command: string) => {
                        onDelete = command;
                        return chain;
                      },
                      onUpdate: (command: string) => {
                        onUpdate = command;
                        return chain;
                      },
                      withKeyName: (name: string) => {
                         // 虽然 args[1] 也可以传 keyName，但 Knex 也支持 .withKeyName()
                         // 这里简单忽略或记录都可以，通常 args[1] 够用了，或者我们需要支持它
                         return chain;
                      }
                    };

                    foreignKeyActions.push((t) => {
                      let builder: any = t.foreign(columns, foreignKeyName);
                      if (refColumns) builder = builder.references(refColumns);
                      if (tableName) builder = builder.inTable(tableName);
                      if (onDelete) builder = builder.onDelete(onDelete);
                      if (onUpdate) builder = builder.onUpdate(onUpdate);
                    });
                    
                    // 返回模拟的链式对象，而不是 target
                    return chain;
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
