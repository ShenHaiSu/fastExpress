import { Request, Response, NextFunction } from "express";
import { UserService } from "@/services/user.service";
import { updateUserSchema } from "@/schemas/auth.schema";
import { AppError } from "@/middlewares/error-handler";

export class UserController {
  public static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await UserService.getAllUsers();
      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  public static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserService.getById(Number(req.params.id));
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateUserSchema.parse(req.body);
      await UserService.update(Number(req.params.id), data);
      res.json({ success: true, message: "更新成功" });
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await UserService.delete(Number(req.params.id));
      res.json({ success: true, message: "删除成功" });
    } catch (error) {
      next(error);
    }
  }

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
