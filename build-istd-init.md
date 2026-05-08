# 🚀 BUILD: `istd-init` CLI Tool

> Step-by-step guide สำหรับสร้าง CLI tool ที่ install BMAD-METHOD ให้ใน folder ปัจจุบันด้วยคำสั่งเดียว
>
> **เป้าหมาย:** `mkdir my-app && cd my-app && npx istd-init` → BMAD พร้อมใช้

---

## 📋 Table of Contents

1. [Overview & Requirements](#1-overview--requirements)
2. [Project Structure](#2-project-structure)
3. [Step 1: Setup Project](#step-1-setup-project)
4. [Step 2: Create package.json](#step-2-create-packagejson)
5. [Step 3: Create CLI Entry](#step-3-create-cli-entry)
6. [Step 4: Create Main Logic](#step-4-create-main-logic)
7. [Step 5: Create Helper Modules](#step-5-create-helper-modules)
8. [Step 6: Create README](#step-6-create-readme)
9. [Step 7: Test Locally](#step-7-test-locally)
10. [Step 8: Push to GitHub](#step-8-push-to-github)
11. [Step 9: Publish to npm](#step-9-publish-to-npm)
12. [Step 10: Verify](#step-10-verify)
13. [Troubleshooting](#troubleshooting)

---

## 1. Overview & Requirements

### What This Tool Does

เมื่อผู้ใช้รัน `npx istd-init` ใน folder เปล่า:

1. ตรวจสอบ environment (Node 20+, git installed)
2. ถามคำถามสั้นๆ (project name, BMAD modules) — หรือ skip ด้วย `--yes`
3. รัน `npx bmad-method install --yes` พร้อม flags ที่เหมาะสม
4. สร้าง `.gitignore` (ถ้ายังไม่มี)
5. สร้าง `README.md` เริ่มต้น (ถ้ายังไม่มี)
6. รัน `git init` (ถ้ายังไม่ใช่ git repo)
7. แสดง next steps

### Tech Requirements

- **Node.js** 20+ (สำหรับ ESM และ built-in features)
- **npm** 10+ (มาพร้อม Node 20)
- **git** (สำหรับ git init)

### Dependencies

ใช้น้อยที่สุดเพื่อให้ install เร็ว:

| Package | Purpose |
|---------|---------|
| `execa` | Run shell commands (npx, git) |
| `prompts` | Interactive CLI questions |
| `picocolors` | Terminal colors (เบากว่า chalk) |
| `ora` | Loading spinners |

---

## 2. Project Structure

```
istd-init/
├── package.json
├── README.md
├── LICENSE
├── .gitignore
├── .npmignore
├── bin/
│   └── cli.js              ← Entry point (executable)
├── src/
│   ├── index.js            ← Main flow orchestrator
│   ├── checks.js           ← Environment validation
│   ├── prompts.js          ← Interactive questions
│   ├── ui.js               ← Logging & UI helpers
│   └── installers/
│       ├── bmad.js         ← Install BMAD
│       ├── git.js          ← Git operations
│       └── files.js        ← Create .gitignore, README
└── test/
    └── manual-test.md      ← Manual test scenarios
```

---

## Step 1: Setup Project

### 1.1 Create Project Folder

```bash
# สร้าง folder สำหรับ tool
mkdir istd-init
cd istd-init

# Init git repo
git init
git branch -M main
```

### 1.2 Initialize Node Project

```bash
npm init -y
```

### 1.3 Install Dependencies

```bash
npm install execa prompts picocolors ora
```

### 1.4 Create Folder Structure

```bash
# Windows PowerShell
New-Item -ItemType Directory -Path bin, src, src\installers, test

# macOS/Linux
mkdir -p bin src/installers test
```

---

## Step 2: Create package.json

แทนที่ `package.json` ที่ generate มาด้วยอันนี้:

```json
{
  "name": "istd-init",
  "version": "0.1.0",
  "description": "Initialize a project with BMAD-METHOD pre-configured in one command",
  "type": "module",
  "bin": {
    "istd-init": "./bin/cli.js"
  },
  "files": [
    "bin",
    "src",
    "README.md",
    "LICENSE"
  ],
  "engines": {
    "node": ">=20"
  },
  "keywords": [
    "bmad",
    "bmad-method",
    "init",
    "scaffold",
    "cli",
    "ai-agile"
  ],
  "author": "Theerasak Duangkaew",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/iAmStarter/istd-init.git"
  },
  "bugs": {
    "url": "https://github.com/iAmStarter/istd-init/issues"
  },
  "homepage": "https://github.com/iAmStarter/istd-init#readme",
  "dependencies": {
    "execa": "^9.5.1",
    "ora": "^8.1.1",
    "picocolors": "^1.1.1",
    "prompts": "^2.4.2"
  },
  "publishConfig": {
    "access": "public"
  }
}
```

> ⚠️ แทนที่ `iAmStarter` ด้วย GitHub username ของคุณ

---

## Step 3: Create CLI Entry

### `bin/cli.js`

```javascript
#!/usr/bin/env node

import { run } from '../src/index.js';

run(process.argv.slice(2)).catch((err) => {
  console.error('\n❌ Error:', err.message);
  if (process.env.DEBUG) {
    console.error(err.stack);
  }
  process.exit(1);
});
```

> 📌 บรรทัดแรก `#!/usr/bin/env node` สำคัญมาก — ทำให้ไฟล์ executable ได้

### Make it executable (macOS/Linux only)

```bash
chmod +x bin/cli.js
```

> Windows ไม่ต้องทำขั้นนี้

---

## Step 4: Create Main Logic

### `src/index.js`

```javascript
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
```

---

## Step 5: Create Helper Modules

### `src/ui.js`

```javascript
import pc from 'picocolors';
import ora from 'ora';

export const ui = {
  // Colors
  bold: pc.bold,
  cyan: pc.cyan,
  green: pc.green,
  yellow: pc.yellow,
  red: pc.red,
  dim: pc.dim,
  gray: pc.gray,

  // Headers
  header(title, subtitle) {
    console.log('');
    console.log(pc.bold(pc.cyan(`  ${title}`)));
    if (subtitle) {
      console.log(pc.dim(`  ${subtitle}`));
    }
    console.log('');
  },

  // Status messages
  info(msg) {
    console.log(`  ${msg}`);
  },

  step(msg) {
    console.log(`  ${pc.cyan('→')} ${msg}`);
  },

  ok(msg) {
    console.log(`  ${pc.green('✓')} ${msg}`);
  },

  skip(msg) {
    console.log(`  ${pc.gray('○')} ${pc.dim(msg)}`);
  },

  warn(msg) {
    console.log(`  ${pc.yellow('⚠')} ${msg}`);
  },

  error(msg) {
    console.log(`  ${pc.red('✗')} ${msg}`);
  },

  // Spinner
  spinner(text) {
    return ora({ text: `  ${text}`, spinner: 'dots' });
  },

  // Final success message
  success(config) {
    console.log('');
    console.log(pc.green(pc.bold('  ✨ All done!')));
    console.log('');
    console.log(pc.bold('  Next steps:'));
    console.log('');
    console.log(`    ${pc.cyan('1.')} Open Claude Code in this folder:`);
    console.log(`       ${pc.dim('$')} ${pc.bold('claude')}`);
    console.log('');
    console.log(`    ${pc.cyan('2.')} Inside Claude Code, type:`);
    console.log(`       ${pc.bold('bmad-help')}`);
    console.log('');
    console.log(`    ${pc.cyan('3.')} Start building! 🎉`);
    console.log('');
  },
};
```

### `src/checks.js`

```javascript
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
```

### `src/prompts.js`

```javascript
import prompts from 'prompts';
import { basename } from 'node:path';
import { ui } from './ui.js';

const DEFAULT_MODULES = ['bmm', 'bmb', 'cis'];
const ALL_MODULES = [
  { title: 'bmm - BMad Method (core, required)', value: 'bmm', selected: true, disabled: true },
  { title: 'bmb - BMad Builder', value: 'bmb', selected: true },
  { title: 'cis - Creative Intelligence Suite', value: 'cis', selected: true },
  { title: 'gds - Game Dev Studio', value: 'gds', selected: false },
  { title: 'tea - Test Architect', value: 'tea', selected: false },
];

export async function askQuestions(opts) {
  const folderName = basename(process.cwd());

  // --yes mode: ใช้ defaults ทั้งหมด
  if (opts.yes) {
    ui.step(`Using defaults (--yes mode)`);
    return {
      projectName: folderName,
      modules: DEFAULT_MODULES,
      userName: process.env.USER || process.env.USERNAME || 'Developer',
    };
  }

  // Interactive mode
  const responses = await prompts(
    [
      {
        type: 'text',
        name: 'projectName',
        message: 'Project name:',
        initial: folderName,
        validate: (v) =>
          v.length > 0 && /^[a-zA-Z0-9-_]+$/.test(v)
            ? true
            : 'Use only letters, numbers, dash, underscore',
      },
      {
        type: 'text',
        name: 'userName',
        message: 'Your name (for BMAD config):',
        initial: process.env.USER || process.env.USERNAME || '',
      },
      {
        type: 'multiselect',
        name: 'modules',
        message: 'BMAD modules to install:',
        choices: ALL_MODULES,
        instructions: false,
        hint: 'Space to toggle, Enter to confirm',
      },
    ],
    {
      onCancel: () => {
        ui.warn('Cancelled by user');
        process.exit(0);
      },
    }
  );

  // ensure bmm is always included
  if (!responses.modules.includes('bmm')) {
    responses.modules.unshift('bmm');
  }

  return responses;
}
```

### `src/installers/bmad.js`

```javascript
import { execa } from 'execa';
import { ui } from '../ui.js';

export async function installBmad(config) {
  const spinner = ui.spinner('Installing BMAD-METHOD (this may take a minute)...').start();

  try {
    const args = [
      'bmad-method',
      'install',
      '--yes',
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
```

### `src/installers/git.js`

```javascript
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
```

### `src/installers/files.js`

```javascript
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ui } from '../ui.js';

const GITIGNORE_CONTENT = `# Dependencies
node_modules/
.pnp
.pnp.js

# Environment
.env
.env.local
.env.*.local

# Build output
dist/
build/
out/
*.log

# IDE
.vscode/
.idea/
*.swp
*.swo
.DS_Store
Thumbs.db

# BMAD - keep _bmad/ committed (config), ignore output cache only if you want
# _bmad-output/.cache/

# OS
.DS_Store
Thumbs.db
`;

export async function createGitignore() {
  const path = join(process.cwd(), '.gitignore');
  if (existsSync(path)) {
    ui.skip('.gitignore already exists');
    return;
  }
  await writeFile(path, GITIGNORE_CONTENT);
  ui.ok('.gitignore created');
}

export async function createReadme(config) {
  const path = join(process.cwd(), 'README.md');
  if (existsSync(path)) {
    ui.skip('README.md already exists');
    return;
  }

  const content = `# ${config.projectName}

> Built with [BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) — AI-driven agile development

## Getting Started

### Prerequisites

- Node.js 20+
- [Claude Code](https://claude.com/claude-code) (or another supported AI IDE)

### Installation

\`\`\`bash
# Clone & enter
git clone <your-repo-url>
cd ${config.projectName}

# (BMAD is already configured in this repo via _bmad/ folder)
\`\`\`

### Using BMAD

Open Claude Code in this folder, then type:

\`\`\`
bmad-help
\`\`\`

BMAD-Help will inspect your project and tell you exactly what to do next.

## Project Structure

\`\`\`
${config.projectName}/
├── _bmad/                  # BMAD configuration & runtime
├── _bmad-output/           # Generated artifacts (PRD, architecture, stories)
│   └── planning-artifacts/
├── .claude/                # Claude Code slash commands
└── README.md
\`\`\`

## Development Workflow

1. **Plan** — \`bmad-create-prd\` → produces PRD.md
2. **Design** — \`bmad-create-architecture\` → produces architecture.md
3. **Break down** — \`bmad-create-epics-and-stories\` → produces epics
4. **Build** — \`bmad-create-story\` → \`bmad-dev-story\` → \`bmad-code-review\`

See [BMAD docs](https://docs.bmad-method.org/) for full reference.

## Modules Installed

${config.modules.map((m) => `- \`${m}\``).join('\n')}

## License

MIT
`;

  await writeFile(path, content);
  ui.ok('README.md created');
}
```

---

## Step 6: Create README

### `README.md` (สำหรับ tool เอง — ไม่ใช่ project ที่ generate)

```markdown
# istd-init

> One-command BMAD-METHOD project initializer

Initialize any folder as a BMAD-powered project with a single command.

## Quick Start

\`\`\`bash
mkdir my-project
cd my-project
npx istd-init
\`\`\`

That's it. BMAD is installed, git is initialized, README is created.

## Usage

\`\`\`bash
# Interactive mode (asks questions)
npx istd-init

# Quick mode (uses defaults)
npx istd-init --yes

# Skip specific steps
npx istd-init --no-git --no-readme
\`\`\`

## Options

| Flag | Description |
|------|-------------|
| \`-y, --yes\` | Skip all prompts, use defaults |
| \`--no-bmad\` | Skip BMAD installation |
| \`--no-git\` | Skip git initialization |
| \`--no-readme\` | Skip README creation |
| \`-h, --help\` | Show help |
| \`-v, --version\` | Show version |

## What Gets Installed

- **BMAD-METHOD** with modules: \`bmm\`, \`bmb\`, \`cis\` (configurable)
- **\`.gitignore\`** with sensible defaults
- **\`README.md\`** template
- **Git repo** initialized on \`main\` branch

## Requirements

- Node.js 20+
- Git
- An AI IDE (Claude Code recommended)

## License

MIT © Theerasak Duangkaew
```

### `LICENSE` (MIT)

```
MIT License

Copyright (c) 2026 Theerasak Duangkaew

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### `.gitignore` (สำหรับ repo ของ tool)

```
node_modules/
.env
.env.local
*.log
.DS_Store
Thumbs.db
.vscode/
.idea/
```

### `.npmignore`

```
test/
.github/
.vscode/
.idea/
*.log
.env
.DS_Store
Thumbs.db
```

---

## Step 7: Test Locally

### 7.1 Link Globally

```bash
# ใน folder istd-init
npm link
```

วิธีนี้จะทำให้ `istd-init` ใช้ได้แบบ global ชั่วคราว เพื่อทดสอบ

### 7.2 Test ใน Folder ว่าง

```bash
# Windows
mkdir C:\temp\test-istd
cd C:\temp\test-istd
istd-init

# macOS/Linux
mkdir /tmp/test-istd
cd /tmp/test-istd
istd-init
```

### 7.3 Test Scenarios ที่ควรลอง

| Scenario | Command |
|----------|---------|
| Folder ว่าง + interactive | `istd-init` |
| Folder ว่าง + skip prompts | `istd-init -y` |
| Folder มี `.git` อยู่แล้ว | `cd existing-repo && istd-init -y` |
| Folder มี README แล้ว | `echo "test" > README.md && istd-init -y` |
| Skip BMAD | `istd-init -y --no-bmad` |
| ดู debug logs | `DEBUG=1 istd-init -y` |

### 7.4 Unlink เมื่อทดสอบเสร็จ

```bash
# ใน folder istd-init
npm unlink -g istd-init
```

---

## Step 8: Push to GitHub

### 8.1 สร้าง Repo บน GitHub

1. ไปที่ https://github.com/new
2. Repository name: **`istd-init`**
3. Description: *"One-command BMAD-METHOD project initializer"*
4. Public ✓ (ถ้าจะ publish เป็น open source)
5. **อย่า** check "Initialize with README" (เพราะมีแล้ว)
6. Click **Create repository**

### 8.2 Push Code

```bash
# ใน folder istd-init
git add .
git commit -m "feat: initial release of istd-init"
git remote add origin https://github.com/iAmStarter/istd-init.git
git push -u origin main
```

> 🔁 อย่าลืมแทนที่ `iAmStarter` ทั้งใน `package.json` และคำสั่งด้านบน

---

## Step 9: Publish to npm

### 9.1 สร้าง npm Account (ถ้ายังไม่มี)

ไปที่ https://www.npmjs.com/signup

### 9.2 Login จาก Terminal

```bash
npm login
```

จะเปิด browser ให้ login → กลับมาที่ terminal

ตรวจสอบว่า login แล้ว:
```bash
npm whoami
```

### 9.3 ตรวจสอบชื่อ Package ว่าง

```bash
npm view istd-init
```

ถ้าได้ error `404` = ชื่อนี้ว่าง! ✓

ถ้ามีคนใช้แล้ว → เปลี่ยนชื่อใน `package.json` (ลองชื่อ `@theerasak/init` แทน)

### 9.4 Test Pack ก่อน Publish

```bash
# ดูว่าไฟล์อะไรจะถูก publish บ้าง
npm pack --dry-run
```

ตรวจดูว่ามี `bin/`, `src/`, `package.json`, `README.md`, `LICENSE` ครบ

### 9.5 Publish!

```bash
npm publish
```

ถ้าใช้ scoped package (`@theerasak/init`):
```bash
npm publish --access public
```

### 9.6 ตรวจสอบ

```bash
# ดูว่า publish สำเร็จไหม
npm view istd-init

# ลองใช้จริง!
mkdir /tmp/real-test
cd /tmp/real-test
npx istd-init -y
```

---

## Step 10: Verify

### 10.1 Test จาก npm Registry

```bash
mkdir verify-test
cd verify-test
npx istd-init@latest
```

### 10.2 ตรวจไฟล์ที่ Generate

ควรมี:
- `_bmad/` ← BMAD runtime
- `_bmad-output/` ← Empty, รอ artifacts
- `.claude/commands/` ← Slash commands
- `.gitignore`
- `README.md`
- `.git/` ← Git repo

### 10.3 Test ใน Claude Code

เปิด Claude Code ใน folder นี้ แล้วพิมพ์:
```
bmad-help
```

ถ้าตอบกลับมาแสดงว่า BMAD ทำงาน ✓

---

## 📤 Updating Your Tool

เมื่อแก้ไข code แล้วอยากปล่อย version ใหม่:

```bash
# 1. แก้ code ที่ต้องการ

# 2. Bump version
npm version patch    # 0.1.0 → 0.1.1 (bug fix)
npm version minor    # 0.1.0 → 0.2.0 (new feature)
npm version major    # 0.1.0 → 1.0.0 (breaking change)

# 3. Push to GitHub
git push --follow-tags

# 4. Publish to npm
npm publish
```

---

## Troubleshooting

### `npm publish` returns 403 Forbidden

- ตรวจว่า login แล้ว: `npm whoami`
- ถ้าใช้ scoped package: ต้องมี `--access public` หรือมี `publishConfig` ใน package.json
- ชื่อ package อาจซ้ำกับคนอื่น → เปลี่ยนชื่อ

### `npx istd-init` says "command not found" after publish

- รอ ~2-5 นาทีหลัง publish (npm registry cache)
- ใช้ `npx istd-init@latest` เพื่อ bypass cache
- ลอง `npm cache clean --force` แล้วลองใหม่

### `bmad-method install` fails with rate limit

- BMAD ใช้ GitHub API ดึง modules → 60 req/hour สำหรับ anonymous
- Set token: `setx GITHUB_TOKEN "ghp_xxxxx"` (Windows) แล้วเปิด terminal ใหม่
- สร้าง token ที่: https://github.com/settings/tokens (no scopes needed)

### Windows: `chmod` ไม่ทำงาน

- ไม่ต้องทำ! Windows ไม่ใช้ executable bits
- npm จะจัดการเองตอน install

### Test แล้วเห็น "Command not found: istd-init"

- รัน `npm link` ใน folder istd-init อีกครั้ง
- ตรวจว่า `bin` ใน `package.json` ชี้ไปที่ `./bin/cli.js` ถูกต้อง
- Windows: อาจต้องเปิด terminal ใหม่หลัง `npm link`

### BMAD install ช้ามาก

- ปกติใช้เวลา 30-90 วินาที (download from GitHub)
- ถ้าช้ากว่านี้ → ตรวจ network / proxy
- ลองรัน `npx bmad-method install` ตรงๆ ดู error

---

## 📦 ควรเอาขึ้น Git ไหม?

**ใช่ ควรเอาขึ้น!** เหตุผล:

1. ✅ Open source contribution — คนอื่นช่วย improve ได้
2. ✅ npm registry link ไป GitHub repo
3. ✅ Issue tracker ให้ user รายงานปัญหา
4. ✅ GitHub Actions สำหรับ auto-publish (ทำเพิ่มได้)
5. ✅ Showcase ใน portfolio

**ไม่ควรเอาขึ้น เฉพาะกรณี:**
- เป็น tool ภายในที่มี secrets / proprietary logic
- ใช้คนเดียว ไม่อยากให้ใครเห็น

---

## 🎯 สรุป Checklist

- [ ] Step 1: Setup folder + npm init
- [ ] Step 2: package.json (แก้ GitHub username!)
- [ ] Step 3: bin/cli.js
- [ ] Step 4: src/index.js
- [ ] Step 5: src/ui.js, checks.js, prompts.js, installers/*
- [ ] Step 6: README.md, LICENSE, .gitignore, .npmignore
- [ ] Step 7: `npm link` + test in empty folder
- [ ] Step 8: Push to GitHub
- [ ] Step 9: `npm login` + `npm publish`
- [ ] Step 10: `npx istd-init` from clean folder

---

## 💬 Prompt สำหรับ Claude Code

Copy ข้อความนี้แล้ว paste ให้ Claude Code:

> สวัสดี Claude ช่วยสร้าง CLI tool ชื่อ `istd-init` ตามไฟล์ `BUILD-istd-init.md` ที่แนบมานี้
>
> ขอให้:
> 1. สร้างไฟล์ทั้งหมดตาม structure ใน Step 2
> 2. ใส่ code ตาม Step 3-6 ทุกไฟล์
> 3. แก้ `iAmStarter` ใน `package.json` เป็น `[ใส่ username ของคุณ]`
> 4. รัน `npm install` ให้เลย
> 5. รัน `npm link` แล้วบอกผมว่า test ยังไง
>
> หลังจากนั้นผมจะ test แล้วค่อยให้ช่วย push ขึ้น GitHub และ publish ต่อ

---

**🎉 พร้อมแล้ว! เริ่มจาก Step 1 ได้เลยครับ**
