import winston from "winston";
import { config } from "../config/env";
import path from "path";
import fs from "fs-extra";

// #region 全局日志配置

// 确保日志目录存在
const logDir = config.LOG_DIR || "./logs";
fs.ensureDirSync(logDir);

/**
 * 自定义日志格式
 */
const customFormat = winston.format.printf(({ timestamp, level, message }) => {
  return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
});

/**
 * 全局日志记录器
 */
export const logger = winston.createLogger({
  level: config.NODE_ENV === "development" ? "debug" : "info",
  format: winston.format.combine(winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), customFormat),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

/**
 * 导出便捷方法
 */
export const log = {
  info: (message: string) => logger.info(message),
  error: (message: string, error?: any) => {
    const msg = error ? `${message} - ${error.stack || error.message || error}` : message;
    logger.error(msg);
  },
  warn: (message: string) => logger.warn(message),
  debug: (message: string) => logger.debug(message),
};

// #endregion
