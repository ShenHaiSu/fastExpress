import { AppConfig } from "@/interfaces/config";
import { Knex, knex } from "knex";
import path from "path";

// #region Knex 实例配置

/**
 * 获取 Knex 配置对象
 * @param config 应用配置
 * @returns Knex.Config
 */
export const getKnexConfig = (config: AppConfig): Knex.Config => {
  const { DB_TYPE } = config;

  switch (DB_TYPE) {
    case "mysql":
      return {
        client: "mysql2",
        connection: {
          host: config.DB_HOST,
          port: config.DB_PORT,
          user: config.DB_USER,
          password: config.DB_PASSWORD,
          database: config.DB_NAME,
        },
      };
    case "postgres":
      return {
        client: "pg",
        connection: {
          host: config.DB_HOST,
          port: config.DB_PORT,
          user: config.DB_USER,
          password: config.DB_PASSWORD,
          database: config.DB_NAME,
        },
      };
    case "sqlite":
    default:
      return {
        client: "sqlite3",
        connection: {
          filename: path.resolve(process.cwd(), config.DB_SQLITE_PATH || "./data/database.sqlite"),
        },
        useNullAsDefault: true,
      };
  }
};

/**
 * 创建并初始化 Knex 实例（主要用于 DDL 架构同步）
 * @param config 应用配置
 * @returns Knex 实例
 */
export const initKnex = (config: AppConfig): Knex => {
  return knex(getKnexConfig(config));
};

// #endregion
