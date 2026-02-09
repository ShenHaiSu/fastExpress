import { UserModel } from "@/models/user.model";
import { AppError } from "@/middlewares/error-handler";

export class UserService {
  public static async getAllUsers() {
    return await UserModel.getAllUsers();
  }

  public static async getById(id: number) {
    const user = await UserModel.findById(id);
    if (!user) {
      throw new AppError("用户不存在", 404);
    }
    return user;
  }

  public static async update(id: number, data: any) {
    return await UserModel.update(id, data);
  }

  public static async delete(id: number) {
    return await UserModel.delete(id);
  }

  public static async assignRole(userId: number, roleId: number) {
    return await UserModel.assignRole(userId, roleId);
  }

  public static async getUserPermissions(userId: number) {
    return await UserModel.getUserPermissions(userId);
  }
}
