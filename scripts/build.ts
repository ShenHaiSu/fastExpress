import * as esbuild from 'esbuild';
import path from 'path';
import fs from 'fs-extra';
import { glob } from 'glob';

// #region 构建脚本

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的字符串
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 打印构建输出文件信息
 * @param distPath dist 目录路径
 */
async function printOutputFiles(distPath: string) {
  const files = await glob('**/*', { cwd: distPath, nodir: true });
  console.log('\n\x1b[36m[Build] Output Assets:\x1b[0m');
  console.log(''.padEnd(60, '-'));

  let totalSize = 0;
  const fileInfos = await Promise.all(
    files.map(async (file) => {
      const filePath = path.join(distPath, file);
      const stats = await fs.stat(filePath);
      totalSize += stats.size;
      return {
        file,
        size: stats.size,
        formattedSize: formatBytes(stats.size),
      };
    })
  );

  // 按大小降序排序
  fileInfos.sort((a, b) => b.size - a.size);

  fileInfos.forEach((info) => {
    const name = info.file.replace(/\\/g, '/').padEnd(45);
    const size = info.formattedSize.padStart(12);
    console.log(`  ${name} \x1b[90m${size}\x1b[0m`);
  });

  console.log(''.padEnd(60, '-'));
  const totalFilesStr = `Total: ${fileInfos.length} files`;
  const totalSizeStr = formatBytes(totalSize);
  console.log(`  \x1b[32m${totalFilesStr.padEnd(45)} ${totalSizeStr.padStart(12)}\x1b[0m`);
  console.log();
}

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
    const staticFiles = [
      'package.json',
      'pnpm-lock.yaml',
      '.env.example',
    ];

    for (const file of staticFiles) {
      if (await fs.pathExists(file)) {
        await fs.copy(file, path.join(distPath, file));
        console.log(`[Build] Copied ${file} to dist/`);
      }
    }

    // 5. 展示构建信息
    await printOutputFiles(distPath);

    const end = Date.now();
    console.log(`[Build] Build completed in ${end - start}ms`);
  } catch (error) {
    console.error('[Build] Build failed:', error);
    process.exit(1);
  }
}

build();

// #endregion
