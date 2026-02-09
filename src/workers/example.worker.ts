import { workerDb } from "@/utils/worker-database";
import { WorkerUtils } from "@/utils/worker-utils";
import { WorkerLogger } from "@/utils/worker-logger";
import { loadConfig } from "@/config/env";

// #region 示例任务逻辑

/**
 * 示例 Worker：模拟一个耗时任务并更新进度
 */
process.on("message", async (msg: any) => {
  if (msg.type === "START") {
    const { taskId, payloadPath } = msg;
    let logger: WorkerLogger | undefined;

    try {
      // 1. 加载载荷
      const payload = await WorkerUtils.readPayload(payloadPath);

      // 2. 初始化环境 (使用载荷中注入的 envPath)
      const config = loadConfig(payload.envPath);
      await workerDb.init(config);

      // 3. 初始化日志
      logger = new WorkerLogger(taskId, config.LOG_DIR);
      logger.info(`Starting example task ${taskId} with payload: ${JSON.stringify(payload)}`);

      // 4. 执行业务逻辑 (模拟耗时操作)
      for (let i = 1; i <= 10; i++) {
        await new Promise((resolve) => setTimeout(resolve, 1000)); // 模拟每秒 10% 进度
        const progress = i * 10;
        WorkerUtils.sendProgress(taskId, progress);
        logger.info(`Task ${taskId} progress: ${progress}%`);
      }

      // 5. 完成任务
      const result = {
        message: "Task completed successfully",
        processedAt: new Date(),
        input: payload.input,
      };

      WorkerUtils.sendDone(taskId, result);
      logger.info(`Task ${taskId} finished successfully.`);
    } catch (error: any) {
      if (logger) {
        logger.error(`Task ${taskId} failed:`, error);
      }
      WorkerUtils.sendError(taskId, error);
    }
  }
});

// #endregion
