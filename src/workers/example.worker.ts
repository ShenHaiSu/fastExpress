import { workerDb } from "@/utils/worker-database";
import { WorkerUtils, WorkerRunner, WorkerLogic, WorkerContext } from "@/utils/worker-utils";
import { TaskService } from "@/services/task/task.service";
import path from "path";

/**
 * 示例 Worker 逻辑实现
 * 演示：初始化、数据库操作、文件读写、Service 调用、进度上报
 */
const exampleLogic: WorkerLogic = {
  /**
   * 初始化逻辑
   * 在主逻辑执行前运行，适合加载缓存、建立连接等
   */
  async initFunc(ctx: WorkerContext) {
    ctx.logger.info(`[Init] 正在为任务 ${ctx.taskId} 初始化服务...`);
    // 可以在这里预热数据库连接或加载一些静态资源
    const db = await workerDb.sqlite();
    const version = await db.get("SELECT sqlite_version() as version");
    ctx.logger.info(`[Init] 数据库连接已建立。SQLite 版本: ${version.version}`);
  },

  /**
   * 核心业务逻辑
   * 处理具体的任务内容
   */
  async mainFunc(ctx: WorkerContext) {
    const { taskId, payload, config, logger } = ctx;
    logger.info(`[Main] 正在执行任务，载荷内容: ${JSON.stringify(payload)}`);

    // 1. 演示数据库查询 (获取当前任务详情)
    // 假设 payload 中传入了任务 ID，如果没有则演示查询最新的任务
    const db = await workerDb.sqlite();
    const taskInfo = await db.get("SELECT * FROM sys_task ORDER BY created_at DESC LIMIT 1");
    logger.info(`[Main] 数据库中最新的任务: ${taskInfo?.task_no || '无'}`);

    // 2. 演示 Service 调用
    if (taskInfo?.id) {
      const taskDetail = await TaskService.getTaskById(taskInfo.id);
      logger.info(`[Main] 服务返回的任务详情: ${JSON.stringify(taskDetail)}`);
    }

    // 3. 演示文件读取 (读取 payload 中的输入文件，如果存在)
    if (payload.inputFilePath) {
      // 使用 WorkerUtils 读取
      // const content = await fs.readFile(payload.inputFilePath, 'utf8');
      logger.info(`[Main] 已提供输入文件路径: ${payload.inputFilePath}`);
    }

    // 4. 模拟耗时业务逻辑并上报进度
    const totalSteps = 5;
    for (let i = 1; i <= totalSteps; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const progress = Math.floor((i / totalSteps) * 100);
      
      WorkerUtils.sendProgress(taskId, progress);
      logger.info(`[Main] 任务进度: ${progress}%`);
    }

    // 5. 演示文件输出
    const outputFileName = `output_${taskId}_${Date.now()}.json`;
    const outputPath = path.join(config.LOG_DIR, "outputs", outputFileName);
    const resultData = {
      taskId,
      status: "SUCCESS",
      processedAt: new Date().toISOString(),
      summary: "This is a demonstration of worker output file.",
      taskInfo
    };

    await WorkerUtils.writeJson(outputPath, resultData);
    logger.info(`[Main] 输出文件已生成于: ${outputPath}`);

    // 6. 上报输出文件，方便主进程记录或展示
    WorkerUtils.sendOutputFile(taskId, outputPath);

    return {
      message: "Task processed successfully",
      outputPath,
      processedCount: 100, // 示例数值
    };
  },

  /**
   * 退出清理逻辑
   * 无论成功还是失败都会执行
   */
  async exitFunc(ctx: WorkerContext, result?: any, error?: Error) {
    if (error) {
      ctx.logger.error(`[Exit] 任务 ${ctx.taskId} 异常退出: ${error.message}`);
    } else {
      ctx.logger.info(`[Exit] 任务 ${ctx.taskId} 正常退出。结果: ${JSON.stringify(result)}`);
    }
    
    // 清理临时资源（如果有）
    // await workerDb.manager.closeAll(); // 注意：如果多个 worker 共享，不要在这里关闭全局连接池
  }
};

// 启动 Worker
WorkerRunner.start(exampleLogic);
