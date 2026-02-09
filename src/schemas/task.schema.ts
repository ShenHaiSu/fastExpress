import { z } from 'zod';

/**
 * 提交任务的请求体校验 Schema
 */
export const submitTaskSchema = z.object({
  body: z.object({
    input: z.string().optional().default('Default data'),
  }),
});

/**
 * 获取任务详情的路径参数校验 Schema
 */
export const getTaskSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID 必须是数字字符串'),
  }),
});

export type SubmitTaskInput = z.infer<typeof submitTaskSchema>;
export type GetTaskInput = z.infer<typeof getTaskSchema>;
