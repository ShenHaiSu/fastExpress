import 'tsconfig-paths/register';
import app from './app';
import { config } from './config/env';
import { SchemaSyncService } from './database/schemaIndex';
import { DatabaseProvider } from './database/index';
import { TaskManager } from './services/task/task-manager';
import { log } from './utils/logger';
import https from 'https';
import fs from 'fs';
import path from 'path';

// #region 服务器启动流程

/**
 * 获取 SSL 配置
 */
function getSSLOptions() {
  const possiblePaths = [
    path.join(process.cwd(), 'cert'),
    path.join(process.cwd(), '..', 'cert')
  ];

  for (const certDir of possiblePaths) {
    const crtPath = path.join(certDir, 'server.crt');
    const keyPath = path.join(certDir, 'server.key');

    if (fs.existsSync(crtPath) && fs.existsSync(keyPath)) {
      return {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(crtPath)
      };
    }
  }
  return null;
}

async function bootstrap() {
  try {
    log.info('[Server] Starting bootstrap process...');

    // 1. 初始化数据库运行时驱动
    DatabaseProvider.init(config);
    log.info('[Database] Runtime driver initialized.');

    // 2. 执行架构同步 (DDL)
    const schemaSync = new SchemaSyncService(config);
    await schemaSync.syncAll();

    // 3. 启动任务管理器
    TaskManager.getInstance();
    log.info('[TaskManager] Initialized.');

    // 4. 启动服务器
    const port = config.PORT;
    const sslOptions = getSSLOptions();

    if (sslOptions) {
      https.createServer(sslOptions, app).listen(port, () => {
        log.info(`[Server] Application is running on https://localhost:${port}`);
        log.info(`[Server] Environment: ${config.NODE_ENV}`);
      });
    } else {
      app.listen(port, () => {
        log.info(`[Server] Application is running on http://localhost:${port}`);
        log.info(`[Server] Environment: ${config.NODE_ENV}`);
      });
    }

  } catch (error) {
    log.error('[Server] Fatal error during bootstrap:', error);
    process.exit(1);
  }
}

bootstrap();

// #endregion
