import { Knex } from "knex";

// #region 示例表结构同步

/**
 * 示例表架构同步类
 */
export class ExampleSchemaSync {
  public static readonly targetDb: 'mysql' | 'pgsql' | 'sqlite' = 'sqlite';

  constructor(private knex: Knex) {}

  public async sync(): Promise<void> {
    const tableName = "sys_example";
    // 检查表是否存在
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.bigIncrements("id").unsigned().primary();
        table.string("name", 255).notNullable().comment("名称");
        table.datetime("created_at").defaultTo(this.knex.fn.now());
        table.comment("示例表");
      });
    }
  }
}

// #endregion
