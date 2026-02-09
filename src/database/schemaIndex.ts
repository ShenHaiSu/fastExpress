import { Knex } from "knex";
import { ExampleSchemaSync } from "@/database/schema/example";
import { TaskSchemaSync } from "@/database/schema/task";
import { UserSchemaSync } from "@/database/schema/user";
import { getMysqlKnex, getPgKnex, getSqliteKnex } from "@/database/knex";
import { AppConfig } from "@/interfaces/config";
import { log } from "@/utils/logger";

// #region 架构同步服务

/**
 * 架构同步服务，负责初始化所有定义的表结构
 */
export class SchemaSyncService {
  private knexMap: Map<string, Knex> = new Map();

  constructor(private config: AppConfig) {
    this.initKnexInstances();
  }

  private initKnexInstances() {
    if (this.config.MYSQL.OPEN_USE) {
      this.knexMap.set('mysql', getMysqlKnex(this.config));
    }
    if (this.config.PGSQL.OPEN_USE) {
      this.knexMap.set('pgsql', getPgKnex(this.config));
    }
    if (this.config.SQLITE.OPEN_USE) {
      // Default sqlite connection
      this.knexMap.set('sqlite', getSqliteKnex(this.config));
    }
  }

  /**
   * 执行所有表结构的同步
   */
  public async syncAll(): Promise<void> {
    log.info("[SchemaSync] 正在开始数据库架构同步...");

    const schemas = [
        ExampleSchemaSync,
        TaskSchemaSync,
        UserSchemaSync
    ];

    try {
      for (const SchemaClass of schemas) {
          const targetDb = SchemaClass.targetDb;
          const knex = this.knexMap.get(targetDb);
          
          if (!knex) {
              log.warn(`[SchemaSync] 跳过 ${SchemaClass.name}，因为数据库 '${targetDb}' 未启用或未配置。`);
              continue;
          }

          await new SchemaClass(knex).sync();
      }

      log.info("[SchemaSync] 所有表已成功同步。");
    } catch (error) {
      log.error("[SchemaSync] 架构同步失败:", error);
      throw error;
    } finally {
      // 同步完成后销毁临时连接
      for (const knex of this.knexMap.values()) {
          await knex.destroy();
      }
    }
  }
}

// #endregion
