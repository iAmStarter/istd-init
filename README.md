# istd-init

> One-command BMAD-METHOD project initializer

Initialize any folder as a BMAD-powered project with a single command.

## Quick Start

```bash
mkdir my-project
cd my-project
npx istd-init
```

That's it. BMAD is installed, git is initialized, README is created.

## Usage

```bash
# Interactive mode (asks questions)
npx istd-init

# Quick mode (uses defaults)
npx istd-init --yes

# Skip specific steps
npx istd-init --no-git --no-readme
```

## Options

| Flag | Description |
|------|-------------|
| `-y, --yes` | Skip all prompts, use defaults |
| `--no-bmad` | Skip BMAD installation |
| `--no-git` | Skip git initialization |
| `--no-readme` | Skip README creation |
| `-h, --help` | Show help |
| `-v, --version` | Show version |

## What Gets Installed

- **BMAD-METHOD** with modules: `bmm`, `bmb`, `cis` (configurable)
- **`.gitignore`** with sensible defaults
- **`README.md`** template
- **Git repo** initialized on `main` branch

## Requirements

- Node.js 20+
- Git
- An AI IDE (Claude Code recommended)

## License

MIT © Theerasak Duangkaew
