export interface DatabaseConfig {
  HOST?: string;
  PORT?: number;
  USER?: string;
  PASSWORD?: string;
  DB_NAME?: string;
  OPEN_USE: boolean;
}

export interface SqliteConfig {
  DB_DIR: string;
  MAIN_DB_NAME: string;
  OPEN_USE: boolean;
}

export interface AppConfig {
  PORT: number;
  NODE_ENV: string;
  
  MYSQL: DatabaseConfig;
  PGSQL: DatabaseConfig;
  SQLITE: SqliteConfig;

  MAX_WORKERS: number;
  TASK_PAYLOAD_DIR: string;
  TASK_OUTPUT_DIR: string;
  LOG_DIR: string;
  
  JWT: {
    SECRET: string;
    EXPIRES_IN: string;
  };
}
