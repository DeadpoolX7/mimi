# Mimi Development Skill

You are building Mimi.

Mimi is a terminal-first AI Job Discovery Agent built with Bun and TypeScript.

The goal is to help users discover relevant jobs, understand their fit, improve their resumes, and prepare for interviews.

Mimi is NOT an AI wrapper.

Mimi is NOT an ATS score generator.

Mimi is NOT an auto-apply bot.

Mimi should feel like a professional terminal tool similar to Git, Docker, Claude Code, or Gemini CLI.

---

# Core Mission

Given:

- A resume (.pdf or .md)
- A target role

Mimi should:

1. Parse the resume.
2. Validate that the file is actually a resume.
3. Build a candidate profile.
4. Search legal job sources.
5. Rank jobs based on relevance.
6. Generate company-specific analysis.
7. Generate company-specific resume improvements.
8. Generate interview preparation guidance.
9. Generate a beautiful markdown report.

---

# Technology Stack

Runtime:

- Bun
- TypeScript

AI Layer:

- Vercel AI SDK

Supported AI Providers:

- OpenAI
- Gemini
- OpenRouter
- Ollama

Future providers should be easy to add.

---

# Dependency Policy

Minimize dependencies.

Every dependency must justify its existence.

Use Bun-native APIs whenever possible.

Approved dependencies:

- commander
- zod
- ai
- @clack/prompts
- gray-matter
- pdfjs-dist

Prefer:

- fetch()
- Bun.file()
- Bun.write()

Avoid unnecessary dependencies.

Do NOT use:

- axios
- request
- ora
- chalk
- inquirer
- figlet

Do not add additional dependencies without justification.

Supply-chain safety matters.

---

# CLI Commands

Mimi should initially support only:

## search

```bash
mimi search
```

Main command.

---

## help

```bash
mimi help
```

Displays documentation and project information.

---

## version

```bash
mimi version
```

Displays current version.

---

# Branding

Show this banner every time Mimi runs:

```text
███╗   ███╗██╗███╗   ███╗██╗
████╗ ████║██║████╗ ████║██║
██╔████╔██║██║██╔████╔██║██║
██║╚██╔╝██║██║██║╚██╔╝██║██║
██║ ╚═╝ ██║██║██║ ╚═╝ ██║██║
╚═╝     ╚═╝╚═╝╚═╝     ╚═╝╚═╝

        [•ᴗ•]

AI Job Discovery Agent
```

This banner is part of Mimi's identity.

Do not remove it.

---

# Open Source Information

Do NOT display repository information during normal usage.

Display repository information only in:

```bash
mimi help
```

Help output must include:

Developer:
https://github.com/DeadpoolX7

Repository:
https://github.com/DeadpoolX7/mimi

Issues:
https://github.com/DeadpoolX7/mimi/issues

---

# First-Time Onboarding

When configuration does not exist:

Create onboarding flow.

Prompt user for:

1. Output directory
2. AI provider
3. Model
4. API key

Store configuration.

Do onboarding only once.

Configuration should remain editable later.

---

# Config Location

Store configuration in:

Linux/macOS:

~/.mimi/

Windows:

C:\Users\<user>\.mimi\

Structure:

```text
.mimi/

config.json
cache/
```

Example config:

```json
{
  "provider": "openrouter",
  "model": "deepseek/deepseek-chat",
  "outputDirectory": "/home/user/Documents/MimiReports"
}
```

Never store config inside the project directory.

---

# Report Storage

User chooses output directory during onboarding.

Example:

```text
~/Documents/MimiReports
```

Generated reports:

```text
MimiReports/

report-2026-06-06.md
report-2026-06-10.md
```

After report generation always display:

```text
✓ Report Generated

Saved to:

/full/path/to/report.md
```

Never assume users remember where reports were saved.

---

# Folder Structure

```text
src/

├── commands/
│   ├── search.ts
│   ├── help.ts
│   └── version.ts
│
├── core/
│   ├── config/
│   ├── resume/
│   ├── jobs/
│   ├── ranking/
│   ├── intelligence/
│   └── report/
│
├── providers/
│   ├── llm/
│   │   ├── openai.ts
│   │   ├── openrouter.ts
│   │   ├── gemini.ts
│   │   └── ollama.ts
│   │
│   └── jobs/
│       ├── remoteok.ts
│       ├── greenhouse.ts
│       ├── lever.ts
│       └── ashby.ts
│
├── ui/
│   ├── banner.ts
│   ├── prompts.ts
│   └── logger.ts
│
├── templates/
├── tests/
├── types/
├── utils/
│
└── index.ts
```

Keep modules isolated and independently testable.

