import winston from "winston";
import path from "path";
import fs from "fs-extra";

// #region 子进程专用日志工具

/**
 * 子进程日志接口定义
 */
export interface IWorkerLogger {
  info(message: string): void;
  error(message: string, error?: any): void;
  warn(message: string): void;
}

/**
 * 子进程专用日志类，支持按任务 ID 隔离存储
 */
export class WorkerLogger implements IWorkerLogger {
  private logger: winston.Logger;

  constructor(taskId: string | number, logDir: string) {
    const logPath = path.join(logDir, "tasks", `${taskId}.log`);
    fs.ensureDirSync(path.dirname(logPath));

    this.logger = winston.createLogger({
      level: "info",
      format: winston.format.combine(
        winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        winston.format.printf(({ timestamp, level, message }) => {
          return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
        }),
      ),
      transports: [new winston.transports.File({ filename: logPath }), new winston.transports.Console()],
    });
  }

  public info(message: string) {
    this.logger.info(message);
  }

  public error(message: string, error?: any) {
    const msg = error ? `${message} - ${error.stack || error.message || error}` : message;
    this.logger.error(msg);
  }

  public warn(message: string) {
    this.logger.warn(message);
  }
}

// #endregion
