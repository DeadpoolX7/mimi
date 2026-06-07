import { Command } from 'commander';
import { showBanner } from './ui/banner';
import { searchCommand } from './commands/search';
import { helpCommand } from './commands/help';
import { versionCommand } from './commands/version';

const program = new Command();

program
  .name('mimi')
  .description('AI Job Discovery Agent - Terminal-first job search and analysis')
  .version('0.1.0');

program
  .command('search')
  .description('Search for jobs and generate analysis report')
  .action(async () => {
    showBanner();
    await searchCommand();
  });

program
  .command('help')
  .description('Show help information')
  .action(() => {
    showBanner();
    helpCommand();
  });

program
  .command('version')
  .description('Show version number')
  .action(() => {
    showBanner();
    versionCommand();
  });

// Show banner and help if no command
program
  .hook('preAction', () => {
    // Only show banner once
    if (process.argv.length <= 2) {
      showBanner();
    }
  });

// Default to help if no command
if (process.argv.length <= 2) {
  showBanner();
  helpCommand();
} else {
  program.parse(process.argv);
}
