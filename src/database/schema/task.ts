import { Knex } from "knex";

// #region 任务管理表结构同步

/**
 * 任务表架构同步类
 */
export class TaskSchemaSync {
  public static readonly targetDb: "mysql" | "pgsql" | "sqlite" = "sqlite";

  constructor(private knex: Knex) {}

  public async sync(): Promise<void> {
    const tableName = "sys_task";
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.bigIncrements("id").unsigned().primary();
        table.string("task_no", 50).notNullable().unique().comment("任务编号");
        table.string("task_type", 50).notNullable().comment("任务类型");
        table.string("task_status", 20).defaultTo("PENDING").comment("任务状态: PENDING, RUNNING, COMPLETED, FAILED");
        table.string("worker_file_name", 255).notNullable().comment("Worker 脚本文件名");
        table.string("payload_path", 500).comment("载荷文件路径");
        table.string("output_path", 500).comment("输出文件路径");
        table.string("error_message", 1000).comment("错误信息");
        table.integer("progress").defaultTo(0).comment("进度百分比");
        table.datetime("started_at").comment("开始时间");
        table.datetime("completed_at").comment("完成时间");
        table.datetime("created_at").defaultTo(this.knex.fn.now());
        table.comment("子任务管理表");
      });
    }
  }
}

// #endregion
