# 后端骨架基建架构文档 (Backend Skeleton Architecture)

本文档旨在提炼 `lianyeShBackend` 项目中的核心架构设计，剥离具体业务逻辑，保留通用的基础设施骨架。该骨架可作为后续 Node.js + Express + TypeScript 后端项目的开箱即用基石。

---

## 1. 核心特性 (Core Features)

本骨架包含以下三大核心基础设施，旨在提供高可用、易扩展的开发体验：

1.  **混合式多源数据库架构 (Multi-Source Database Architecture)**
    - **多数据库兼容**: 支持 **MySQL**, **PostgreSQL**, **SQLite** 三种主流数据库，通过统一适配层切换。
    - **运行时驱动 (Runtime)**: 针对不同数据库源提供统一的 `DbDriver` 接口封装，保留原生 SQL 执行能力。
      - **MySQL**: 采用 `mysql2` 连接池。
      - **PostgreSQL**: 采用 `pg` 驱动。
      - **SQLite**: 采用 `sqlite3` (高性能本地数据库)。
    - **架构管理 (Schema Management)**: 使用 `Knex.js` 进行跨数据库的表结构同步 (Auto-Sync)，无需编写特定 SQL 方言。

2.  **高性能子任务管理器 (Heavy Task Manager)**
    - **多进程架构**: 基于 Node.js `child_process` 的多进程设计，避免 CPU 密集型任务阻塞主线程。
    - **大数据载荷 (Payload)**: 支持文件级参数传输，突破 IPC 消息大小限制。
    - **任务组 (Task Group)**: 支持任务的串行依赖执行与灵活调度。

3.  **标准 Express 分层架构**
    - **经典分层**: 遵循 Controller - Service - Data Access Layer (Model) 的设计模式。
    - **统一规范**: 包含统一的错误处理、日志记录与 API 响应格式。

---

## 2. 项目目录结构 (Project Structure)

建议的骨架目录结构如下，确保了逻辑层级的清晰：

```text
.
├── scripts/                # 自动化脚本 (编译、部署等)
│   └── build.ts            # 基于 esbuild 的构建脚本
├── src/                    # 源代码
│   ├── config/             # 环境变量与配置加载
│   ├── controllers/        # 控制层：处理 HTTP 请求与响应
│   ├── database/           # 数据库核心模块
│   │   ├── schema/         # 数据库表结构定义 (Schema Sync)
│   │   ├── knex.ts         # Knex 实例 (用于 DDL)
│   │   ├── index.ts        # 运行时驱动 (用于 DML)
│   │   └── schemaIndex.ts  # 架构同步入口
│   ├── interfaces/         # TypeScript 类型定义
│   ├── middlewares/        # Express 中间件
│   ├── models/             # 数据模型层：封装 SQL 操作
│   ├── routes/             # 路由定义
│   ├── services/           # 业务逻辑层
│   │   └── task/           # 任务管理器核心代码
│   ├── utils/              # 工具函数 (Logger, WorkerUtils, etc.)
│   ├── workers/            # 子进程脚本 (具体耗时任务逻辑)
│   ├── app.ts              # Express 应用初始化
│   └── server.ts           # 服务器启动入口
├── task/                   # 任务载荷存储目录 (运行时生成)
│   └── payloads/           # 存放任务参数 JSON 文件
├── task_output/            # 任务输出文件目录 (运行时生成)
├── logs/                   # 日志目录 (运行时生成)
│   └── tasks/              # 存放各个子任务的独立日志
├── .env.example            # 环境变量模板
├── package.json            # 项目依赖配置
└── tsconfig.json           # TypeScript 配置
```

---

## 3. 数据库架构设计 (Database Architecture)

### 3.1 抽象适配层 (Abstraction Layer)

为了实现真正的数据库无关性，项目引入了抽象层设计：

