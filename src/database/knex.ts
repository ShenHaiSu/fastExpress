import { AppConfig } from "@/interfaces/config";
import { Knex, knex } from "knex";
import path from "path";
import fs from "fs";

// #region Knex 实例配置

/**
 * 获取 MySQL Knex 实例
 */
export const getMysqlKnex = (config: AppConfig): Knex => {
  return knex({
    client: "mysql2",
    connection: {
      host: config.MYSQL.HOST,
      port: config.MYSQL.PORT,
      user: config.MYSQL.USER,
      password: config.MYSQL.PASSWORD,
      database: config.MYSQL.DB_NAME,
    },
  });
};

/**
 * 获取 PostgreSQL Knex 实例
 */
export const getPgKnex = (config: AppConfig): Knex => {
  return knex({
    client: "pg",
    connection: {
      host: config.PGSQL.HOST,
      port: config.PGSQL.PORT,
      user: config.PGSQL.USER,
      password: config.PGSQL.PASSWORD,
      database: config.PGSQL.DB_NAME,
    },
  });
};

/**
 * 获取 SQLite Knex 实例
 */
export const getSqliteKnex = (config: AppConfig, dbName?: string): Knex => {
  const filename = dbName || config.SQLITE.MAIN_DB_NAME;
  const dbDir = path.resolve(process.cwd(), config.SQLITE.DB_DIR);
  
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = path.join(dbDir, filename);
  return knex({
    client: "sqlite3",
    connection: {
      filename: dbPath,
    },
    useNullAsDefault: true,
  });
};

// #endregion
