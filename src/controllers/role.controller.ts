import { Request, Response, NextFunction } from "express";
import { RoleService } from "@/services/role.service";
import { roleSchema } from "@/schemas/auth.schema";
import { AppError } from "@/middlewares/error-handler";

export class RoleController {
  public static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const roles = await RoleService.getAll();
      res.json({ success: true, data: roles });
    } catch (error) {
      next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = roleSchema.parse(req.body);
      const roleId = await RoleService.create(data);
      res.status(201).json({ success: true, data: { roleId } });
    } catch (error) {
      next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await RoleService.delete(Number(req.params.id));
      res.json({ success: true, message: "角色删除成功" });
    } catch (error) {
      next(error);
    }
  }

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

  public static async getPermissions(req: Request, res: Response, next: NextFunction) {
    try {
      const permissions = await RoleService.getPermissions(Number(req.params.id));
      res.json({ success: true, data: permissions });
    } catch (error) {
      next(error);
    }
  }
}