1.  **Schema Sync (`schemaDb`)**: 使用 `Knex` 引擎。利用其强大的多方言支持能力，通过代码定义表结构，屏蔽底层 DDL 差异。
2.  **Runtime Connection (`dbInstance`)**: 采用 **工厂模式 (DatabaseProvider)**。根据环境变量 `DB_TYPE` 动态加载对应的驱动适配器，提供统一的查询接口。

### 3.2 多数据库兼容方案

通过环境变量灵活切换底层数据库，适应不同部署环境：

| 数据库类型     | Node.js 驱动 | 特性说明                                               |
| :------------- | :----------- | :----------------------------------------------------- |
| **MySQL**      | `mysql2`     | 生产环境首选，支持高并发连接池，稳定性高。             |
| **PostgreSQL** | `pg`         | 适合需要复杂数据类型（如 JSONB）或高级特性的场景。     |
| **SQLite**     | `sqlite3`    | 适合单机部署、演示环境或测试，无需安装独立数据库服务。 |

#### 3.2.1 SQLite 适配细节

- **驱动**: 推荐使用 `sqlite3` 或 `better-sqlite3`。
- **存储**: 数据文件默认持久化在 `data/` 目录下。
- **模式**: 在 SQLite 环境下，连接池表现为单例连接。

#### 3.2.2 PostgreSQL 适配细节

- **驱动**: 使用标准的 `pg` 库。
- **占位符转换**: 适配层会自动将 MySQL 风格的 `?` 转换为 PG 风格的 `$1`, `$2` 等占位符，确保 Model 层代码复用。

### 3.3 自动化架构同步 (Auto-Sync Pattern)

项目抛弃了繁琐的 `.sql` 迁移文件，采用 **代码即文档** 的同步策略。

**代码示例：定义表结构**

```typescript
// src/database/schema/example.ts
import { Knex } from "knex";

export class ExampleSchemaSync {
  constructor(private knex: Knex) {}

  public async sync(): Promise<void> {
    const tableName = "sys_example";
    // 检查表是否存在
    const exists = await this.knex.schema.hasTable(tableName);
    if (!exists) {
      await this.knex.schema.createTable(tableName, (table) => {
        table.bigIncrements("id").unsigned().primary();
        table.string("name", 255).notNullable().comment("名称");
        table.datetime("created_at").defaultTo(this.knex.fn.now());
        table.comment("示例表");
      });
    }
  }
}
```

**启动时的同步流程 (`server.ts`)**:

1.  初始化 `SchemaSyncService`。
2.  执行 `syncAll()` 同步所有定义的表结构。
3.  同步完成后销毁临时 `schemaDb` 连接，释放资源。
4.  正式启动 Express 监听。

---

## 4. 子任务管理器架构 (Subtask Manager)

针对 Excel 导出、大数据导入、复杂计算等 CPU 密集型任务，系统采用独立子进程模型。

### 4.1 架构图

```mermaid
graph TD
    Client[客户端] -->|提交任务| API[主服务 API]
    API -->|保存载荷| Payload[Payload Interchanger (Disk)]
    API -->|写入记录| DB[(MySQL: sys_task)]
    API -->|通知| TM[Task Manager]

    TM -->|轮询/调度| DB
    TM -->|Fork| Worker[Worker Process (Child)]

    Worker -->|读取载荷| Payload
    Worker -->|执行业务| Logic[业务逻辑]
    Worker -->|IPC: Progress| TM
    Worker -->|IPC: Done/Error| TM
```

### 4.2 核心组件说明

- **Payload Interchanger (载荷中转)**:
  - 解决 Node.js IPC 对消息体大小的限制。
  - 大数据参数序列化为 `task/payloads/{uuid}.json`，由子进程按需读取。
  - 自动注入 `.env` 路径，确保子进程环境独立。
- **Task Manager (调度器)**:
  - **单例模式**: 全局唯一，负责管理所有子进程的生命周期。
  - **并发控制**: 维护 `activeTasks` 队列，限制最大并发数 (`MAX_WORKERS`)。
  - **环境自适应**: 根据运行环境自动切换 `.ts` (开发) 或 `.js` (生产) 脚本路径。

