import { Router } from 'express';
import { TaskController } from '@/controllers/task.controller';

const router = Router();

// #region 任务测试接口

/**
 * 提交示例任务
 */
router.post('/submit', TaskController.submitTask);

/**
 * 查询任务状态
 */
router.get('/:id', TaskController.getTask);

// #endregion

export default router;
