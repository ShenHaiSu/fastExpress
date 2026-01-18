import fs from 'fs-extra';
import path from 'path';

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

// #endregion
