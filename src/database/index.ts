import { AppConfig } from "@/interfaces/config";
import mysql, { Pool as MySqlPool } from "mysql2/promise";
import { Pool as PgPool } from "pg";
import sqlite3 from "sqlite3";
import { Database, open } from "sqlite";
import path from "path";
import fs from 'fs';

// #region Database Manager

export class DatabaseManager {
  private static instance: DatabaseManager;
  
  private mysqlPool: MySqlPool | null = null;
  private pgPool: PgPool | null = null;
  private sqliteConnections: Map<string, Database> = new Map();
  private config!: AppConfig;

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  public async init(config: AppConfig): Promise<void> {
    this.config = config;

    // Initialize MySQL if enabled
    if (config.MYSQL.OPEN_USE) {
      this.mysqlPool = mysql.createPool({
        host: config.MYSQL.HOST,
        port: config.MYSQL.PORT,
        user: config.MYSQL.USER,
        password: config.MYSQL.PASSWORD,
        database: config.MYSQL.DB_NAME,
        waitForConnections: true,
        connectionLimit: 10,
      });
    }

    // Initialize Postgres if enabled
    if (config.PGSQL.OPEN_USE) {
      this.pgPool = new PgPool({
        host: config.PGSQL.HOST,
        port: config.PGSQL.PORT,
        user: config.PGSQL.USER,
        password: config.PGSQL.PASSWORD,
        database: config.PGSQL.DB_NAME,
      });
    }
  }

  public getMysql(): MySqlPool {
    if (!this.mysqlPool) {
      throw new Error("MySQL is not enabled or initialized.");
    }
    return this.mysqlPool;
  }

  public getPgsql(): PgPool {
    if (!this.pgPool) {
      throw new Error("PostgreSQL is not enabled or initialized.");
    }
    return this.pgPool;
  }

  public async getSqlite(filename?: string): Promise<Database> {
    const dbName = filename || this.config.SQLITE.MAIN_DB_NAME;
    
    if (this.sqliteConnections.has(dbName)) {
      return this.sqliteConnections.get(dbName)!;
    }

    if (!this.config.SQLITE.OPEN_USE) {
        throw new Error("SQLite is not enabled.");
    }

    // Ensure dir exists
    const dbDir = path.resolve(process.cwd(), this.config.SQLITE.DB_DIR);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }

    const dbPath = path.join(dbDir, dbName);
    
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    this.sqliteConnections.set(dbName, db);
    return db;
  }

  public async closeAll(): Promise<void> {
    if (this.mysqlPool) await this.mysqlPool.end();
    if (this.pgPool) await this.pgPool.end();
    for (const db of this.sqliteConnections.values()) {
        await db.close();
    }
  }
}

export const dbManager = DatabaseManager.getInstance();

// #endregion
