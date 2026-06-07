# Mimi - AI Job Discovery Agent

A terminal-first AI-powered job discovery agent built with Bun and TypeScript. Mimi helps you discover relevant jobs, understand your fit, improve your resume, and prepare for interviews.

```
███╗   ███╗██╗███╗   ███╗██╗
████╗ ████║██║████╗ ████║██║
██╔████╔██║██║██╔████╔██║██║
██║╚██╔╝██║██║██║╚██╔╝██║██║
██║ ╚═╝ ██║██║██║ ╚═╝ ██║██║
╚═╝     ╚═╝╚═╝╚═╝     ╚═╝╚═╝

        [•ᴗ•]

AI Job Discovery Agent
```

## Quick Start

![poster](./assets/image.png)

### Requirements

- Bun >= 1.0.0
- An API key from one of the supported AI providers

### Installation

```bash
# Clone the repository
git clone https://github.com/DeadpoolX7/mimi.git
cd mimi

# Install dependencies
bun install

# Run in development mode
bun run dev
```

### First Run

```bash
bun run dev search
```

On first run, Mimi will prompt you to configure:

1. **AI Provider** - Choose from OpenRouter, OpenAI, Gemini, or Ollama
2. **Model** - Select a model for your chosen provider
3. **API Key** - Enter your API credentials
4. **Output Directory** - Where to save generated reports

Configuration is stored in `~/.mimi/config.json`

## Usage

### Search for Jobs

```bash
mimi search
```

Mimi will:

1. Ask for your resume (PDF or Markdown)
2. Ask for your target job role
3. Validate your resume
4. Build a candidate profile
5. Search legal job sources
6. Rank jobs by relevance
7. Generate company-specific analysis
8. Create a markdown report with:
   - Top job matches with scores
   - Company-specific resume improvements
   - Interview preparation guidance
   - Market analysis and learning roadmap

### Show Help

```bash
mimi help
```

### Show Version

```bash
mimi version
```

## Supported AI Providers

- **OpenRouter** (recommended) - Access to multiple models
- **OpenAI** - GPT-4, GPT-4 Turbo, GPT-3.5
- **Gemini** - Google's latest models
- **Ollama** - Local LLM inference

## Supported Resume Formats

- PDF (`.pdf`)
- Markdown (`.md`)

## Project Structure

```
src/
├── commands/         # CLI commands (search, help, version)
├── core/
│   ├── config/      # Configuration management
│   ├── resume/      # Resume parsing & validation
│   ├── jobs/        # Job schema
│   ├── ranking/     # Job ranking algorithm
│   ├── intelligence/# LLM-based analysis
│   └── report/      # Report generation
├── providers/
│   ├── llm/         # AI provider implementations
│   └── jobs/        # Job source integrations
├── ui/              # Terminal UI (banner, logger, prompts)
├── types/           # TypeScript type definitions
├── utils/           # Utilities
└── index.ts         # CLI entry point
```

## Configuration

Configuration is stored in `~/.mimi/config.json`:

```json
{
  "provider": "openrouter",
  "model": "deepseek/deepseek-chat",
  "apiKey": "your-api-key",
  "outputDirectory": "/home/user/Documents/MimiReports"
}
```

## Report Output

Reports are generated as Markdown files in your configured output directory:

```
~/Documents/MimiReports/
├── mimi-report-2026-06-06.md
├── mimi-report-2026-06-10.md
└── ...
```

Each report includes:

- Candidate summary
- Top 5-10 job matches with scores
- Detailed company analysis per job
- Market analysis with skill trends
- Learning roadmap recommendations

## Features

- ✅ Resume parsing (PDF and Markdown)
- ✅ Resume validation
- ✅ Job market search
- ✅ Intelligent job ranking
- ✅ Company-specific analysis
- ✅ Resume improvement suggestions
- ✅ Interview preparation guidance
- ✅ Market trend analysis
- ✅ Beautiful markdown reports
- ✅ Multiple AI provider support

## Technology Stack

- **Runtime:** Bun (TypeScript)
- **AI Layer:** Vercel AI SDK
- **CLI:** Commander
- **Parsing:** Gray Matter, PDF.js
- **Validation:** Zod
- **Prompts:** Clack

## Design Principles

- **Terminal-First:** Professional CLI experience like Git or Docker
- **Minimal Dependencies:** Only essential packages
- **Provider Agnostic:** Easy to add new AI or job providers
- **Modular Architecture:** Isolated, testable modules
- **No AI Wrappers:** Real, deterministic analysis + LLM intelligence

## MVP Success

Mimi v0.1 focuses on:

1. ✅ Parse resumes (PDF & Markdown)
2. ✅ Validate resumes
3. ✅ Search jobs from legal sources
4. ✅ Rank jobs intelligently
5. ✅ Generate markdown reports
6. ✅ Save reports with clear paths

## Legal & Ethical

- Only searches legal, public job sources
- No LinkedIn scraping or private board access
- No auto-apply functionality
- No ATS gaming or score manipulation
- Transparent about AI usage

## Non-Goals (v1)

- LinkedIn automation
- Auto-apply systems
- Browser automation
- ATS score generators
- Vector databases or RAG
- AI framework lock-in

## Contributing

Contributions welcome! Please:

1. Follow TypeScript strict mode
2. Minimize external dependencies
3. Write isolated, testable modules
4. Update docs with changes

## Issues & Support

- [GitHub Issues](https://github.com/DeadpoolX7/mimi/issues)
- [GitHub Repository](https://github.com/DeadpoolX7/mimi)
- Developer: [@DeadpoolX7](https://github.com/DeadpoolX7)

## License

MIT

---

Built with ❤️ for job seekers who value their time.
