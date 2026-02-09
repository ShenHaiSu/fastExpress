import { Response, NextFunction } from "express";
import { AuthRequest } from "@/interfaces/auth";
import { AppError } from "@/middlewares/error-handler";

/**
 * 基于角色的访问控制 (RBAC) 权限校验中间件
 *
 * 该中间件是一个高阶函数，接收一个所需的权限标识符，并返回一个 Express 中间件。
 * 它假设 authMiddleware 已经成功执行，并且 req.permissions 中已经注入了用户的权限列表。
 *
 * @param requiredPermission - 执行该路由操作所必须具备的权限代码 (例如: 'sys:user:add')
 * @returns {Function} 返回一个 Express 中间件函数
 *
 * @example
 * router.post('/users', authMiddleware, rbacMiddleware('sys:user:add'), userController.create);
 */
export const rbacMiddleware = (requiredPermission: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. 检查请求对象中是否存在用户信息和权限列表
    // 如果不存在，说明 authMiddleware 未被正确调用或认证失败
    if (!req.user || !req.permissions) {
      return next(new AppError("未授权或权限信息丢失", 401));
    }

    // 2. 验证用户是否拥有所需的权限
    const hasPermission = req.permissions.includes(requiredPermission);

    // 3. 特殊逻辑处理 (可选): 超级管理员放行
    // 如果权限列表中包含 '*' 或用户角色为 'admin'，可以考虑直接放行
    // const isAdmin = req.user.role === 'admin';
    // if (isAdmin) return next();

    // 4. 如果权限不足，抛出 403 禁止访问错误
    if (!hasPermission) {
      return next(new AppError("权限不足，无法执行此操作", 403));
    }

    // 5. 权限校验通过，继续执行
    next();
  };
};
