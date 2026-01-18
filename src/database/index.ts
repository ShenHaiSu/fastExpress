import { AppConfig } from "@/interfaces/config";
import mysql, { Pool as MySqlPool } from "mysql2/promise";
import { Pool as PgPool } from "pg";
import sqlite3 from "sqlite3";
import { Database } from "sqlite";
import { open } from "sqlite";

// #region 运行时数据库驱动接口

/**
 * 统一的数据库驱动接口，保留原生 SQL 执行能力
 */
export interface DbDriver {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  execute(sql: string, params?: any[]): Promise<any>;
  close(): Promise<void>;
}

// #endregion

// #region 各数据库驱动实现

/**
 * MySQL 驱动实现
 */
class MySqlDriver implements DbDriver {
  private pool: MySqlPool;
  constructor(config: AppConfig) {
    this.pool = mysql.createPool({
      host: config.DB_HOST,
      port: config.DB_PORT,
      user: config.DB_USER,
      password: config.DB_PASSWORD,
      database: config.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const [rows] = await this.pool.execute(sql, params);
    return rows as T[];
  }
  async execute(sql: string, params?: any[]): Promise<any> {
    return await this.pool.execute(sql, params);
  }
  async close() {
    await this.pool.end();
  }
}

/**
 * PostgreSQL 驱动实现
 */
class PgDriver implements DbDriver {
  private pool: PgPool;
  constructor(config: AppConfig) {
    this.pool = new PgPool({
      host: config.DB_HOST,
      port: config.DB_PORT,
      user: config.DB_USER,
      password: config.DB_PASSWORD,
      database: config.DB_NAME,
    });
  }
  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    // 自动将 ? 转换为 $1, $2 等
    const formattedSql = this.formatSql(sql);
    const result = await this.pool.query(formattedSql, params);
    return result.rows as T[];
  }
  async execute(sql: string, params?: any[]): Promise<any> {
    const formattedSql = this.formatSql(sql);
    return await this.pool.query(formattedSql, params);
  }
  private formatSql(sql: string): string {
    let index = 1;
    return sql.replace(/\?/g, () => `$${index++}`);
  }
  async close() {
    await this.pool.end();
  }
}

/**
 * SQLite 驱动实现
 */
class SqliteDriver implements DbDriver {
  private db?: Database;
  private config: AppConfig;
  constructor(config: AppConfig) {
    this.config = config;
  }
  private async ensureDb() {
    if (!this.db) {
      this.db = await open({
        filename: this.config.DB_SQLITE_PATH || "./data/database.sqlite",
        driver: sqlite3.Database,
      });
    }
    return this.db;
  }
  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const db = await this.ensureDb();
    return await db.all(sql, params || []);
  }
  async execute(sql: string, params?: any[]): Promise<any> {
    const db = await this.ensureDb();
    return await db.run(sql, params || []);
  }
  async close() {
    if (this.db) {
      await this.db.close();
    }
  }
}

// #endregion

// #region 数据库提供者 (工厂模式)

/**
 * 数据库驱动工厂
 */
export class DatabaseProvider {
  private static instance: DbDriver;

  public static init(config: AppConfig): DbDriver {
    switch (config.DB_TYPE) {
      case "mysql":
        this.instance = new MySqlDriver(config);
        break;
      case "postgres":
        this.instance = new PgDriver(config);
        break;
      case "sqlite":
      default:
        this.instance = new SqliteDriver(config);
        break;
    }
    return this.instance;
  }

  public static getInstance(): DbDriver {
    if (!this.instance) {
      throw new Error("Database not initialized. Call DatabaseProvider.init(config) first.");
    }
    return this.instance;
  }
}

// 导出便捷访问实例
export const dbInstance = () => DatabaseProvider.getInstance();

// #endregion
