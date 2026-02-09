import { Request, Response, NextFunction } from "express";
import { RoleService } from "@/services/role.service";
import { roleSchema } from "@/schemas/auth.schema";
import { AppError } from "@/middlewares/error-handler";

export class RoleController {
  /**
   * @openapi
   * /roles:
   *   get:
   *     tags:
   *       - Roles
   *     summary: 获取所有角色
   *     description: 获取系统中的所有角色列表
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
      const roles = await RoleService.getAll();
      res.json({ success: true, data: roles });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /roles:
   *   post:
   *     tags:
   *       - Roles
   *     summary: 创建角色
   *     description: 创建一个新的角色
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
   *                 description: 角色名称
   *               code:
   *                 type: string
   *                 description: 角色代码
   *               description:
   *                 type: string
   *                 description: 角色描述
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
   *                     roleId:
   *                       type: integer
   */
  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = roleSchema.parse(req.body);
      const roleId = await RoleService.create(data);
      res.status(201).json({ success: true, data: { roleId } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /roles/{id}:
   *   delete:
   *     tags:
   *       - Roles
   *     summary: 删除角色
   *     description: 根据 ID 删除角色
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 角色 ID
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
      await RoleService.delete(Number(req.params.id));
      res.json({ success: true, message: "角色删除成功" });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /roles/{id}/permissions:
   *   post:
   *     tags:
   *       - Roles
   *     summary: 分配权限给角色
   *     description: 将指定权限分配给角色
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 角色 ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - permissionId
   *             properties:
   *               permissionId:
   *                 type: integer
   *                 description: 权限 ID
   *     responses:
   *       200:
   *         description: 分配成功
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
  public static async assignPermission(req: Request, res: Response, next: NextFunction) {
    try {
      const { permissionId } = req.body;
      if (!permissionId) throw new AppError("permissionId 是必需的", 400);
      await RoleService.assignPermission(Number(req.params.id), permissionId);
      res.json({ success: true, message: "权限分配成功" });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /roles/{id}/permissions:
   *   get:
   *     tags:
   *       - Roles
   *     summary: 获取角色的权限
   *     description: 获取指定角色拥有的所有权限
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 角色 ID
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
  public static async getPermissions(req: Request, res: Response, next: NextFunction) {
    try {
      const permissions = await RoleService.getPermissions(Number(req.params.id));
      res.json({ success: true, data: permissions });
    } catch (error) {
      next(error);
    }
  }
}
