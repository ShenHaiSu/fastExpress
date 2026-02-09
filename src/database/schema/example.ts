import { Knex } from "knex";
import { SchemaSyncBase } from "./base";

// #region 示例表结构同步

/**
 * 示例表架构同步类
 */
export class ExampleSchemaSync extends SchemaSyncBase {
  public static readonly targetDb: 'mysql' | 'pgsql' | 'sqlite' = 'sqlite';

  constructor(knex: Knex) {
    super(knex);
    this.init();
  }

  private init(): void {
    const tableName = "sys_example";
    
    this.createTableSmart(tableName, (table) => {
      table.bigIncrements("id").unsigned().primary();
      table.string("name", 255).notNullable().comment("名称");
      table.datetime("created_at").defaultTo(this.knex.fn.now());
      table.comment("示例表");
    });
  }
}

// #endregion
