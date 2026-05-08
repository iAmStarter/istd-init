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
