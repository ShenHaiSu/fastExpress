import { Request, Response, NextFunction } from "express";
import { log } from "@/utils/logger";
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(public message: string, public status: number = 500) {
    super(message);
    this.name = 'AppError';
  }
}

// #region 全局错误处理中间件

/**
 * 统一错误处理
 */
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // 处理 Zod 校验错误
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: err.issues,
    });
  }

  log.error("[Error] 全局错误处理:", err);

  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

// #endregion
