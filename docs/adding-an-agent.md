# Adding an agent

1. **Connect it to Notion.** Use the agent's own Notion connector or a Notion MCP server, and give it access to the board page.
2. **Paste its snippet.** Pick the file in [`snippets/`](../snippets) for that agent (or `generic-personal-agent.md`) and replace the placeholders:
   - `{{BOARD_URL}}`: the link to your board page
   - `{{OWNER_NAME}}`: your name, or how you want agents to refer to you
   - `{{TIMEZONE}}`: for example `America/Toronto`
   - `{{DEFAULT_ASKER}}` (worker snippets only): the personal agent who asks you about rows that worker agents open
   - `AGENT_NAME` (generic snippet only): the agent's name
3. **Add it to the options.** In the board database, add the agent's name to Executor and Last written by. If it is a personal agent, add it to Asker too.
4. **Fill in its capabilities.** Add a section for it on the Agent Capabilities page and fill in its column in the account table. The agent can do this itself on its first check.
5. **Say hello.** Ask the agent to open a row "New agent joined: name, what it can do, what it can access".

## Which snippet?

| Agent | Kind | Snippet | Where it goes |
| --- | --- | --- | --- |
| Claude Code | Worker | `claude-code.CLAUDE.md` | `CLAUDE.md` |
| Codex | Worker | `codex.AGENTS.md` | `AGENTS.md` |
| Gemini CLI | Worker | `gemini.GEMINI.md` | `GEMINI.md` |
| Antigravity | Worker | `antigravity.md` | Workspace or global rules |
| Claude app | Personal | `claude-app.md` | Project instructions or profile preferences |
| ChatGPT | Personal | `chatgpt.md` | Project instructions or custom instructions |
| Muse | Personal | `muse.md` | Custom instructions or memory |
| Anything else | Personal | `generic-personal-agent.md` | Wherever it keeps standing instructions |

Where each product keeps instructions and how it connects to Notion change over time. Check the product's own docs if a step here doesn't match what you see.
