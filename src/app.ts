import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middlewares/error-handler';

const app = express();

// #region 基础中间件配置

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// #endregion

// #region 路由配置

import taskRoutes from './routes/task.route';

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

app.use('/api/tasks', taskRoutes);

// #endregion

// #region 错误处理

app.use(errorHandler);

// #endregion

export default app;
