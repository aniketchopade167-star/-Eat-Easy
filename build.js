const { spawnSync } = require('child_process');

const result = spawnSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['expo', 'export', '--platform', 'web'],
  { stdio: 'inherit', cwd: process.cwd() },
);

process.exit(result.status ?? 1);
