import { Knex } from "knex";
import { ExampleSchemaSync } from "@/database/schema/example";
import { TaskSchemaSync } from "@/database/schema/task";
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
    log.info("[SchemaSync] Starting database schema synchronization...");

    const schemas = [
        ExampleSchemaSync,
        TaskSchemaSync
    ];

    try {
      for (const SchemaClass of schemas) {
          const targetDb = SchemaClass.targetDb;
          const knex = this.knexMap.get(targetDb);
          
          if (!knex) {
              log.warn(`[SchemaSync] Skipping ${SchemaClass.name} because database '${targetDb}' is not enabled or configured.`);
              continue;
          }

          await new SchemaClass(knex).sync();
      }

      log.info("[SchemaSync] All tables synchronized successfully.");
    } catch (error) {
      log.error("[SchemaSync] Schema synchronization failed:", error);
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
