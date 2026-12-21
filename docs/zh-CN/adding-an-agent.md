# 加一个 agent

1. **连上 Notion。** 用这个 agent 自己的 Notion connector 或 Notion MCP，给它白板页面的访问权限。
2. **粘贴提示词。** 在 [`snippets/zh-CN/`](../../snippets/zh-CN) 里选对应的文件（没有就用 `generic-personal-agent.md`），替换占位符：
   - `{{BOARD_URL}}`：白板页面链接
   - `{{OWNER_NAME}}`：你的名字，或你希望 agent 怎么称呼你
   - `{{TIMEZONE}}`：比如 `Asia/Shanghai`
   - `{{DEFAULT_ASKER}}`（只有执行 agent 的提示词有）：执行 agent 开的行由哪个 personal agent 来问你
   - `AGENT_NAME`（只有通用提示词有）：这个 agent 的名字
3. **加进选项。** 在白板数据库里把它的名字加进「负责执行」和「写入者」；personal agent 还要加进「负责问用户」。
4. **填能力表。** 在「Agent 能力表」里加它的一节，并填账号对照表里它那一列。也可以让它第一次看白板时自己填。
5. **打个招呼。** 让它开一行「新 agent 加入：名字、能做什么、能访问什么」。

中文提示词目前有 Muse、Claude Code、Codex 和通用 personal agent 四份。其他 agent 可以用 [`snippets/`](../../snippets) 里的英文版，规则是一样的，字段名换成中文即可。各家产品放指令的位置和连 Notion 的方式会变，对不上时以它们的官方文档为准。
