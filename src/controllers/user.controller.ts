import { Request, Response, NextFunction } from 'express';
import { UserModel } from '@/models/user.model';
import { updateUserSchema } from '@/schemas/auth.schema';
import { AppError } from '@/middlewares/error-handler';

export class UserController {
  public static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await UserModel.getAllUsers();
      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  public static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserModel.findById(Number(req.params.id));
      if (!user) throw new AppError('用户不存在', 404);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateUserSchema.parse(req.body);
      await UserModel.update(Number(req.params.id), data);
      res.json({ success: true, message: '更新成功' });
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await UserModel.delete(Number(req.params.id));
      res.json({ success: true, message: '删除成功' });
    } catch (error) {
      next(error);
    }
  }

  public static async assignRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { roleId } = req.body;
      if (!roleId) throw new AppError('roleId 是必需的', 400);
      await UserModel.assignRole(Number(req.params.id), roleId);
      res.json({ success: true, message: '角色分配成功' });
    } catch (error) {
      next(error);
    }
  }
}
