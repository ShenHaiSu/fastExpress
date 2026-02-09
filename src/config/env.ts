import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { AppConfig } from '@/interfaces/config';

// #region 配置加载逻辑

/**
 * 加载环境变量并返回配置对象
 * @param customEnvPath 可选的自定义 .env 路径
 * @returns AppConfig 配置对象
 */
export const loadConfig = (customEnvPath?: string): AppConfig => {
  let envPath = '';

  if (customEnvPath && fs.existsSync(customEnvPath)) {
    envPath = customEnvPath;
  } else {
    const cwdEnv = path.join(process.cwd(), '.env');
    const parentEnv = path.join(process.cwd(), '..', '.env');
    
    if (fs.existsSync(cwdEnv)) {
      envPath = cwdEnv;
    } else if (fs.existsSync(parentEnv)) {
      envPath = parentEnv;
    } else {
      console.error('[Config] 致命错误: 在当前目录或父级目录中未找到 .env 文件。');
      process.exit(1);
    }
  }

  dotenv.config({ path: envPath });

  const parseBool = (val?: string) => val === 'true';

  return {
    PORT: parseInt(process.env.PORT || '3000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    
    MYSQL: {
        HOST: process.env.MYSQL_HOST,
        PORT: parseInt(process.env.MYSQL_PORT || '3306', 10),
        USER: process.env.MYSQL_USER,
        PASSWORD: process.env.MYSQL_PASSWORD,
        DB_NAME: process.env.MYSQL_DB_NAME,
        OPEN_USE: parseBool(process.env.MYSQL_OPEN_USE),
    },
    PGSQL: {
        HOST: process.env.PGSQL_HOST,
        PORT: parseInt(process.env.PGSQL_PORT || '5432', 10),
        USER: process.env.PGSQL_USER,
        PASSWORD: process.env.PGSQL_PASSWORD,
        DB_NAME: process.env.PGSQL_DB_NAME,
        OPEN_USE: parseBool(process.env.PGSQL_OPEN_USE),
    },
    SQLITE: {
        DB_DIR: process.env.SQLITE_DB_DIR || './data',
        MAIN_DB_NAME: process.env.SQLITE_MAIN_DB_NAME || 'main.db',
        OPEN_USE: parseBool(process.env.SQLITE_OPEN_USE),
    },

    MAX_WORKERS: parseInt(process.env.MAX_WORKERS || '4', 10),
    TASK_PAYLOAD_DIR: process.env.TASK_PAYLOAD_DIR || './task/payloads',
    TASK_OUTPUT_DIR: process.env.TASK_OUTPUT_DIR || './task_output',
    LOG_DIR: process.env.LOG_DIR || './logs',

    JWT: {
      SECRET: process.env.JWT_SECRET || 'fast-express-secret-key',
      EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
    },
  };
};

// 导出全局默认配置
export const config = loadConfig();

// #endregion
