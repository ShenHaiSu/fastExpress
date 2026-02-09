import { Request, Response, NextFunction } from "express";
import { log } from "@/utils/logger";
import { ZodError } from "zod";

/**
 * 自定义应用错误类
 * 用于在业务逻辑中主动抛出可预测的异常
 */
export class AppError extends Error {
  /**
   * @param message - 错误描述信息
   * @param status - HTTP 状态码 (默认 500)
   */
  constructor(
    public message: string,
    public status: number = 500,
  ) {
    super(message);
    this.name = "AppError";
  }
}

// #region 全局错误处理中间件

/**
 * 统一错误处理中间件
 *
 * 该中间件捕获 Express 应用中通过 next(error) 传递的所有错误。
 * 1. 优先处理 Zod 自动校验生成的验证错误 (400)
 * 2. 记录错误日志
 * 3. 统一响应格式，确保前端接收到结构化的错误信息
 *
 * @param err - 错误对象
 * @param req - Express 请求对象
 * @param res - Express 响应对象
 * @param next - 下一个中间件
 */
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // 1. 处理 Zod 校验错误 (数据格式不符合定义的 Schema)
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "数据校验失败",
      errors: err.issues, // 返回具体的字段校验错误信息
    });
  }

  // 2. 记录错误日志到控制台或日志文件
  log.error("[Error] 全局错误处理捕获到异常:", err);

  // 3. 确定 HTTP 状态码和错误消息
  // 优先使用错误对象中定义的 status 和 message，否则使用默认值
  const status = err.status || 500;
  const message = err.message || "内部服务器错误";

  // 4. 返回统一的错误响应结构
  res.status(status).json({
    success: false,
    message,
    // 在开发环境下返回堆栈信息，方便调试；生产环境隐藏堆栈
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

// #endregion
