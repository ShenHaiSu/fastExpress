import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@/services/auth.service';
import { loginSchema, registerSchema } from '@/schemas/auth.schema';

export class AuthController {
  public static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body);
      const userId = await AuthService.register(data);
      res.status(201).json({
        success: true,
        message: '注册成功',
        data: { userId },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await AuthService.login(data);
      res.json({
        success: true,
        message: '登录成功',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
