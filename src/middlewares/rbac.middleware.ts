import { Response, NextFunction } from 'express';
import { AuthRequest } from '@/interfaces/auth';
import { AppError } from './error-handler';

/**
 * RBAC 权限校验中间件
 * @param requiredPermission 所需权限代码 (如 'user:view')
 */
export const rbacMiddleware = (requiredPermission: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !req.permissions) {
      return next(new AppError('未授权或权限信息丢失', 401));
    }

    const hasPermission = req.permissions.includes(requiredPermission);
    
    // 如果是超级管理员 (假设 admin 角色拥有所有权限，或者这里直接检查权限列表)
    // 也可以在此处添加超级管理员逻辑
    
    if (!hasPermission) {
      return next(new AppError('权限不足，无法执行此操作', 403));
    }

    next();
  };
};
