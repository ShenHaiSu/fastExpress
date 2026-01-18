export interface AppConfig {
  PORT: number;
  NODE_ENV: string;
  DB_TYPE: 'mysql' | 'postgres' | 'sqlite';
  DB_HOST?: string;
  DB_PORT?: number;
  DB_USER?: string;
  DB_PASSWORD?: string;
  DB_NAME?: string;
  DB_SQLITE_PATH?: string;
  MAX_WORKERS: number;
  TASK_PAYLOAD_DIR: string;
  TASK_OUTPUT_DIR: string;
  LOG_DIR: string;
}
