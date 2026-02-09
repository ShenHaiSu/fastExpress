import { Knex } from "knex";

// #region RBAC 权限系统表结构同步

/**
 * 用户与权限架构同步类
 */
export class UserSchemaSync {
  public static readonly targetDb: "mysql" | "pgsql" | "sqlite" = "sqlite";

  constructor(private knex: Knex) {}

  public async sync(): Promise<void> {
    // 1. 权限表
    await this.createPermissionsTable();
    // 2. 角色表
    await this.createRolesTable();
    // 3. 用户表
    await this.createUsersTable();
    // 4. 角色-权限关联表
    await this.createRolePermissionsTable();
    // 5. 用户-角色关联表
    await this.createUserRolesTable();
  }

  private async createPermissionsTable(): Promise<void> {
    const tableName = "sys_permissions";
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.increments("id").primary();
        table.string("name", 100).notNullable().unique().comment("权限名称 (如: 用户查看)");
        table.string("code", 100).notNullable().unique().comment("权限标识符 (如: user:view)");
        table.string("description", 255).comment("权限描述");
        table.datetime("created_at").defaultTo(this.knex.fn.now());
        table.comment("权限定义表");
      });
    }
  }

  private async createRolesTable(): Promise<void> {
    const tableName = "sys_roles";
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.increments("id").primary();
        table.string("name", 100).notNullable().unique().comment("角色名称");
        table.string("code", 100).notNullable().unique().comment("角色标识符 (如: admin)");
        table.string("description", 255).comment("角色描述");
        table.datetime("created_at").defaultTo(this.knex.fn.now());
        table.comment("角色定义表");
      });
    }
  }

  private async createUsersTable(): Promise<void> {
    const tableName = "sys_users";
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.bigIncrements("id").unsigned().primary();
        table.string("username", 50).notNullable().unique().comment("用户名");
        table.string("password", 255).notNullable().comment("加密密码");
        table.string("nickname", 50).comment("昵称");
        table.string("email", 100).unique().comment("邮箱");
        table.boolean("is_active").defaultTo(true).comment("是否激活");
        table.datetime("last_login_at").comment("最后登录时间");
        table.datetime("created_at").defaultTo(this.knex.fn.now());
        table.datetime("updated_at").defaultTo(this.knex.fn.now());
        table.comment("用户基础信息表");
      });
    }
  }

  private async createRolePermissionsTable(): Promise<void> {
    const tableName = "sys_role_permissions";
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.integer("role_id").unsigned().notNullable();
        table.integer("permission_id").unsigned().notNullable();
        table.primary(["role_id", "permission_id"]);
        table.foreign("role_id").references("id").inTable("sys_roles").onDelete("CASCADE");
        table.foreign("permission_id").references("id").inTable("sys_permissions").onDelete("CASCADE");
        table.comment("角色与权限多对多关联表");
      });
    }
  }

  private async createUserRolesTable(): Promise<void> {
    const tableName = "sys_user_roles";
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.bigInteger("user_id").unsigned().notNullable();
        table.integer("role_id").unsigned().notNullable();
        table.primary(["user_id", "role_id"]);
        table.foreign("user_id").references("id").inTable("sys_users").onDelete("CASCADE");
        table.foreign("role_id").references("id").inTable("sys_roles").onDelete("CASCADE");
        table.comment("用户与角色多对多关联表");
      });
    }
  }
}

// #endregion
