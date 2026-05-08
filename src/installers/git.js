import { execa } from 'execa';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ui } from '../ui.js';

export async function isGitRepo() {
  return existsSync(join(process.cwd(), '.git'));
}

export async function initGit() {
  const spinner = ui.spinner('Initializing git repository...').start();
  try {
    await execa('git', ['init']);
    await execa('git', ['branch', '-M', 'main']);
    spinner.succeed('  Git initialized (branch: main)');
  } catch (err) {
    spinner.fail('  Git init failed');
    throw err;
  }
}
