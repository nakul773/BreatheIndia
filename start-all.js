import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🌱 Starting Urban Air Quality Assistant Services...\n');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

// 1. Start Backend Server
const serverProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.resolve(__dirname, 'server'),
  stdio: 'inherit',
  shell: true,
});

// 2. Start Unified Frontend Client
const clientProc = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.resolve(__dirname, 'client'),
  stdio: 'inherit',
  shell: true,
});

function cleanup() {
  console.log('\n🛑 Shutting down Urban Air Quality Assistant services...');
  if (isWin) {
    if (serverProc.pid) spawn('taskkill', ['/pid', serverProc.pid.toString(), '/f', '/t']);
    if (clientProc.pid) spawn('taskkill', ['/pid', clientProc.pid.toString(), '/f', '/t']);
  } else {
    serverProc.kill();
    clientProc.kill();
  }
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