### 4.3 开发规范与实践

#### 4.3.1 如何新增一个 Worker

1.  在 `src/workers/` 下创建脚本，例如 `export.excel.ts`。
2.  实现 IPC 监听逻辑：

```typescript
// src/workers/example.worker.ts
import { workerDb } from "@/utils/worker-database";
import { WorkerUtils } from "@/utils/worker-utils";
import { loadConfig } from "@/config/env";

process.on("message", async (msg: any) => {
  if (msg.type === "START") {
    try {
      // 1. 读取载荷与环境初始化
      const payload = await WorkerUtils.readPayload(msg.payloadPath);
      const config = loadConfig(payload.envPath);
      workerDb.init(config);

      // 2. 执行业务逻辑
      // ...

      // 3. 反馈结果
      WorkerUtils.sendDone(msg.taskId, { result: "success" });
    } catch (error) {
      WorkerUtils.sendError(msg.taskId, error);
    }
  }
});
```

#### 4.3.2 在业务中提交任务

在主进程业务代码中，通过以下方式提交并触发任务：

```typescript
await TaskModel.create({
  task_no: "TASK_" + Date.now(),
  task_type: "EXPORT",
  worker_file_name: "example.worker", // 对应文件名 (不含后缀)
  payload_path: await PayloadInterchanger.savePayload({ filters: { status: 1 } }),
});
// 通知任务管理器检查并调度新任务
TaskManager.getInstance().notifyNewTask();
```

#### 4.3.3 Worker 强制规范与核心工具

为了确保子进程的稳定运行与可维护性，编写 Worker 时必须遵循以下规范：

- **禁止原生 Console**: 必须使用 `WorkerLogger`，日志将隔离存储于 `logs/tasks/{taskId}.log`。
- **独立环境初始化**: 子进程不继承主进程实例，必须手动调用 `loadConfig` 和 `workerDb.init`。
- **通信协议**: 状态更新（进度、成功、失败）必须通过 `WorkerUtils` 封装的方法触发。
- **资源清理**: 任务产生的临时文件需通过 `WorkerUtils.sendOutputFile` 记录。

**核心工具类说明**:

- **WorkerUtils**: 封装了 `readPayload`, `sendProgress`, `sendDone`, `sendError` 等标准 IPC 通信方法。
- **WorkerLogger**: 子进程专用日志工具，支持按任务 ID 隔离日志文件，方便线上排查。
- **WorkerDatabase**: 子进程专用数据库连接池，默认限制较小的连接数以节省系统资源。

---

## 5. 编译规范与构建流程 (Build Specification)

项目基于 `esbuild` 提供极致的构建体验。

### 5.1 构建环境

- **目标平台**: Node.js 20+。
- **输出格式**: CommonJS (`cjs`)，确保生态兼容性。
- **工具**: `esbuild`。

### 5.2 编译规则

- **目录映射**:
  - `src/server.ts` -> `dist/server.js`
  - `src/workers/**/*.ts` -> `dist/workers/**/*.js` (保持目录层级)
- **核心配置**:
  - `bundle: true`: 合并内部代码。
  - `packages: "external"`: 外部依赖通过 `npm install` 管理。
  - `sourcemap: true`: 确保生产环境错误可追踪。
  - `minify`: 仅在 `production` 环境开启。

### 5.3 静态资源处理

构建脚本会自动同步以下必要文件到 `dist` 目录：

- `package.json` & `pnpm-lock.yaml`
- `.env.example`

---

## 6. 总结 (Summary)

该骨架通过 **多源数据库适配** 与 **自动化架构同步** 极大地提升了系统的灵活性与运维效率；通过 **多进程任务模型** 解决了 Node.js 在 CPU 密集型场景下的短板。无论是轻量级的单机部署 (SQLite) 还是中大型企业级集群环境 (MySQL/PostgreSQL)，该架构均能提供稳定的技术支持。
