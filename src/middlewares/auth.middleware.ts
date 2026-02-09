import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "@/config/env";
import { AuthRequest, JwtPayload } from "@/interfaces/auth";
import { AppError } from "@/middlewares/error-handler";
import { UserModel } from "@/models/user.model";

/**
 * JWT 认证中间件
 * 
 * 该中间件用于验证请求头中的 Authorization Token。
 * 1. 检查是否存在 Bearer Token
 * 2. 验证 Token 的合法性及是否过期
 * 3. 解码 Token 获取用户信息并挂载到请求对象 (req.user)
 * 4. 查询并注入用户的权限列表到请求对象 (req.permissions)
 * 
 * @param req - 扩展了用户信息和权限信息的 AuthRequest 对象
 * @param res - Express 响应对象
 * @param next - 下一个中间件或路由处理函数
 * @throws {AppError} 401 - 未提供 Token 或 Token 无效/过期时抛出
 */
export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // 1. 从请求头获取 Authorization 字段
    const authHeader = req.headers.authorization;
    
    // 2. 验证 Token 格式是否为 "Bearer <token>"
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("未授权，请提供有效的 Token", 401);
    }

    // 3. 提取 Token 字符串
    const token = authHeader.split(" ")[1];
    
    // 4. 使用 JWT 密钥验证 Token
    // 如果 Token 无效或过期，jwt.verify 会抛出异常
    const decoded = jwt.verify(token, config.JWT.SECRET) as JwtPayload;

    // 5. 将解码后的用户信息 (如 userId, username 等) 挂载到 req 对象
    req.user = decoded;

    // 6. 获取并注入用户权限列表
    // 调用 UserModel 静态方法，根据用户 ID 获取该用户拥有的所有权限代码
    req.permissions = await UserModel.getUserPermissions(Number(decoded.userId));

    // 7. 认证通过，继续执行后续逻辑
    next();
  } catch (error) {
    // 针对 JWT 校验错误进行特殊处理
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError("Token 无效或已过期", 401));
    } else {
      // 其他错误（如数据库查询错误）交由全局错误处理器
      next(error);
    }
  }
};
