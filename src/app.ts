import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { logger } from '@/utils/logger';
import { errorHandler } from '@/middlewares/error-handler';

const app = express();

// #region 基础中间件配置

app.use(helmet());
app.use(cors());
app.use(
  morgan('dev', {
    stream: {
      write: (message: string) => logger.info(message.trim()),
    },
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// #endregion

// #region 路由配置

import taskRoutes from '@/routes/task.route';
import authRoutes from '@/routes/auth.route';
import userRoutes from '@/routes/user.route';
import roleRoutes from '@/routes/role.route';
import permissionRoutes from '@/routes/permission.route';

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/tasks', taskRoutes);

// #endregion

// #region 错误处理

app.use(errorHandler);

// #endregion

export default app;
