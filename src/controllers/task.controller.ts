import { Request, Response, NextFunction } from 'express';
import { TaskService } from '@/services/task/task.service';
import { submitTaskSchema, getTaskSchema } from '@/schemas/task.schema';

/**
 * 任务控制器，负责处理 HTTP 请求、参数校验和调用服务层
 */
export class TaskController {
  /**
   * @openapi
   * /tasks:
   *   post:
   *     tags:
   *       - Tasks
   *     summary: 提交任务
   *     description: 提交一个新的任务
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               input:
   *                 type: string
   *                 default: Default data
   *                 description: 任务输入数据
   *     responses:
   *       200:
   *         description: 提交成功
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     taskId:
   *                       type: string
   */
  public static async submitTask(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Zod 校验
      const validated = submitTaskSchema.parse({ body: req.body });
      const { input } = validated.body;

      // 2. 调用 Service
      const taskId = await TaskService.submitTask(input);

      // 3. 返回响应
      res.json({
        success: true,
        message: 'Task submitted',
        data: { taskId },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @openapi
   * /tasks/{id}:
   *   get:
   *     tags:
   *       - Tasks
   *     summary: 获取任务详情
   *     description: 根据 ID 获取任务详情
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: 任务 ID
   *     responses:
   *       200:
   *         description: 获取成功
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: integer
   *                     input:
   *                       type: string
   *                     status:
   *                       type: string
   *       404:
   *         description: 任务未找到
   */
  public static async getTask(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Zod 校验
      const validated = getTaskSchema.parse({ params: req.params });
      const id = parseInt(validated.params.id, 10);

      // 2. 调用 Service (或直接调用 Model，但规范要求经过 Service)
      const task = await TaskService.getTaskById(id);

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      // 3. 返回响应
      res.json({ success: true, data: task });
    } catch (error) {
      next(error);
    }
  }
}
