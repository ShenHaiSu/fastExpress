import { Request, Response, NextFunction } from 'express';
import { PermissionService } from '@/services/permission.service';
import { permissionSchema } from '@/schemas/auth.schema';

export class PermissionController {
  public static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const permissions = await PermissionService.getAll();
      res.json({ success: true, data: permissions });
    } catch (error) {
      next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = permissionSchema.parse(req.body);
      const permissionId = await PermissionService.create(data);
      res.status(201).json({ success: true, data: { permissionId } });
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await PermissionService.delete(Number(req.params.id));
      res.json({ success: true, message: '权限删除成功' });
    } catch (error) {
      next(error);
    }
  }
}
