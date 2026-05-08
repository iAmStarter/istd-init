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
