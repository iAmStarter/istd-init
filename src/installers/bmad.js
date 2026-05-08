import { execa } from 'execa';
import { ui } from '../ui.js';

export async function installBmad(config) {
  const spinner = ui.spinner('Installing BMAD-METHOD (this may take a minute)...').start();

  try {
    const args = [
      'bmad-method',
      'install',
      '--yes',
      '--directory',
      process.cwd(),
      '--modules',
      config.modules.join(','),
      '--tools',
      'claude-code',
    ];

    if (config.userName) {
      args.push('--user-name', config.userName);
    }

    await execa('npx', args, {
      stdio: process.env.DEBUG ? 'inherit' : 'pipe',
    });

    spinner.succeed(`  BMAD installed (${config.modules.join(', ')})`);
  } catch (err) {
    spinner.fail('  BMAD installation failed');
    throw new Error(
      `BMAD install failed. Run with DEBUG=1 to see details.\n   ${err.message}`
    );
  }
}
