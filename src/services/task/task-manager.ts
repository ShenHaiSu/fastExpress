import { fork, ChildProcess } from 'child_process';
import path from 'path';
import { config } from '@/config/env';
import { dbManager } from '@/database/index';

// #region 任务管理器

interface ActiveTask {
  process: ChildProcess;
  taskId: number;
}

/**
 * 任务管理器 (单例)，负责调度子进程执行耗时任务
 */
export class TaskManager {
  private static instance: TaskManager;
  private activeTasks: Map<number, ActiveTask> = new Map();
  private maxWorkers: number = config.MAX_WORKERS;

  private constructor() {}

  public static getInstance(): TaskManager {
    if (!this.instance) {
      this.instance = new TaskManager();
    }
    return this.instance;
  }

  /**
   * 通知有新任务产生，触发调度检查
   */
  public async notifyNewTask(): Promise<void> {
    await this.schedule();
  }

  /**
   * 核心调度逻辑
   */
  private async schedule(): Promise<void> {
    if (this.activeTasks.size >= this.maxWorkers) {
      return;
    }

    // 查询待执行的任务
    const db = await dbManager.getSqlite();
    const tasks = await db.all(
      "SELECT * FROM sys_task WHERE task_status = 'PENDING' ORDER BY created_at ASC LIMIT ?",
      [this.maxWorkers - this.activeTasks.size]
    );

    for (const task of tasks) {
      await this.startTask(task);
    }
  }

  /**
   * 启动子进程执行任务
   */
  private async startTask(task: any): Promise<void> {
    const db = await dbManager.getSqlite();
    
    // 更新任务状态为运行中
    await db.run(
      "UPDATE sys_task SET task_status = 'RUNNING', started_at = ? WHERE id = ?",
      [new Date(), task.id]
    );

    // 确定 Worker 脚本路径 (适配开发与生产环境)
    const isTs = process.env.NODE_ENV !== 'production';
    const ext = isTs ? '.ts' : '.js';
    const baseDir = isTs ? 'src' : 'dist';
    const workerPath = path.resolve(process.cwd(), baseDir, 'workers', `${task.worker_file_name}${ext}`);

    // Fork 子进程
    const child = fork(workerPath, [], {
      execArgv: isTs ? ['-r', 'ts-node/register', '-r', 'tsconfig-paths/register'] : [],
    });

    this.activeTasks.set(task.id, { process: child, taskId: task.id });

    // 发送启动指令
    child.send({
      type: 'START',
      taskId: task.id,
      payloadPath: task.payload_path,
    });

    // 监听子进程消息
    child.on('message', async (msg: any) => {
      await this.handleWorkerMessage(msg);
    });

    // 监听子进程退出
    child.on('exit', (code) => {
      if (code !== 0) {
        this.handleWorkerError(task.id, `Worker exited with code ${code}`);
      }
      this.activeTasks.delete(task.id);
      this.schedule(); // 尝试启动下一个任务
    });
  }

  /**
   * 处理子进程反馈的消息
   */
  private async handleWorkerMessage(msg: any): Promise<void> {
    const db = await dbManager.getSqlite();
    const { type, taskId } = msg;

    switch (type) {
      case 'PROGRESS':
        await db.run("UPDATE sys_task SET progress = ? WHERE id = ?", [msg.progress, taskId]);
        break;
      case 'DONE':
        await db.run(
          "UPDATE sys_task SET task_status = 'COMPLETED', progress = 100, completed_at = ? WHERE id = ?",
          [new Date(), taskId]
        );
        break;
      case 'ERROR':
        await this.handleWorkerError(taskId, msg.message);
        break;
      case 'OUTPUT_FILE':
        await db.run("UPDATE sys_task SET output_path = ? WHERE id = ?", [msg.filePath, taskId]);
        break;
    }
  }

  /**
   * 处理任务异常
   */
  private async handleWorkerError(taskId: number, message: string): Promise<void> {
    const db = await dbManager.getSqlite();
    await db.run(
      "UPDATE sys_task SET task_status = 'FAILED', error_message = ?, completed_at = ? WHERE id = ?",
      [message, new Date(), taskId]
    );
  }
}

// #endregion
