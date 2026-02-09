import "winston-daily-rotate-file";
import winston from "winston";
import { config } from "@/config/env";
import fs from "fs-extra";

// #region 全局日志配置

// 确保日志目录存在
const logDir = config.LOG_DIR || "./logs";
fs.ensureDirSync(logDir);

/**
 * 自定义日志格式 (带颜色，用于控制台)
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message }) => {
    return `[${timestamp}] ${level}: ${message}`;
  }),
);

/**
 * 自定义日志格式 (纯文本，用于文件)
 */
const fileFormat = winston.format.printf(({ timestamp, level, message }) => {
  // 移除 ANSI 颜色代码
  const cleanMessage = typeof message === "string" ? message.replace(/\x1B\[[0-9;]*[mGJK]/g, "") : message;
  return `[${timestamp}] ${level.toUpperCase()}: ${cleanMessage}`;
});

/**
 * 全局日志记录器
 */
export const logger = winston.createLogger({
  level: config.NODE_ENV === "development" ? "debug" : "info",
  format: winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  transports: [
    new winston.transports.Console({
      format: consoleFormat,
    }),
    new winston.transports.DailyRotateFile({
      dirname: logDir,
      filename: "%DATE%.log",
      datePattern: "YYYY-MM-DD",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
      format: fileFormat,
    }),
    new winston.transports.DailyRotateFile({
      dirname: logDir,
      filename: "error-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "error",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
      format: fileFormat,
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
