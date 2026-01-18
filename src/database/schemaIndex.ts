import { Knex } from "knex";
import { ExampleSchemaSync } from "./schema/example";
import { TaskSchemaSync } from "./schema/task";
import { initKnex } from "./knex";
import { AppConfig } from "@/interfaces/config";
import { log } from "../utils/logger";

// #region 架构同步服务

/**
 * 架构同步服务，负责初始化所有定义的表结构
 */
export class SchemaSyncService {
  private knex: Knex;

  constructor(config: AppConfig) {
    this.knex = initKnex(config);
  }

  /**
   * 执行所有表结构的同步
   */
  public async syncAll(): Promise<void> {
    log.info("[SchemaSync] Starting database schema synchronization...");

    try {
      // 实例化并运行各个同步类
      await new ExampleSchemaSync(this.knex).sync();
      await new TaskSchemaSync(this.knex).sync();

      log.info("[SchemaSync] All tables synchronized successfully.");
    } catch (error) {
      log.error("[SchemaSync] Schema synchronization failed:", error);
      throw error;
    } finally {
      // 同步完成后销毁临时连接
      await this.knex.destroy();
    }
  }
}

// #endregion
