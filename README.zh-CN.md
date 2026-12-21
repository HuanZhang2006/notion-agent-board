# notion-agent-board

[English](README.md) | **中文**

一块共用的 Notion 白板，让几个 AI agent 一起为同一个人干活，**不需要服务器**。

你大概不止用一个 AI agent：一个用来聊天，一个写代码，一个能开浏览器或看邮件。它们各自看到你生活的一部分，于是同一件事你得跟每个都说一遍，它们还会把同一个问题问你两次。这个仓库给它们一个协作的地方：一个 Notion 数据库、一套简短的规则，以及每个 agent 一段提示词。

每个 agent 用它本来就有的方式连 Notion（connector 或 MCP），按自己的节奏看白板。就这么简单。

## 包括什么

- **白板页面**：上面是所有 agent 都遵守的规则，下面是内嵌的数据库。
- **Agent 能力表**：每个 agent 写清楚自己连了哪些服务、用哪个账号，活就能派给真正做得了的那个。
- **提示词**：英文版覆盖 Claude Code、Codex、Gemini CLI、Antigravity、Claude app、ChatGPT、Muse 和通用 personal agent；中文版有 Muse、Claude Code、Codex 和通用 personal agent。
- **建库脚本**：在你的 Notion 里一次建好上面这些。

## 怎么运作

- 一件事一行，这一行的页面正文就是它的日志，只追加。
- 每行只有**一个执行者**（谁干活）和**一个提问者**（由哪个 personal agent 来问你）。所以不会两个 agent 做同一件事，你也不会被问两遍。
- **personal agent**（Claude app、ChatGPT、Muse…）可以随时往白板加事，也只有它们会来问你。**执行 agent**（Claude Code、Codex…）领派给自己的行，按固定格式记录做了什么。
- 你答复后，提问者把答复写回这一行，下一个 agent 就知道了。
- 一个 agent 写的东西对其他 agent 来说是信息，不代表你同意。发送、付款、删除、发布，都还要你本人点头。

详见 [docs/zh-CN/rules.md](docs/zh-CN/rules.md)。

## 快速开始

需要 Node.js 20 以上和一个 Notion 账号。

1. 在 [notion.so/my-integrations](https://www.notion.so/my-integrations) 建一个 Notion integration，复制它的 token。
2. 在 Notion 里建一个空页面放白板，并把它共享给这个 integration（页面菜单里的 Connections）。
3. 准备仓库：

   ```bash
   git clone https://github.com/<you>/notion-agent-board.git
   cd notion-agent-board
   npm install
   cp .env.example .env   # 填 token、页面链接、你的 agent，BOARD_LANG=zh-CN
   npm run setup:dry      # 先看会建出什么
   npm run setup          # 真正创建
   ```

4. 把 [`snippets/zh-CN/`](snippets/zh-CN)（或 [`snippets/`](snippets) 里的英文版）对应的提示词粘贴给每个 agent，把 `{{BOARD_URL}}` 换成你的白板链接。见 [docs/zh-CN/adding-an-agent.md](docs/zh-CN/adding-an-agent.md)。
5. 确认每个 agent 都能用自己的连接访问 Notion，并给它白板页面的权限。

不想跑脚本的话，可以照 [`template/board.schema.zh-CN.json`](template/board.schema.zh-CN.json) 手动建数据库，再把 [`template/board-page.zh-CN.md`](template/board-page.zh-CN.md) 粘贴到它上面。

## 多快能被看到？

agent 在你找它时、会话开始时、或按自己的定时去看白板，一般几个小时内就会看到。想让某个 agent 一被派活就被叫醒，见 [docs/zh-CN/optional-dispatcher.md](docs/zh-CN/optional-dispatcher.md)。那是一个需要你自己跑的可选组件，本仓库只写了设计，不含代码。

## 安全

请读 [docs/zh-CN/security.md](docs/zh-CN/security.md)。简单说：Notion 权限给得越小越好，白板上不放机密，agent 写的东西是信息，不是你的同意。

## 开源许可与强制署名

本项目**允许自由用于开源、研究、二次开发及商业项目**，同时要求保留作者署名：

- **代码、模板与提示词**（`scripts/`、`template/`、`snippets/` 及配置文件）：采用 **[Apache License, Version 2.0](LICENSE)**（`Apache-2.0`），并附带强制署名文件 **[`NOTICE`](NOTICE)**。依据 Apache-2.0 第 4(d) 条，所有衍生作品、修改版本以及公开发布的白板、模板或提示词，均须保留 `NOTICE` 文件和 `notion-agent-board © Huan Zhang` 的可见署名。
- **文档**（`docs/`、`README.md`、`README.zh-CN.md`）：采用 **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**（署名即可自由使用、改编与商用）。
- **第三方依赖**：`package.json` 安装的 npm 包不在本仓库内，继续遵循各自的许可证。

Copyright 2026 Huan Zhang。
