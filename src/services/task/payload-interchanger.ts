import fs from "fs-extra";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { config } from "@/config/env";
import { log } from "../../utils/logger";

// #region 载荷中转服务

/**
 * 载荷中转器，处理大数据任务参数的序列化与存储
 */
export class PayloadInterchanger {
  private static payloadDir = path.resolve(process.cwd(), config.TASK_PAYLOAD_DIR);

  /**
   * 保存载荷到磁盘
   * @param payload 任务参数对象
   * @returns 载荷文件的绝对路径
   */
  public static async savePayload(payload: any): Promise<string> {
    await fs.ensureDir(this.payloadDir);
    const fileName = `${uuidv4()}.json`;
    const filePath = path.join(this.payloadDir, fileName);

    // 注入环境变量路径，确保子进程能找到配置
    const envPath = path.resolve(process.cwd(), ".env");
    const enrichedPayload = {
      ...payload,
      envPath,
    };

    await fs.writeJson(filePath, enrichedPayload);
    return filePath;
  }

  /**
   * 删除已完成任务的载荷文件
   * @param filePath 载荷文件路径
   */
  public static async deletePayload(filePath: string): Promise<void> {
    try {
      if (await fs.pathExists(filePath)) {
        await fs.remove(filePath);
      }
    } catch (error) {
      log.error(`Failed to delete payload file: ${filePath}`, error);
    }
  }
}

// #endregion
