# Contributing to Mimi

Thank you for your interest in contributing to Mimi! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful and professional. We're building a tool to help people find jobs - let's maintain high standards.

## Before You Start

1. **Check Issues** - See if your idea is already being discussed
2. **Discuss Large Changes** - Open an issue before implementing major features
3. **Follow Dependencies Policy** - Minimize external dependencies; every addition needs justification

## Development Setup

```bash
# Clone and install
git clone https://github.com/DeadpoolX7/mimi.git
cd mimi
bun install

# Run in dev mode
bun run dev search

# Build
bun run build
```

## Code Standards

### TypeScript

- Use strict mode (enforced in tsconfig.json)
- No `any` types unless absolutely necessary
- Document complex functions with JSDoc comments
- Keep files focused and modular

### Dependencies

Before adding a new dependency:

1. Check if Bun has a native API
2. Ensure it's widely maintained
3. Consider supply-chain security
4. Confirm it's essential for functionality

**Approved dependencies:**
- commander
- zod
- ai
- @ai-sdk/* (for providers)
- @clack/prompts
- gray-matter
- pdfjs-dist

**Avoid:**
- axios, request (use fetch)
- ora, chalk (use simple logging)
- inquirer (use @clack/prompts)

## File Organization

```
src/
├── commands/         # CLI commands
├── core/            # Business logic (resume, jobs, ranking, etc.)
├── providers/       # Pluggable implementations (LLM, job sources)
├── ui/              # Terminal UI (banner, logger, prompts)
├── types/           # Type definitions
├── utils/           # Utilities
└── index.ts         # Entry point
```

Keep modules isolated and independently testable.

## Making Changes

1. **Create a branch** - Use descriptive names: `feature/resume-validation`, `fix/job-ranking`
2. **Commit regularly** - Small, focused commits
3. **Write clear messages** - Explain what and why, not just what
4. **Test locally** - Run through the CLI workflow

## Testing

```bash
# Run tests (when test suite is added)
bun test

# Test the CLI
bun run dev search
bun run dev help
bun run dev version
```

## Submitting Changes

1. **Push to your fork**
2. **Create a Pull Request** with:
   - Clear title describing the change
   - Description of what changed and why
   - Any related issue numbers
3. **Wait for review** - We'll provide feedback and guidance
4. **Address feedback** - Make requested changes in new commits
5. **Merge** - Once approved, your contribution is live!

## Reporting Issues

Include:

- **Clear title** - What's the problem?
- **Description** - What did you expect vs. what happened?
- **Steps to reproduce** - How to trigger the issue
- **Environment** - OS, Bun version, Node version (if relevant)
- **Logs** - Run with `DEBUG=true` for debug output

```bash
DEBUG=true bun run dev search
```

## Future Features We're Planning

- [ ] More job sources (Greenhouse, Lever, Ashby, etc.)
- [ ] Improved resume parsing with AI
- [ ] Vector-based skill matching
- [ ] Interview preparation modules
- [ ] User feedback and analytics (optional, privacy-preserving)
- [ ] Web interface (future phase)

## Questions?

- Open a discussion in Issues
- Check the README for documentation
- Look at existing code for examples

## Thank You

Contributing to Mimi helps job seekers everywhere. Your effort matters!

---

**Happy coding!** 🚀
