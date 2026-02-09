import { Request, Response, NextFunction } from "express";
import { UserService } from "@/services/user.service";
import { updateUserSchema } from "@/schemas/auth.schema";
import { AppError } from "@/middlewares/error-handler";

export class UserController {
  /**
   * @openapi
   * /users:
   *   get:
   *     tags:
   *       - Users
   *     summary: 获取所有用户
   *     description: 获取系统中的所有用户列表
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
   *                       username:
   *                         type: string
   *                       email:
   *                         type: string
   *                       is_active:
   *                         type: boolean
   */
  public static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await UserService.getAllUsers();
      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /users/{id}:
   *   get:
   *     tags:
   *       - Users
   *     summary: 获取用户详情
   *     description: 根据 ID 获取用户详情
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 用户 ID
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
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: integer
   *                     username:
   *                       type: string
   *                     email:
   *                       type: string
   *                     is_active:
   *                       type: boolean
   */
  public static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserService.getById(Number(req.params.id));
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /users/{id}:
   *   put:
   *     tags:
   *       - Users
   *     summary: 更新用户信息
   *     description: 更新指定用户的详细信息
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 用户 ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nickname:
   *                 type: string
   *                 description: 昵称
   *               email:
   *                 type: string
   *                 description: 邮箱
   *               is_active:
   *                 type: boolean
   *                 description: 是否启用
   *     responses:
   *       200:
   *         description: 更新成功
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
  public static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateUserSchema.parse(req.body);
      await UserService.update(Number(req.params.id), data);
      res.json({ success: true, message: "更新成功" });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /users/{id}:
   *   delete:
   *     tags:
   *       - Users
   *     summary: 删除用户
   *     description: 根据 ID 删除用户
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 用户 ID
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
      await UserService.delete(Number(req.params.id));
      res.json({ success: true, message: "删除成功" });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /users/{id}/roles:
   *   post:
   *     tags:
   *       - Users
   *     summary: 分配角色给用户
   *     description: 将指定角色分配给用户
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 用户 ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - roleId
   *             properties:
   *               roleId:
   *                 type: integer
   *                 description: 角色 ID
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
  public static async assignRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { roleId } = req.body;
      if (!roleId) throw new AppError("roleId 是必需的", 400);
      await UserService.assignRole(Number(req.params.id), roleId);
      res.json({ success: true, message: "角色分配成功" });
    } catch (error) {
      next(error);
    }
  }
}
