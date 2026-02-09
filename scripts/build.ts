import * as esbuild from 'esbuild';
import path from 'path';
import fs from 'fs-extra';
import { glob } from 'glob';

// #region 构建脚本

async function build() {
  const isDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';
  const start = Date.now();
  console.log(`[Build] Starting ${isDev ? 'development' : 'production'} build...`);

  const distPath = path.resolve(process.cwd(), 'dist');
  
  // 1. 清理 dist 目录
  if (await fs.pathExists(distPath)) {
    await fs.remove(distPath);
  }
  await fs.ensureDir(distPath);

  // 2. 查找所有 worker 脚本
  const workerFiles = await glob('src/workers/**/*.ts');
  const entryPoints = [
    'src/server.ts',
    ...workerFiles
  ];

  try {
    // 3. 执行 esbuild 编译
    await esbuild.build({
      entryPoints,
      bundle: true,
      platform: 'node',
      target: 'node20',
      outdir: 'dist',
      outbase: 'src',
      format: 'cjs',
      sourcemap: true,
      minify: !isDev,
      packages: 'external', // 外部依赖不打包
      define: {
        'process.env.NODE_ENV': JSON.stringify(isDev ? 'development' : 'production'),
      },
    });

    // 4. 拷贝静态资源
    await fs.copy('package.json', 'dist/package.json');
    if (await fs.pathExists('.env.example')) {
      await fs.copy('.env.example', 'dist/.env.example');
    }

    const end = Date.now();
    console.log(`[Build] Build completed in ${end - start}ms`);
  } catch (error) {
    console.error('[Build] Build failed:', error);
    process.exit(1);
  }
}

build();

// #endregion
