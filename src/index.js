import { checkEnvironment } from './checks.js';
import { askQuestions } from './prompts.js';
import { installBmad } from './installers/bmad.js';
import { initGit, isGitRepo } from './installers/git.js';
import { createGitignore, createReadme } from './installers/files.js';
import { ui } from './ui.js';

const VERSION = '0.1.0';

function parseArgs(args) {
  const opts = {
    yes: false,
    skipBmad: false,
    skipGit: false,
    skipReadme: false,
    help: false,
    version: false,
  };

  for (const arg of args) {
    switch (arg) {
      case '-y':
      case '--yes':
        opts.yes = true;
        break;
      case '--no-bmad':
        opts.skipBmad = true;
        break;
      case '--no-git':
        opts.skipGit = true;
        break;
      case '--no-readme':
        opts.skipReadme = true;
        break;
      case '-h':
      case '--help':
        opts.help = true;
        break;
      case '-v':
      case '--version':
        opts.version = true;
        break;
    }
  }

  return opts;
}

function showHelp() {
  console.log(`
${ui.bold('istd-init')} v${VERSION}

Initialize a project with BMAD-METHOD pre-configured.

${ui.bold('Usage:')}
  npx istd-init [options]

${ui.bold('Options:')}
  -y, --yes           Skip all prompts, use defaults
  --no-bmad           Skip BMAD installation
  --no-git            Skip git initialization
  --no-readme         Skip README creation
  -h, --help          Show this help
  -v, --version       Show version

${ui.bold('Examples:')}
  ${ui.dim('# Interactive mode')}
  npx istd-init

  ${ui.dim('# Quick setup with defaults')}
  npx istd-init --yes

  ${ui.dim('# BMAD only, no git/readme')}
  npx istd-init -y --no-git --no-readme
`);
}

export async function run(args) {
  const opts = parseArgs(args);

  if (opts.help) {
    showHelp();
    return;
  }

  if (opts.version) {
    console.log(`v${VERSION}`);
    return;
  }

  // Header
  ui.header('🚀 istd-init', 'Initialize project with BMAD-METHOD');

  // 1. Environment checks
  await checkEnvironment();

  // 2. Show current directory info
  const cwd = process.cwd();
  ui.info(`📁 Working directory: ${ui.cyan(cwd)}`);

  // 3. Get user preferences
  const config = await askQuestions(opts);

  // 4. Install BMAD
  if (!opts.skipBmad) {
    await installBmad(config);
  } else {
    ui.skip('BMAD installation skipped');
  }

  // 5. Create README
  if (!opts.skipReadme) {
    await createReadme(config);
  }

  // 6. Create .gitignore
  await createGitignore();

  // 7. Init git
  if (!opts.skipGit) {
    if (await isGitRepo()) {
      ui.skip('Git repo already exists');
    } else {
      await initGit();
    }
  }

  // 8. Success message
  ui.success(config);
}
