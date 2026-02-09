import { Request, Response, NextFunction } from 'express';
import { PermissionService } from '@/services/permission.service';
import { permissionSchema } from '@/schemas/auth.schema';

export class PermissionController {
  /**
   * @openapi
   * /permissions:
   *   get:
   *     tags:
   *       - Permissions
   *     summary: 获取所有权限
   *     description: 获取系统中的所有权限列表
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: 获取成功
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: integer
   *                       name:
   *                         type: string
   *                       code:
   *                         type: string
   *                       description:
   *                         type: string
   */
  public static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const permissions = await PermissionService.getAll();
      res.json({ success: true, data: permissions });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /permissions:
   *   post:
   *     tags:
   *       - Permissions
   *     summary: 创建权限
   *     description: 创建一个新的权限
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - code
   *             properties:
   *               name:
   *                 type: string
   *                 description: 权限名称
   *               code:
   *                 type: string
   *                 description: 权限代码
   *               description:
   *                 type: string
   *                 description: 权限描述
   *     responses:
   *       201:
   *         description: 创建成功
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: object
   *                   properties:
   *                     permissionId:
   *                       type: integer
   */
  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = permissionSchema.parse(req.body);
      const permissionId = await PermissionService.create(data);
      res.status(201).json({ success: true, data: { permissionId } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /permissions/{id}:
   *   delete:
   *     tags:
   *       - Permissions
   *     summary: 删除权限
   *     description: 根据 ID 删除权限
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 权限 ID
   *     responses:
   *       200:
   *         description: 删除成功
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   */
  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await PermissionService.delete(Number(req.params.id));
      res.json({ success: true, message: '权限删除成功' });
    } catch (error) {
      next(error);
    }
  }
}
