# learning-mastra

A personal sandbox for learning [Mastra](https://mastra.ai), the TypeScript AI agent framework.

Each folder is an isolated project with its own dependencies and setup.

## Projects

| Project | Description |
|---------|-------------|
| [meeting-assistant](./meeting-assistant) | A Mastra agent that collects info about clients and meeting attendees and produces meeting briefs. It runs as a Slack bot built with the Chat SDK. |

## Running a project

```bash
cd meeting-assistant
cp .env.example .env.local   # fill in your own keys
pnpm install
pnpm dev
```

Secrets live in untracked `.env*` files. Only `.env.example` is committed.
