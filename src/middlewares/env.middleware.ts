import { Request, Response, NextFunction } from "express";
import { config } from "@/config/env";

/**
 * 仅允许开发环境访问中间件
 * 如果不是开发环境，返回 403 禁止访问
 */
export const onlyDev = (req: Request, res: Response, next: NextFunction) => {
  if (config.NODE_ENV === "development") {
    next();
  } else {
    res.status(403).json({ message: "Forbidden: This endpoint is only available in development mode" });
  }
};

/**
 * 仅允许生产环境访问中间件
 * 如果不是生产环境，返回 403 禁止访问
 */
export const onlyProd = (req: Request, res: Response, next: NextFunction) => {
  if (config.NODE_ENV === "production") {
    next();
  } else {
    res.status(403).json({ message: "Forbidden: This endpoint is only available in production mode" });
  }
};
