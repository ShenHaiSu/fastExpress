import fs from 'fs-extra';
import path from 'path';
import type { IWorkerLogger } from './worker-logger';

// #region Worker 类型定义

/**
 * 子进程任务生命周期上下文
 */
export interface WorkerContext<T = any> {
  taskId: string;
  payload: T;
  config: any;
  logger: IWorkerLogger;
}

/**
 * 子进程任务逻辑定义
 */
export interface WorkerLogic<T = any, R = any> {
  /**
   * 初始化逻辑：加载配置、数据库、资源等
   */
  initFunc: (ctx: WorkerContext<T>) => Promise<void>;
  /**
   * 核心业务逻辑
   */
  mainFunc: (ctx: WorkerContext<T>) => Promise<R>;
  /**
   * 退出清理逻辑：关闭连接、清理临时文件等
   */
  exitFunc: (ctx: WorkerContext<T>, result?: R, error?: Error) => Promise<void>;
}

// #endregion

// #region Worker 工具类

/**
 * 子进程专用工具类，封装标准 IPC 通信与载荷处理
 */
export class WorkerUtils {
  /**
   * 读取任务载荷
   * @param payloadPath 载荷文件路径
   */
  public static async readPayload(payloadPath: string): Promise<any> {
    if (!await fs.pathExists(payloadPath)) {
      throw new Error(`Payload file not found: ${payloadPath}`);
    }
    return await fs.readJson(payloadPath);
  }

  /**
   * 确保目录存在并写入 JSON 文件
   * @param filePath 文件路径
   * @param data 数据内容
   */
  public static async writeJson(filePath: string, data: any): Promise<void> {
    await fs.ensureDir(path.dirname(filePath));
    await fs.writeJson(filePath, data, { spaces: 2 });
  }

  /**
   * 确保目录存在并写入文本文件
   * @param filePath 文件路径
   * @param content 文本内容
   */
  public static async writeFile(filePath: string, content: string): Promise<void> {
    await fs.ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, content, 'utf8');
  }

  /**
   * 发送进度更新
   * @param taskId 任务 ID
   * @param progress 进度百分比 (0-100)
   */
  public static sendProgress(taskId: string | number, progress: number): void {
    if (process.send) {
      process.send({ type: 'PROGRESS', taskId, progress });
    }
  }

  /**
   * 发送成功结果
   * @param taskId 任务 ID
   * @param result 结果数据
   */
  public static sendDone(taskId: string | number, result: any = {}): void {
    if (process.send) {
      process.send({ type: 'DONE', taskId, result });
    }
  }

  /**
   * 发送错误信息
   * @param taskId 任务 ID
   * @param error 错误对象或信息
   */
  public static sendError(taskId: string | number, error: any): void {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    if (process.send) {
      process.send({ type: 'ERROR', taskId, message, stack });
    }
  }

  /**
   * 记录输出文件
   * @param taskId 任务 ID
   * @param filePath 输出文件路径
   */
  public static sendOutputFile(taskId: string | number, filePath: string): void {
    if (process.send) {
      process.send({ type: 'OUTPUT_FILE', taskId, filePath });
    }
  }
}

/**
 * 子进程执行器，统一管理任务生命周期
 */
export class WorkerRunner {
  /**
   * 启动任务监听
   * @param logic 任务业务逻辑实现
   */
  public static start<T = any, R = any>(logic: WorkerLogic<T, R>): void {
    process.on("message", async (msg: any) => {
      if (msg.type === "START") {
        const { taskId, payloadPath } = msg;
        let context: WorkerContext<T> | undefined;
        let result: R | undefined;
        let error: any;

        try {
          // 1. 基础环境准备 (延迟加载以避免主进程负载)
          const { loadConfig } = await import("@/config/env");
          const { workerDb } = await import("@/utils/worker-database");
          const { WorkerLogger } = await import("@/utils/worker-logger");

          const payload = await WorkerUtils.readPayload(payloadPath);
          const config = loadConfig(payload.envPath);
          await workerDb.init(config);
          const logger = new WorkerLogger(taskId, config.LOG_DIR);

          context = { taskId, payload, config, logger };

          // 2. 生命周期：Init
          logger.info(`[Worker] 正在初始化任务 ${taskId}`);
          await logic.initFunc(context);

          // 3. 生命周期：Main
          logger.info(`[Worker] 正在启动任务 ${taskId} 的业务逻辑`);
          result = await logic.mainFunc(context);

          // 4. 完成任务上报
          WorkerUtils.sendDone(taskId, result);
          logger.info(`[Worker] 任务 ${taskId} 已成功完成。`);
        } catch (err: any) {
          error = err;
          if (context?.logger) {
            context.logger.error(`[Worker] 任务 ${taskId} 失败:`, err);
          }
          WorkerUtils.sendError(taskId, err);
        } finally {
          // 5. 生命周期：Exit
          if (context) {
            try {
              await logic.exitFunc(context, result, error);
              context.logger.info(`[Worker] 任务 ${taskId} 已退出。`);
            } catch (exitErr) {
              console.error(`[Worker] 任务 ${taskId} 退出逻辑执行错误:`, exitErr);
            }
          }
        }
      }
    });
  }
}

// #endregion
