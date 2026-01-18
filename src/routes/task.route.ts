import { Router } from 'express';
import { TaskModel } from '@/models/task.model';
import { PayloadInterchanger } from '@/services/task/payload-interchanger';
import { TaskManager } from '@/services/task/task-manager';

const router = Router();

// #region 任务测试接口

/**
 * 提交示例任务
 */
router.post('/submit', async (req, res, next) => {
  try {
    const { input } = req.body;

    // 1. 保存载荷
    const payloadPath = await PayloadInterchanger.savePayload({ 
      input: input || 'Default data',
      timestamp: Date.now()
    });

    // 2. 创建任务记录
    const taskId = await TaskModel.create({
      task_no: `TASK_${Date.now()}`,
      task_type: 'EXAMPLE_TASK',
      worker_file_name: 'example.worker',
      payload_path: payloadPath
    });

    // 3. 通知管理器有新任务
    TaskManager.getInstance().notifyNewTask();

    res.json({
      success: true,
      message: 'Task submitted',
      data: { taskId }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * 查询任务状态
 */
router.get('/:id', async (req, res, next) => {
  try {
    const task = await TaskModel.getById(parseInt(req.params.id, 10));
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
});

// #endregion

export default router;
