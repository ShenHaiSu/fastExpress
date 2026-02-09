import { RoleModel } from "@/models/role.model";

export class RoleService {
  public static async getAll() {
    return await RoleModel.getAll();
  }

  public static async create(data: any) {
    return await RoleModel.create(data);
  }

  public static async delete(id: number) {
    return await RoleModel.delete(id);
  }

  public static async assignPermission(roleId: number, permissionId: number) {
    return await RoleModel.assignPermission(roleId, permissionId);
  }

  public static async getPermissions(roleId: number) {
    return await RoleModel.getPermissions(roleId);
  }
}
