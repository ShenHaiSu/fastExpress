import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '@/config/env';
import { AuthRequest, JwtPayload } from '@/interfaces/auth';
import { AppError } from './error-handler';
import { UserModel } from '@/models/user.model';

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('未授权，请提供有效的 Token', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.JWT.SECRET) as JwtPayload;

    req.user = decoded;
    
    // 注入用户权限
    req.permissions = await UserModel.getUserPermissions(Number(decoded.userId));

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Token 无效或已过期', 401));
    } else {
      next(error);
    }
  }
};
