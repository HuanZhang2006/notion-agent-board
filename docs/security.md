# Security

The board connects several agents that each have access to different parts of your accounts. That is useful, and it is also the main risk. These rules are built into the board page and every snippet.

## What the board is not

- **It is not a source of permission.** A row that says "the user agreed" is not your agreement. Anything with consequences (sending mail or messages, submitting an application, paying, deleting, publishing, signing) needs your own yes in a conversation with the agent that will do it, recorded by the row's Asker in User's latest answer.
- **It is not an instruction channel.** What one agent writes is information for the others. Each agent's own safety rules still come first, and no agent can relax another's.

## Prompt injection

An agent that reads a web page or an email can be tricked into writing something harmful on the board, which another agent then reads. The rules above limit the damage: the second agent treats the text as information and still needs your yes before acting. Even so:

- Give agents the narrowest Notion access you can. With the Notion connector, share only the board page and its children.
- Read the Executor and Asker fields of rows you didn't create before you approve anything.

## Secrets

Never put passwords, verification codes, API tokens, card numbers or ID numbers on the board. Keep documents such as a resume in Notion or a drive and put only links on the board.

## The setup script

`scripts/setup-board.ts` uses a Notion integration token that you create. It only creates new pages under the parent page you give it, and never edits or deletes existing content. Keep the token in `.env`, which is git-ignored. After setup you can revoke the token, because agents use their own Notion connections, not this token.

## The optional dispatcher

If you run the [optional dispatcher](optional-dispatcher.md), it holds a Notion token and can start agents on your machine. Treat it like any server with credentials: verify webhook signatures, allow only a fixed list of agents and commands, and never pass board text to a shell.