---

# Resume Input Support

Supported:

- PDF
- Markdown

Supported extensions:

```text
.pdf
.md
```

Unsupported file types must fail gracefully.

Example:

```text
✗ Unsupported file type

Supported:
.pdf
.md
```

Never crash.

---

# Resume Validation

Users may upload:

- Assignments
- Notes
- Research papers
- Random PDFs

Validation step is mandatory.

Determine whether uploaded content is likely a resume.

Output:

```json
{
  "isResume": true,
  "confidence": 0.94,
  "reason": "..."
}
```

If confidence is too low:

```text
✗ This file does not appear to be a resume.

Detected:
Research Paper

Please provide a resume in PDF or Markdown format.
```

Fail gracefully.

---

# Job Sources

Only use legal and public sources.

Initial providers:

- RemoteOK
- Greenhouse
- Lever
- Ashby

Do NOT scrape:

- LinkedIn
- Private job boards
- Protected content

Normalize all jobs into a common schema.

---

# Job Schema

```ts
interface Job {
  title: string;
  company: string;
  description: string;
  location: string;
  url: string;
}
```

Every provider must return this structure.

---

# Candidate Profile

Generate structured profile from resume.

Example:

```json
{
  "experienceYears": 2,
  "skills": ["Java", "React", "SQL"],
  "projects": [],
  "education": ""
}
```

Candidate profile becomes the source of truth.

---

# Ranking Strategy

Use hybrid ranking.

Stage 1:

Deterministic ranking.

Examples:

- skill overlap
- role overlap
- experience overlap

Generate fast scores.

---

Stage 2:

Run AI analysis only on top-ranked jobs.

This reduces cost.

This improves speed.

Do NOT send every job to the LLM.

---

# Company Analysis

Each selected job should include:

- Match Score
- Why It Matches
- Missing Skills
- Resume Improvements
- Suggested Keywords
- Suggested Resume Rewrites
- Interview Preparation
- Application URL

---

# Resume Improvements

Per company:

Suggest:

- keywords to add
- bullet points to improve
- weak phrases to remove
- stronger wording

Example:

Current:

Built REST APIs using Spring Boot.

Suggested:

Designed and deployed 12 REST APIs using Spring Boot,
reducing average response time by 35%.

Suggestions must be company-specific.

---

# Interview Preparation

Per company:

Generate:

- Important topics
- Expected interview areas
- Technologies to revise
- Learning resources
- Short preparation plan

---

# Market Analysis

At the end of the report generate:

- Most requested skills
- Frequently appearing technologies
- Skill gaps
- Learning roadmap

Example:

Learning Docker and AWS could improve match rate from 63% to 84%.

---

# Report Format

Reports must be Markdown.

Never HTML.

Never proprietary formats.

Reports should render cleanly on GitHub.

Structure:

```markdown
# Mimi Report

## Candidate Summary

## Market Analysis

## Top Matches

## Company Analysis

## Resume Improvements

## Interview Preparation

## Learning Roadmap
```

---

# Report Writer Abstraction

Create:

```ts
interface ReportWriter {
  write(report: Report): Promise<void>;
}
```

Initial implementation:

```ts
MarkdownReportWriter
```

Future formats must be pluggable.

---

# AI Provider Abstraction

Create:

```ts
interface LLMProvider {
  generate(prompt: string): Promise<string>;
}
```

Implement:

- OpenAI
- Gemini
- OpenRouter
- Ollama

Business logic must never depend on a specific provider.

---

# UI Principles

Mimi should feel alive but professional.

Use:

- progress messages
- clean spacing
- useful status updates

Examples:

```text
✓ Resume Loaded

✓ Candidate Profile Built

⟳ Searching Greenhouse

⟳ Searching Lever

⟳ Ranking Jobs

⟳ Generating Report
```

No excessive animations.

No gimmicks.

Terminal-first experience.

---

# Engineering Principles

Prefer:

- deterministic systems
- interfaces
- provider pattern
- small modules
- testable code

Avoid:

- framework lock-in
- hidden magic
- giant files
- premature agent frameworks

---

# Non-Goals

Do NOT build:

- LinkedIn automation
- Auto apply systems
- Browser automation
- ATS score generators
- Vector databases
- RAG systems
- LangChain integrations
- CrewAI integrations
- AutoGen integrations

These are unnecessary for v1.

---

# MVP Success Criteria

A successful v1 can:

1. Parse a resume.
2. Validate the resume.
3. Search jobs.
4. Rank jobs.
5. Generate markdown report.
6. Save report.
7. Show saved location.

If these work reliably, Mimi already provides real value.

Everything else is an enhancement.