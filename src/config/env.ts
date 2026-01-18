import dotenv from 'dotenv';
import path from 'path';
import { AppConfig } from '@/interfaces/config';

// #region 配置加载逻辑

/**
 * 加载环境变量并返回配置对象
 * @param envPath 可选的环境变量文件路径
 * @returns AppConfig 配置对象
 */
export const loadConfig = (envPath?: string): AppConfig => {
  if (envPath) {
    dotenv.config({ path: envPath });
  } else {
    dotenv.config();
  }

  return {
    PORT: parseInt(process.env.PORT || '3000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    DB_TYPE: (process.env.DB_TYPE as any) || 'sqlite',
    DB_HOST: process.env.DB_HOST,
    DB_PORT: parseInt(process.env.DB_PORT || '3306', 10),
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: process.env.DB_NAME,
    DB_SQLITE_PATH: process.env.DB_SQLITE_PATH || './data/database.sqlite',
    MAX_WORKERS: parseInt(process.env.MAX_WORKERS || '4', 10),
    TASK_PAYLOAD_DIR: process.env.TASK_PAYLOAD_DIR || './task/payloads',
    TASK_OUTPUT_DIR: process.env.TASK_OUTPUT_DIR || './task_output',
    LOG_DIR: process.env.LOG_DIR || './logs',
  };
};

// 导出全局默认配置
export const config = loadConfig();

// #endregion
