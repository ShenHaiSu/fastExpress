import { PermissionModel } from "@/models/permission.model";

export class PermissionService {
  public static async getAll() {
    return await PermissionModel.getAll();
  }

  public static async create(data: any) {
    return await PermissionModel.create(data);
  }

  public static async delete(id: number) {
    return await PermissionModel.delete(id);
  }
}
