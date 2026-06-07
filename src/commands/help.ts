export function helpCommand(): void {
  const help = `
Mimi - AI Job Discovery Agent

USAGE
  mimi <command>

COMMANDS
  search      Search for jobs and generate analysis report
  help        Show this help message
  version     Show version number

EXAMPLE
  mimi search
    - Prompts for resume and target role
    - Analyzes job market
    - Generates detailed markdown report

DOCUMENTATION
  https://github.com/DeadpoolX7/mimi

CONFIGURATION
  Configuration stored in: ~/.mimi/config.json
  Output directory customizable during setup

SUPPORTED PROVIDERS
  - OpenRouter (recommended)
  - OpenAI
  - Gemini
  - Ollama (local)

SUPPORTED RESUME FORMATS
  - PDF
  - Markdown

For more information, visit:
  Repository: https://github.com/DeadpoolX7/mimi
  Issues: https://github.com/DeadpoolX7/mimi/issues
  Developer: https://github.com/DeadpoolX7
`;

  console.log(help);
}
