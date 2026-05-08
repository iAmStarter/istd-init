import { execa } from 'execa';
import { ui } from './ui.js';

async function checkNode() {
  const major = parseInt(process.versions.node.split('.')[0], 10);
  if (major < 20) {
    throw new Error(
      `Node.js 20+ is required. You have v${process.versions.node}.\n` +
        `   Install from: https://nodejs.org`
    );
  }
}

async function checkGit() {
  try {
    await execa('git', ['--version']);
  } catch {
    throw new Error(
      'Git is required but not found.\n' +
        '   Install from: https://git-scm.com'
    );
  }
}

async function checkNpx() {
  try {
    await execa('npx', ['--version']);
  } catch {
    throw new Error('npx not found. It should come with Node.js.');
  }
}

export async function checkEnvironment() {
  const spinner = ui.spinner('Checking environment...').start();
  try {
    await checkNode();
    await checkGit();
    await checkNpx();
    spinner.succeed('  Environment OK');
  } catch (err) {
    spinner.fail('  Environment check failed');
    throw err;
  }
}
