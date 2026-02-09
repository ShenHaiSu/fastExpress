import { TaskModel } from '@/models/task.model';
import { PayloadInterchanger } from '@/services/task/payload-interchanger';
import { TaskManager } from '@/services/task/task-manager';

/**
 * 任务业务逻辑服务层
 */
export class TaskService {
  /**
   * 提交新任务
   * @param input 任务输入数据
   */
  public static async submitTask(input: string): Promise<number> {
    // 1. 保存载荷
    const payloadPath = await PayloadInterchanger.savePayload({
      input: input,
      timestamp: Date.now(),
    });

    // 2. 创建任务记录
    const taskId = await TaskModel.create({
      task_no: `TASK_${Date.now()}`,
      task_type: 'EXAMPLE_TASK',
      worker_file_name: 'example.worker',
      payload_path: payloadPath,
    });

    // 3. 通知管理器有新任务
    TaskManager.getInstance().notifyNewTask();

    return taskId;
  }

  /**
   * 获取任务详情
   * @param id 任务 ID
   */
  public static async getTaskById(id: number) {
    return await TaskModel.getById(id);
  }
}
