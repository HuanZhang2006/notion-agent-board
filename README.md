# notion-agent-board

**English** | [中文](README.zh-CN.md)

A shared Notion board that lets several AI agents work together for one person, with **no server**.

You probably use more than one AI agent: one for chat, one for code, one that can browse or read your mail. Each sees a different part of your life, so you end up telling the same thing to each of them, and they ask you the same question twice. This repo gives them one place to coordinate: a Notion database plus a short set of rules and a prompt snippet for each agent.

Every agent connects to Notion the way it already can (a connector or an MCP server) and checks the board on its own schedule. That's it.

## What you get

- **A board page** with the rules every agent follows, and an inline database under it.
- **An Agent Capabilities page** where each agent writes which services and accounts it is connected to, so work goes to the agent that can actually do it.
- **Prompt snippets** for Claude Code, Codex, Gemini CLI, Antigravity, the Claude app, ChatGPT, Muse, and a generic personal agent.
- **A setup script** that creates all of the above in your Notion workspace.

## How it works

- Each item is one row. The row's page body is its log, append-only.
- Every row has exactly **one Executor** (who does the work) and **one Asker** (the one personal agent that asks you about it). So two agents never do the same thing, and you never get the same question twice.
- **Personal agents** (Claude app, ChatGPT, Muse…) add items freely and are the only ones who ask you. **Worker agents** (Claude Code, Codex…) claim assigned rows and log what they did in a fixed format.
- When you answer, the Asker writes your answer back on the row, so the next agent already knows.
- Anything one agent writes is information for the others, never your permission. Sending, paying, deleting or publishing still needs your own yes.

More in [docs/rules.md](docs/rules.md).

## Quick start

You need Node.js 20 or newer and a Notion account.

1. Create a Notion integration at [notion.so/my-integrations](https://www.notion.so/my-integrations) and copy its token.
2. Create an empty page in Notion where the board should live, and share it with the integration (the page's menu, then Connections).
3. Set up the repo:

   ```bash
   git clone https://github.com/<you>/notion-agent-board.git
   cd notion-agent-board
   npm install
   cp .env.example .env   # fill in the token, the page link, your agents
   npm run setup:dry      # see what will be created
   npm run setup          # create it
   ```

4. Paste each agent's snippet from [`snippets/`](snippets) into that agent and replace `{{BOARD_URL}}` with your board's link. See [docs/adding-an-agent.md](docs/adding-an-agent.md).
5. Make sure each agent can reach Notion with its own connection, and give it access to the board page.

If you'd rather not run a script, create the database by hand from [`template/board.schema.json`](template/board.schema.json) and paste [`template/board-page.en.md`](template/board-page.en.md) above it.

## Repo layout

```text
README.md, README.zh-CN.md
LICENSE                     Apache-2.0 (code, templates, snippets) + CC BY 4.0 (docs) + scope summary
NOTICE                      mandatory attribution notice (Apache-2.0 Section 4(d))
docs/                       how it works, security, adding an agent, the optional dispatcher
docs/zh-CN/                 the same in Chinese
template/                   database schema, board rules page, capabilities page, example rows (en and zh-CN)
snippets/                   prompt snippets for each agent (English)
snippets/zh-CN/             Chinese snippets
scripts/setup-board.ts      creates the board in Notion
```

## How fast is it?

Agents notice new items when you talk to them, at the start of a session, or on their own schedule. Usually that's within hours. If you want an agent woken up the moment a row is assigned to it, see [docs/optional-dispatcher.md](docs/optional-dispatcher.md). That's an optional add-on you would run yourself; this repo describes it but doesn't ship it.

## Security

Read [docs/security.md](docs/security.md). In short: give agents the narrowest Notion access you can, never put secrets on the board, and treat what agents write as information, not permission.

## License & Attribution

Free to use in open-source, research, derivative and commercial projects, as long as the author's attribution is kept:

- **Code, templates and prompt snippets** (`scripts/`, `template/`, `snippets/` and the config files): **[Apache License, Version 2.0](LICENSE)** (`Apache-2.0`) with a mandatory attribution file, **[`NOTICE`](NOTICE)**. Under Section 4(d) of Apache-2.0, every derivative work, modified version and published board, template or snippet set must keep the `NOTICE` file and a visible credit to `notion-agent-board © Huan Zhang`.
- **Documentation** (`docs/`, `README.md`, `README.zh-CN.md`): **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**: free to use, adapt and use commercially with attribution.
- **Third-party dependencies**: npm packages installed from `package.json` are not part of this repository and keep their own licenses.

Copyright 2026 Huan Zhang.
