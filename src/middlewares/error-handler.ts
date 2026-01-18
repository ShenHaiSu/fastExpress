import { Request, Response, NextFunction } from "express";
import { log } from "../utils/logger";

// #region 全局错误处理中间件

/**
 * 统一错误处理
 */
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  log.error("[Error] Global Error Handler:", err);

  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

// #endregion
