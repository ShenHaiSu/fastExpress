import { Request, Response, NextFunction } from "express";
import { AuthService } from "@/services/auth.service";
import { loginSchema, registerSchema } from "@/schemas/auth.schema";

export class AuthController {
  /**
   * @openapi
   * /auth/register:
   *   post:
   *     tags:
   *       - Auth
   *     summary: 注册新用户
   *     description: 创建一个新的用户账户
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - username
   *               - password
   *             properties:
   *               username:
   *                 type: string
   *               password:
   *                 type: string
   *               email:
   *                 type: string
   *     responses:
   *       201:
   *         description: 注册成功
   *       400:
   *         description: 请求参数错误
   */
  public static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body);
      const userId = await AuthService.register(data);
      res.status(201).json({
        success: true,
        message: "注册成功",
        data: { userId },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /api/auth/login:
   *   post:
   *     tags:
   *       - Auth
   *     summary: 用户登录
   *     description: 登录并获取 JWT Token
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - username
   *               - password
   *             properties:
   *               username:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: 登录成功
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
   *                     token:
   *                       type: string
   */
  public static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await AuthService.login(data);
      res.json({
        success: true,
        message: "登录成功",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
