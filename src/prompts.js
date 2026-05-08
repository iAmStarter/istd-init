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
