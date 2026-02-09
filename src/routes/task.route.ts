import { Router } from 'express';
import { TaskController } from '@/controllers/task.controller';
import { authMiddleware } from '@/middlewares/auth.middleware';
import { rbacMiddleware } from '@/middlewares/rbac.middleware';

const router = Router();

router.use(authMiddleware);

// #region 任务测试接口

/**
 * 提交示例任务
 */
router.post('/submit', rbacMiddleware('task:submit'), TaskController.submitTask);

/**
 * 查询任务状态
 */
router.get('/:id', rbacMiddleware('task:view'), TaskController.getTask);

// #endregion

export default router;
